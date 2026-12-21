export const ITEM_STATES = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  RESERVED: 'RESERVED',
  CONFIRMED: 'CONFIRMED',
  SOLD_OUT: 'SOLD_OUT',
});

export const INVENTORY_EVENTS = Object.freeze({
  RESERVE: 'RESERVE',
  EXPIRE_LOCK: 'EXPIRE_LOCK',
  ROLLBACK: 'ROLLBACK',
  CONFIRM_CHECKOUT: 'CONFIRM_CHECKOUT',
});

/**
 * Create the initial deterministic FSM state for a catalog item.
 *
 * @param {{ id: string, name: string, stock: number, salePriceVnd: number }} item
 */
export function createInitialItemState(item) {
  const initialStock = Math.max(0, Number(item.stock) || 0);
  return {
    ...item,
    stock: initialStock,
    reservedCount: 0,
    purchasedCount: 0,
    lockId: null,
    status: initialStock > 0 ? ITEM_STATES.AVAILABLE : ITEM_STATES.SOLD_OUT,
    lastMessage: initialStock > 0 ? 'Ready to reserve' : 'Sold out',
  };
}

/**
 * Pure deterministic reducer for optimistic inventory reservation,
 * lock expiry rollback, and checkout confirmation.
 *
 * @param {ReturnType<typeof createInitialItemState>} state
 * @param {{ type: string, lockId?: string, outOfStock?: boolean, reason?: string }} event
 */
export function reduceInventoryItem(state, event) {
  switch (event.type) {
    case INVENTORY_EVENTS.RESERVE: {
      if (state.status === ITEM_STATES.RESERVED) {
        return {
          ...state,
          lastMessage: 'Reservation already in progress.',
        };
      }

      if (state.stock <= 0 || state.status === ITEM_STATES.SOLD_OUT) {
        return {
          ...state,
          stock: 0,
          status: ITEM_STATES.SOLD_OUT,
          lastMessage: 'Item is sold out.',
        };
      }

      const nextStock = state.stock - 1;
      return {
        ...state,
        stock: nextStock,
        reservedCount: state.reservedCount + 1,
        lockId: event.lockId ?? 'lock-default',
        status: ITEM_STATES.RESERVED,
        lastMessage: 'Optimistic reservation active. Complete checkout before lock expires.',
      };
    }

    case INVENTORY_EVENTS.EXPIRE_LOCK: {
      if (state.status !== ITEM_STATES.RESERVED || state.reservedCount <= 0) {
        return state;
      }
      if (event.lockId && state.lockId && event.lockId !== state.lockId) {
        return state;
      }

      const restoredStock = state.stock + 1;
      return {
        ...state,
        stock: restoredStock,
        reservedCount: state.reservedCount - 1,
        lockId: null,
        status: restoredStock > 0 ? ITEM_STATES.AVAILABLE : ITEM_STATES.SOLD_OUT,
        lastMessage: 'Reservation lock expired. Stock rolled back.',
      };
    }

    case INVENTORY_EVENTS.ROLLBACK: {
      if (state.status !== ITEM_STATES.RESERVED || state.reservedCount <= 0) {
        return state;
      }
      if (event.lockId && state.lockId && event.lockId !== state.lockId) {
        return state;
      }

      if (event.outOfStock) {
        return {
          ...state,
          stock: 0,
          reservedCount: state.reservedCount - 1,
          lockId: null,
          status: ITEM_STATES.SOLD_OUT,
          lastMessage: event.reason ?? 'Server reported out of stock. Rolled back.',
        };
      }

      const restoredStock = state.stock + 1;
      return {
        ...state,
        stock: restoredStock,
        reservedCount: state.reservedCount - 1,
        lockId: null,
        status: restoredStock > 0 ? ITEM_STATES.AVAILABLE : ITEM_STATES.SOLD_OUT,
        lastMessage: event.reason ?? 'Checkout failed. Stock restored.',
      };
    }

    case INVENTORY_EVENTS.CONFIRM_CHECKOUT: {
      if (state.status !== ITEM_STATES.RESERVED || state.reservedCount <= 0) {
        return state;
      }
      if (event.lockId && state.lockId && event.lockId !== state.lockId) {
        return state;
      }

      return {
        ...state,
        reservedCount: state.reservedCount - 1,
        purchasedCount: state.purchasedCount + 1,
        lockId: null,
        status: state.stock > 0 ? ITEM_STATES.CONFIRMED : ITEM_STATES.SOLD_OUT,
        lastMessage: 'Checkout confirmed.',
      };
    }

    default:
      return state;
  }
}
