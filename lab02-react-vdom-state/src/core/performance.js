/**
 * Compare two prop objects shallowly using Object.is.
 *
 * @param {Record<string, unknown> | null | undefined} prevProps
 * @param {Record<string, unknown> | null | undefined} nextProps
 * @returns {boolean}
 */
export function shallowEqual(prevProps, nextProps) {
  if (Object.is(prevProps, nextProps)) {
    return true;
  }

  if (
    typeof prevProps !== 'object' ||
    prevProps === null ||
    typeof nextProps !== 'object' ||
    nextProps === null
  ) {
    return false;
  }

  const prevKeys = Object.keys(prevProps);
  const nextKeys = Object.keys(nextProps);

  if (prevKeys.length !== nextKeys.length) {
    return false;
  }

  for (const key of prevKeys) {
    if (!Object.hasOwn(nextProps, key) || !Object.is(prevProps[key], nextProps[key])) {
      return false;
    }
  }

  return true;
}

/**
 * Memoize a functional component by caching its last props and rendered VNode.
 *
 * @template P
 * @param {(props: P) => unknown} FunctionalComponent
 * @returns {(props: P) => unknown}
 */
export function memo(FunctionalComponent) {
  let hasCached = false;
  let lastProps = null;
  let lastResult = null;

  return function MemoizedComponent(props) {
    const safeProps = props ?? {};
    if (hasCached && shallowEqual(lastProps, safeProps)) {
      return lastResult;
    }

    lastProps = safeProps;
    lastResult = FunctionalComponent(safeProps);
    hasCached = true;
    return lastResult;
  };
}

/**
 * Calculate the visible item window and vertical offset for virtualized lists.
 *
 * @param {{
 *   scrollTop: number,
 *   viewportHeight: number,
 *   itemHeight: number,
 *   totalCount: number,
 *   buffer?: number
 * }} params
 * @returns {{ startIndex: number, endIndex: number, offsetY: number, totalHeight: number }}
 */
export function calculateWindow({
  scrollTop,
  viewportHeight,
  itemHeight,
  totalCount,
  buffer = 2,
}) {
  const safeTotal = Math.max(0, totalCount);
  const safeItemHeight = Math.max(1, itemHeight);
  const totalHeight = safeTotal * safeItemHeight;

  if (safeTotal === 0) {
    return {
      startIndex: 0,
      endIndex: 0,
      offsetY: 0,
      totalHeight: 0,
    };
  }

  const safeScrollTop = Math.max(0, scrollTop);
  const safeViewport = Math.max(0, viewportHeight);
  const rawStart = Math.floor(safeScrollTop / safeItemHeight);
  const visibleCount = Math.ceil(safeViewport / safeItemHeight);

  const startIndex = Math.max(0, rawStart - buffer);
  const endIndex = Math.min(safeTotal - 1, rawStart + visibleCount + buffer);
  const offsetY = startIndex * safeItemHeight;

  return {
    startIndex,
    endIndex,
    offsetY,
    totalHeight,
  };
}
