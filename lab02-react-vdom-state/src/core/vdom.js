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

const SVG_TAGS = new Set(['svg', 'path', 'circle', 'rect', 'line']);

/**
 * Apply VNode props to a real DOM element without attaching inline event listeners.
 *
 * @param {Element} dom
 * @param {Record<string, unknown>} props
 * @param {boolean} isSvg
 */
function applyProps(dom, props, isSvg) {
  for (const [key, value] of Object.entries(props)) {
    if (key === 'children' || key === 'key' || key.startsWith('on')) {
      continue;
    }

    if (value === null || value === undefined) {
      continue;
    }

    if (key === 'className') {
      if (isSvg) {
        dom.setAttribute('class', String(value));
      } else {
        dom.className = String(value);
      }
      continue;
    }

    if (key === 'style' && typeof value === 'object') {
      Object.assign(dom.style, value);
      continue;
    }

    if (key === 'dataset' && typeof value === 'object') {
      for (const [dataKey, dataValue] of Object.entries(value)) {
        if (dataValue !== null && dataValue !== undefined) {
          dom.dataset[dataKey] = String(dataValue);
        }
      }
      continue;
    }

    if (typeof value === 'boolean') {
      if (value) {
        dom.setAttribute(key, '');
      }
      continue;
    }

    dom.setAttribute(key, String(value));
  }
}

/**
 * Render a Virtual DOM node into a real DOM node.
 *
 * @param {unknown} vNode
 * @returns {Node}
 */
export function renderToDOM(vNode) {
  if (vNode === null || vNode === undefined || vNode === false) {
    return document.createTextNode('');
  }

  if (typeof vNode !== 'object') {
    return document.createTextNode(String(vNode));
  }

  if (typeof vNode.type === 'function') {
    return renderToDOM(vNode.type(vNode.props ?? {}));
  }

  if (vNode.type === 'TEXT_ELEMENT') {
    return document.createTextNode(vNode.props?.nodeValue ?? '');
  }

  const isSvg = SVG_TAGS.has(vNode.type);
  const dom = isSvg
    ? document.createElementNS('http://www.w3.org/2000/svg', vNode.type)
    : document.createElement(vNode.type);

  dom.__vnode = vNode;
  applyProps(dom, vNode.props ?? {}, isSvg);

  const children = vNode.props?.children ?? [];
  for (const child of children) {
    dom.appendChild(renderToDOM(child));
  }

  return dom;
}

