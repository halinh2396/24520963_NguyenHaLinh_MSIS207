/**
 * Wait for a short async delay to simulate network latency.
 *
 * @param {number} ms
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms);
  });
}

/**
 * Serializes concurrent purchase requests per item using an async lock chain
 * so authoritative stock never drops below zero.
 */
export class StockLockCoordinator {
  /**
   * @param {Array<{ id: string, stock: number }>} items
   * @param {{ baseDelayMs?: number }} [options]
   */
  constructor(items = [], { baseDelayMs = 25 } = {}) {
    this.stockByItem = new Map();
    this.lockChains = new Map();
    this.baseDelayMs = baseDelayMs;

    for (const item of items) {
      this.stockByItem.set(item.id, Math.max(0, Number(item.stock) || 0));
    }
  }

  /**
   * Reset or initialize stock for a specific item.
   *
   * @param {string} itemId
   * @param {number} stock
   */
  setStock(itemId, stock) {
    this.stockByItem.set(itemId, Math.max(0, Number(stock) || 0));
  }

  /**
   * Get current authoritative stock for an item.
   *
   * @param {string} itemId
   * @returns {number}
   */
  getStock(itemId) {
    return this.stockByItem.get(itemId) ?? 0;
  }

  /**
   * Submit a concurrent purchase request for an item.
   *
   * @param {string} itemId
   * @param {string} buyerName
   * @param {number} [delayMs]
   * @returns {Promise<{
   *   ok: boolean,
   *   itemId: string,
   *   buyerName: string,
   *   remainingStock: number,
   *   reason: string,
   *   latencyMs: number
   * }>}
   */
  requestPurchase(itemId, buyerName, delayMs = this.baseDelayMs) {
    const start = Date.now();
    const prevLock = this.lockChains.get(itemId) ?? Promise.resolve();

    const task = prevLock.then(async () => {
      await sleep(delayMs);

      const currentStock = this.getStock(itemId);
      if (currentStock <= 0) {
        return {
          ok: false,
          itemId,
          buyerName,
          remainingStock: 0,
          reason: 'Out of stock',
          latencyMs: Date.now() - start,
        };
      }

      const nextStock = currentStock - 1;
      this.stockByItem.set(itemId, nextStock);

      return {
        ok: true,
        itemId,
        buyerName,
        remainingStock: nextStock,
        reason: 'Purchase confirmed',
        latencyMs: Date.now() - start,
      };
    });

    const settledChain = task.catch(() => {});
    this.lockChains.set(itemId, settledChain);
    return task;
  }
}

/**
 * Run a simulated burst of concurrent buyers competing for limited stock.
 *
 * @param {{
 *   itemId?: string,
 *   initialStock?: number,
 *   buyerCount?: number,
 *   delayMs?: number
 * }} [options]
 */
export async function runConcurrencyBurst({
  itemId = 'vn-1111-kb-01',
  initialStock = 3,
  buyerCount = 12,
  delayMs = 15,
} = {}) {
  const coordinator = new StockLockCoordinator([{ id: itemId, stock: initialStock }], {
    baseDelayMs: delayMs,
  });

  const requests = Array.from({ length: buyerCount }, (_, index) => {
    const buyerName =
      index === 0 ? 'Nguyen Ha Linh (24520963)' : `Concurrent Buyer #${index + 1}`;
    return coordinator.requestPurchase(itemId, buyerName, delayMs);
  });

  const results = await Promise.all(requests);
  const succeeded = results.filter((r) => r.ok).length;
  const rejected = results.length - succeeded;
  const finalStock = coordinator.getStock(itemId);

  return {
    itemId,
    initialStock,
    totalRequests: results.length,
    succeeded,
    rejected,
    finalStock,
    negativeStockDetected: finalStock < 0,
    results,
  };
}
