import { createElement, renderToDOM } from '../core/vdom.js';
import { resetCursor, setRenderer, useState } from '../core/state.js';
import { setupEventDelegation } from '../core/events.js';
import { BUYER_PROFILE, FLASH_SALE_ITEMS, formatVnd } from './catalog.js';
import { createAntiDriftTimer, formatCountdown } from './antiDriftTimer.js';
import {
  ITEM_STATES,
  INVENTORY_EVENTS,
  createInitialItemState,
  reduceInventoryItem,
} from './inventoryFsm.js';
import { StockLockCoordinator, runConcurrencyBurst } from './concurrencySim.js';

const SALE_DURATION_MS = 120000;
const LOCK_DURATION_MS = 10000;

/**
 * Pure VNode view for the Vietnam 11.11 Mega-Sale Flash-Sale Engine.
 *
 * @param {{
 *   items: Array<ReturnType<typeof createInitialItemState>>,
 *   remainingSaleMs: number,
 *   saleExpired: boolean,
 *   statusLog: string,
 *   burstSummary: object | null,
 *   onReserve: (itemId: string) => void,
 *   onCheckout: (itemId: string) => void,
 *   onRelease: (itemId: string) => void,
 *   onRunBurst: () => void
 * }} props
 */
export function FlashSaleView({
  items,
  remainingSaleMs,
  saleExpired,
  statusLog,
  burstSummary,
  onReserve,
  onCheckout,
  onRelease,
  onRunBurst,
}) {
  return createElement(
    'main',
    { className: 'flash-sale-main', 'aria-labelledby': 'flash-sale-title' },
    createElement(
      'header',
      { className: 'flash-sale-header' },
      createElement(
        'h1',
        { id: 'flash-sale-title' },
        `${BUYER_PROFILE.campaign} — Flash-Sale Engine`
      ),
      createElement(
        'p',
        { className: 'buyer-badge' },
        `Buyer: ${BUYER_PROFILE.fullName} - ${BUYER_PROFILE.studentId} (${BUYER_PROFILE.university})`
      ),
      createElement(
        'p',
        { className: 'countdown-row' },
        'Sale Ends In: ',
        createElement(
          'time',
          { id: 'flash-sale-countdown', dateTime: `PT${Math.ceil(remainingSaleMs / 1000)}S` },
          saleExpired ? '00:00.0 (Expired)' : formatCountdown(remainingSaleMs)
        )
      )
    ),
    createElement(
      'section',
      { className: 'flash-sale-toolbar', 'aria-label': 'Simulation Controls' },
      createElement(
        'button',
        {
          type: 'button',
          className: 'fs-btn fs-btn-burst',
          onClick: onRunBurst,
        },
        'Simulate 12-Buyer Contention Burst'
      ),
      createElement(
        'p',
        { className: 'flash-sale-status', 'aria-live': 'polite' },
        statusLog
      )
    ),
    burstSummary
      ? createElement(
          'section',
          { className: 'burst-report', 'aria-label': 'Contention Burst Result' },
          createElement('h2', null, 'Contention Simulation Result'),
          createElement(
            'p',
            null,
            `Requests: ${burstSummary.totalRequests} | Succeeded: ${burstSummary.succeeded} | Rejected: ${burstSummary.rejected} | Final Stock: ${burstSummary.finalStock} | Negative Stock: ${String(burstSummary.negativeStockDetected)}`
          )
        )
      : null,
    createElement(
      'section',
      { className: 'flash-sale-catalog', 'aria-label': 'Flash-Sale Products' },
      createElement(
        'ul',
        { className: 'product-grid' },
        ...items.map((item) => {
          const isReserved = item.status === ITEM_STATES.RESERVED;
          const isSoldOut = item.status === ITEM_STATES.SOLD_OUT || item.stock + item.reservedCount <= 0;

          return createElement(
            'li',
            { key: item.id, className: `product-card state-${item.status.toLowerCase()}` },
            createElement(
              'article',
              { 'aria-label': item.name },
              createElement('span', { className: 'product-badge' }, item.badge),
              createElement('h2', { className: 'product-name' }, item.name),
              createElement(
                'p',
                { className: 'product-prices' },
                createElement('strong', null, formatVnd(item.salePriceVnd)),
                ' ',
                createElement('del', null, formatVnd(item.originalPriceVnd))
              ),
              createElement(
                'p',
                { className: 'product-stock' },
                `Available: ${item.stock} | Reserved: ${item.reservedCount} | Purchased: ${item.purchasedCount}`
              ),
              createElement(
                'p',
                { className: 'product-state' },
                `State: ${item.status} — ${item.lastMessage}`
              ),
              createElement(
                'footer',
                { className: 'product-actions' },
                createElement(
                  'button',
                  {
                    type: 'button',
                    className: 'fs-btn fs-btn-reserve',
                    disabled: saleExpired || isReserved || isSoldOut || item.stock <= 0,
                    onClick: () => onReserve(item.id),
                  },
                  'Reserve'
                ),
                createElement(
                  'button',
                  {
                    type: 'button',
                    className: 'fs-btn fs-btn-checkout',
                    disabled: saleExpired || !isReserved,
                    onClick: () => onCheckout(item.id),
                  },
                  'Checkout'
                ),
                createElement(
                  'button',
                  {
                    type: 'button',
                    className: 'fs-btn fs-btn-release',
                    disabled: !isReserved,
                    onClick: () => onRelease(item.id),
                  },
                  'Release'
                )
              )
            )
          );
        })
      )
    )
  );
}

/**
 * Mount the HW3 FlashSaleApp into a root container and return an unmount cleanup function.
 *
 * @param {HTMLElement} rootContainer
 * @returns {() => void}
 */
