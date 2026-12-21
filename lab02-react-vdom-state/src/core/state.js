const stateStore = [];
let cursor = 0;
let triggerRender = () => {};

/**
 * Register the root re-render callback triggered after state updates.
 *
 * @param {() => void} rerenderFn
 */
export function setRenderer(rerenderFn) {
  if (typeof rerenderFn === 'function') {
    triggerRender = rerenderFn;
  }
}

/**
 * Reset the hook cursor to 0 before each render pass.
 */
export function resetCursor() {
  cursor = 0;
}

/**
 * Clear all stored hook slots when switching between root modules.
 */
export function clearStateStore() {
  stateStore.length = 0;
  cursor = 0;
}

/**
 * Read and update a state slot at the current hook cursor.
 *
 * @template T
 * @param {T} initialValue
 * @returns {[T, (nextValue: T | ((prev: T) => T)) => void]}
 */
export function useState(initialValue) {
  const currentCursor = cursor;

  if (stateStore[currentCursor] === undefined) {
    stateStore[currentCursor] = initialValue ?? undefined;
  }

  const setState = (nextValue) => {
    const resolvedValue =
      typeof nextValue === 'function'
        ? nextValue(stateStore[currentCursor])
        : nextValue;

    if (!Object.is(stateStore[currentCursor], resolvedValue)) {
      stateStore[currentCursor] = resolvedValue;
      triggerRender();
    }
  };

  cursor++;
  return [stateStore[currentCursor], setState];
}

