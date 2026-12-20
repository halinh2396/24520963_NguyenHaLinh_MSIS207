const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
});

export function formatVnd(amount) {
  return vndFormatter.format(amount);
}

export const VIP_PASS_HOLDER = Object.freeze({
  name: 'Nguyen Ha Linh',
  mssv: '24520963',
  label: 'Nguyen Ha Linh (MSSV: 24520963)',
});

const INITIAL_ANCHOR_MS = Date.now();

export const ARENA_CRATES = Object.freeze([
  Object.freeze({
    id: 'pvs-vip-linh-24520963',
    title: 'PVS Grand Finals VIP Pass — Priority Slot',
    category: 'VIP Ticket',
    holder: VIP_PASS_HOLDER.label,
    priceVnd: 1490000,
    remainingStock: 3,
    dropEpochMs: INITIAL_ANCHOR_MS + 12_000,
    badge: 'VIP HOLDER',
  }),
  Object.freeze({
    id: 'krafton-gcoin-crate',
    title: 'KRAFTON Airdrop Supply Crate (2,500 G-Coin)',
    category: 'Supply Crate',
    holder: 'Open Public Drop',
    priceVnd: 450000,
    remainingStock: 8,
    dropEpochMs: INITIAL_ANCHOR_MS,
    badge: 'LIVE DROP',
  }),
  Object.freeze({
    id: 'pgc-jacket-bundle',
    title: 'PUBG Vietnam Championship Merch & Skin Bundle',
    category: 'Esports Bundle',
    holder: 'Open Public Drop',
    priceVnd: 890000,
    remainingStock: 5,
    dropEpochMs: INITIAL_ANCHOR_MS + 25_000,
    badge: 'LIMITED',
  }),
]);

export const PUBG_VN_STANDINGS = Object.freeze([
  Object.freeze({
    id: 'te',
    teamName: 'The Expendables',
    tag: 'TE',
    wwcdCount: 4,
    placementPts: 58,
    killPts: 84,
  }),
  Object.freeze({
    id: 'ces',
    teamName: 'Cerberus Esports',
    tag: 'CES',
    wwcdCount: 3,
    placementPts: 52,
    killPts: 79,
  }),
  Object.freeze({
    id: 'roy',
    teamName: 'Roy Esports',
    tag: 'ROY',
    wwcdCount: 2,
    placementPts: 44,
    killPts: 63,
  }),
  Object.freeze({
    id: 'agg',
    teamName: 'AGG',
    tag: 'AGG',
    wwcdCount: 1,
    placementPts: 36,
    killPts: 51,
  }),
]);

function delayWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timerId);
      reject(new DOMException('Request aborted', 'AbortError'));
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Mock API for claiming a crate/ticket drop with short network latency
 * and simulated `409 Conflict (Looted Out)` responses for optimistic rollback testing.
 *
 * @param {string} crateId
 * @param {object} [options]
 * @param {AbortSignal} [options.signal]
 * @param {number} [options.conflictRate=0.35]
 */
export async function claimCrateDrop(crateId, { signal, conflictRate = 0.35 } = {}) {
  await delayWithAbort(420, signal);

  if (Math.random() < conflictRate) {
    const conflictError = new Error('409 Conflict (Looted Out)');
    conflictError.status = 409;
    conflictError.crateId = crateId;
    throw conflictError;
  }

  return {
    ok: true,
    crateId,
    claimedAt: Date.now(),
  };
}
