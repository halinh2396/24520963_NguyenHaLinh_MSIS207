import assert from 'node:assert/strict';
import { FLASH_SALE_ITEMS } from './catalog.js';
import { createAntiDriftTimer } from './antiDriftTimer.js';
import {
  ITEM_STATES,
  INVENTORY_EVENTS,
  createInitialItemState,
  reduceInventoryItem,
} from './inventoryFsm.js';
import { StockLockCoordinator, runConcurrencyBurst } from './concurrencySim.js';

// 1. Optimistic inventory reservation & duplicate-reserve guard
let itemState = createInitialItemState({
  ...FLASH_SALE_ITEMS[0],
  stock: 2,
});
assert.equal(itemState.status, ITEM_STATES.AVAILABLE);
assert.equal(itemState.stock, 2);

itemState = reduceInventoryItem(itemState, {
  type: INVENTORY_EVENTS.RESERVE,
  lockId: 'lock-1',
});
assert.equal(itemState.status, ITEM_STATES.RESERVED);
assert.equal(itemState.stock, 1);
assert.equal(itemState.reservedCount, 1);

// Duplicate reserve while lock is active must not decrement stock again
const duplicateAttempt = reduceInventoryItem(itemState, {
  type: INVENTORY_EVENTS.RESERVE,
  lockId: 'lock-2',
});
assert.equal(duplicateAttempt.stock, 1);
assert.equal(duplicateAttempt.reservedCount, 1);

// 2. Lock expiry rollback (and stale lockId protection)
const staleExpiry = reduceInventoryItem(itemState, {
  type: INVENTORY_EVENTS.EXPIRE_LOCK,
  lockId: 'wrong-lock',
});
assert.equal(staleExpiry.status, ITEM_STATES.RESERVED);
assert.equal(staleExpiry.stock, 1);

itemState = reduceInventoryItem(itemState, {
  type: INVENTORY_EVENTS.EXPIRE_LOCK,
  lockId: 'lock-1',
});
assert.equal(itemState.status, ITEM_STATES.AVAILABLE);
assert.equal(itemState.stock, 2);
assert.equal(itemState.reservedCount, 0);

// 3. Sold-out guard & server out-of-stock rollback
let zeroItem = createInitialItemState({
  id: 'sold-out-test',
  name: 'Sold Out Item',
  stock: 0,
  salePriceVnd: 100000,
});
assert.equal(zeroItem.status, ITEM_STATES.SOLD_OUT);
zeroItem = reduceInventoryItem(zeroItem, {
  type: INVENTORY_EVENTS.RESERVE,
  lockId: 'lock-zero',
});
assert.equal(zeroItem.status, ITEM_STATES.SOLD_OUT);
assert.equal(zeroItem.stock, 0);

let contendedItem = createInitialItemState({
  id: 'contended-test',
  name: 'Contended Item',
  stock: 1,
  salePriceVnd: 100000,
});
contendedItem = reduceInventoryItem(contendedItem, {
  type: INVENTORY_EVENTS.RESERVE,
  lockId: 'lock-c1',
});
contendedItem = reduceInventoryItem(contendedItem, {
  type: INVENTORY_EVENTS.ROLLBACK,
  lockId: 'lock-c1',
  outOfStock: true,
});
assert.equal(contendedItem.status, ITEM_STATES.SOLD_OUT);
assert.equal(contendedItem.stock, 0);
assert.equal(contendedItem.reservedCount, 0);

// 4. Zero negative stock under concurrent calls
const burstSummary = await runConcurrencyBurst({
  itemId: 'vn-1111-kb-01',
  initialStock: 4,
  buyerCount: 25,
  delayMs: 5,
});
assert.equal(burstSummary.totalRequests, 25);
assert.equal(burstSummary.succeeded, 4);
assert.equal(burstSummary.rejected, 21);
assert.equal(burstSummary.finalStock, 0);
assert.equal(burstSummary.negativeStockDetected, false);

const coordinator = new StockLockCoordinator([{ id: 'item-x', stock: 1 }], { baseDelayMs: 5 });
const [resA, resB] = await Promise.all([
  coordinator.requestPurchase('item-x', 'Nguyen Ha Linh'),
  coordinator.requestPurchase('item-x', 'Buyer 2'),
]);
assert.equal([resA.ok, resB.ok].filter(Boolean).length, 1);
assert.equal(coordinator.getStock('item-x'), 0);

// 5. Anti-drift timer expiration check
let expiredCalled = false;
await new Promise((resolve) => {
  createAntiDriftTimer(
    40,
    () => {},
    () => {
      expiredCalled = true;
      resolve();
    }
  );
});
assert.equal(expiredCalled, true);

console.log('All HW3 Flash-Sale unit and concurrency tests passed.');
