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
