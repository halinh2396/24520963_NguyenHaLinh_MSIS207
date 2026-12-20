/**
 * Detect circular references in nested child arrays or VNode trees.
 * Throws a clear Error before flattening to avoid infinite recursion.
 *
 * @param {unknown[]} items
 * @param {WeakSet<object>} [seen]
 */
function assertNoCircularChildren(items, seen = new WeakSet()) {
  for (const item of items) {
    if (Array.isArray(item)) {
      if (seen.has(item)) {
        throw new Error('Circular reference detected in createElement children.');
      }
      seen.add(item);
      assertNoCircularChildren(item, seen);
      seen.delete(item);
    } else if (item !== null && typeof item === 'object') {
      if (seen.has(item)) {
        throw new Error('Circular reference detected in createElement children.');
      }
      seen.add(item);
      if (Array.isArray(item.props?.children)) {
        assertNoCircularChildren(item.props.children, seen);
      }
      seen.delete(item);
    }
  }
}

/**
 * Create a Virtual DOM text node.
 *
 * @param {string | number | boolean} text
 * @returns {{ type: 'TEXT_ELEMENT', props: { nodeValue: string, children: [] } }}
 */
export function createTextElement(text) {
  return {
    type: 'TEXT_ELEMENT',
    props: {
      nodeValue: String(text),
      children: [],
    },
  };
}

/**
 * Create a Virtual DOM element node.
 *
 * @param {string | Function} type
 * @param {Record<string, unknown> | null | undefined} props
 * @param {...unknown} children
 * @returns {{ type: string | Function, props: Record<string, unknown> }}
 */
export function createElement(type, props, ...children) {
  const safeProps = props ?? {};

  assertNoCircularChildren(children);

  const normalizedChildren = children
    .flat(Infinity)
    .filter((child) => child !== null && child !== undefined && child !== false)
    .map((child) => (typeof child === 'object' ? child : createTextElement(child)));

  return {
    type,
    props: {
      ...safeProps,
      children: normalizedChildren,
    },
  };
}