export function mountFlashSaleApp(rootContainer) {
  if (!rootContainer) {
    return () => {};
  }

  const cleanupDelegation = setupEventDelegation(rootContainer);
  const initialItems = FLASH_SALE_ITEMS.map((item) => createInitialItemState(item));
  const coordinator = new StockLockCoordinator(initialItems, { baseDelayMs: 60 });
  const itemLockTimers = new Map();
  let lockSequence = 0;
  let latestRemainingMs = SALE_DURATION_MS;

  let setItemsExternal = null;
  let setStatusExternal = null;
  let setSaleExpiredExternal = null;

  const cancelItemLockTimer = (itemId) => {
    const cancel = itemLockTimers.get(itemId);
    if (cancel) {
      cancel();
      itemLockTimers.delete(itemId);
    }
  };

  const cancelSaleTimer = createAntiDriftTimer(
    SALE_DURATION_MS,
    (remainingMs) => {
      latestRemainingMs = remainingMs;
      const timeEl = rootContainer.querySelector('#flash-sale-countdown');
      if (timeEl) {
        timeEl.textContent = formatCountdown(remainingMs);
      }
    },
    () => {
      if (setSaleExpiredExternal) {
        setSaleExpiredExternal(true);
      }
      if (setStatusExternal) {
        setStatusExternal('Flash sale countdown ended.');
      }
    }
  );

  function FlashSaleHost() {
    const [items, setItems] = useState(initialItems);
    const [saleExpired, setSaleExpired] = useState(false);
    const [statusLog, setStatusLog] = useState('Ready for 11.11 flash-sale reservations.');
    const [burstSummary, setBurstSummary] = useState(null);

    setItemsExternal = setItems;
    setStatusExternal = setStatusLog;
    setSaleExpiredExternal = setSaleExpired;

    const updateItem = (itemId, event) => {
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? reduceInventoryItem(item, event) : item
        )
      );
    };

    const handleReserve = (itemId) => {
      const target = items.find((it) => it.id === itemId);
      if (!target || target.status === ITEM_STATES.RESERVED || target.stock <= 0) {
        return;
      }

      lockSequence++;
      const lockId = `lock-${itemId}-${lockSequence}`;
      updateItem(itemId, { type: INVENTORY_EVENTS.RESERVE, lockId });
      setStatusLog(`Reserved 1 unit of ${target.name} (10s lock active).`);

      cancelItemLockTimer(itemId);
      const cancelLock = createAntiDriftTimer(
        LOCK_DURATION_MS,
        () => {},
        () => {
          itemLockTimers.delete(itemId);
          updateItem(itemId, { type: INVENTORY_EVENTS.EXPIRE_LOCK, lockId });
          setStatusLog(`Reservation lock expired for ${target.name}. Stock rolled back.`);
        }
      );
      itemLockTimers.set(itemId, cancelLock);
    };

    const handleCheckout = async (itemId) => {
      const target = items.find((it) => it.id === itemId);
      if (!target || target.status !== ITEM_STATES.RESERVED) {
        return;
      }

      const activeLockId = target.lockId;
      cancelItemLockTimer(itemId);
      setStatusLog(`Processing checkout for ${target.name}...`);

      const result = await coordinator.requestPurchase(
        itemId,
        `${BUYER_PROFILE.fullName} (${BUYER_PROFILE.studentId})`
      );

      if (result.ok) {
        updateItem(itemId, {
          type: INVENTORY_EVENTS.CONFIRM_CHECKOUT,
          lockId: activeLockId,
        });
        setStatusLog(
          `Confirmed purchase of ${target.name} in ${result.latencyMs}ms.`
        );
      } else {
        updateItem(itemId, {
          type: INVENTORY_EVENTS.ROLLBACK,
          lockId: activeLockId,
          outOfStock: true,
          reason: result.reason,
        });
        setStatusLog(`Checkout rejected for ${target.name}: ${result.reason}.`);
      }
    };

    const handleRelease = (itemId) => {
      const target = items.find((it) => it.id === itemId);
      if (!target || target.status !== ITEM_STATES.RESERVED) {
        return;
      }

      const activeLockId = target.lockId;
      cancelItemLockTimer(itemId);
      updateItem(itemId, {
        type: INVENTORY_EVENTS.EXPIRE_LOCK,
        lockId: activeLockId,
      });
      setStatusLog(`Released reservation for ${target.name}.`);
    };

    const handleRunBurst = async () => {
      setStatusLog('Running 12-buyer concurrent contention burst...');
      const summary = await runConcurrencyBurst({
        itemId: 'vn-1111-kb-01',
        initialStock: 3,
        buyerCount: 12,
        delayMs: 15,
      });
      setBurstSummary(summary);
      setStatusLog(
        `Burst finished: ${summary.succeeded} succeeded, ${summary.rejected} rejected, 0 negative stock.`
      );
    };

    return createElement(FlashSaleView, {
      items,
      remainingSaleMs: latestRemainingMs,
      saleExpired,
      statusLog,
      burstSummary,
      onReserve: handleReserve,
      onCheckout: handleCheckout,
      onRelease: handleRelease,
      onRunBurst: handleRunBurst,
    });
  }

  const render = () => {
    resetCursor();
    const tree = renderToDOM(createElement(FlashSaleHost, null));
    rootContainer.replaceChildren(tree);
  };

  setRenderer(render);
  render();

  return () => {
    cancelSaleTimer();
    for (const cancel of itemLockTimers.values()) {
      cancel();
    }
    itemLockTimers.clear();
    cleanupDelegation();
  };
}
