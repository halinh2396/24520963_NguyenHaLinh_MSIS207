import { createElement, renderToDOM } from '../core/vdom.js';

/**
 * Functional component for the Sprint 1 verification header.
 *
 * @param {{ title: string, subtitle: string }} props
 */
function SprintHeader({ title, subtitle }) {
  return createElement(
    'header',
    { className: 'sprint-header' },
    createElement('h1', null, title),
    createElement('p', null, subtitle)
  );
}

/**
 * Run Sprint 1 VNode and DOM mounting verification checks.
 *
 * @param {HTMLElement | null} [targetRoot]
 * @returns {Node}
 */
export function runSprint1Verification(targetRoot = document.getElementById('app')) {
  const xssImgPayload = '<img onerror=alert(1)> Safe Text';
  const xssScriptPayload = '<script>alert(1)</script>';

  const appTree = createElement(
    'main',
    { className: 'sprint-main', 'aria-label': 'Sprint 1 Verification' },
    createElement(SprintHeader, {
      title: 'Sprint 1: VNode & Mounting Engine',
      subtitle: 'Semantic DOM rendering with XSS-safe text nodes',
    }),
    createElement(
      'section',
      { className: 'sprint-section', 'aria-labelledby': 'xss-heading' },
      createElement('h2', { id: 'xss-heading' }, 'XSS Safety Check'),
      createElement('p', { id: 'xss-img-output' }, xssImgPayload),
      createElement('p', { id: 'xss-script-output' }, xssScriptPayload),
      createElement(
        'button',
        {
          type: 'button',
          className: 'primary-btn',
          'data-action': 'verify',
          style: { padding: '0.5rem 1rem', cursor: 'pointer' },
          onClick: () => {},
        },
        'Verify Action'
      )
    )
  );

  const mountedMain = renderToDOM(appTree);

  if (targetRoot) {
    targetRoot.replaceChildren(mountedMain);
  }

  const imgParagraph = mountedMain.querySelector('#xss-img-output');
  const scriptParagraph = mountedMain.querySelector('#xss-script-output');
  const buttonEl = mountedMain.querySelector('button[data-action="verify"]');

  console.assert(mountedMain.tagName === 'MAIN', 'Root element must be <main>.');
  console.assert(mountedMain.querySelector('header') !== null, 'Header component must mount.');
  console.assert(mountedMain.querySelector('section') !== null, 'Section element must mount.');
  console.assert(buttonEl !== null, 'Semantic <button> must mount.');
  console.assert(
    typeof buttonEl?.__vnode?.props?.onClick === 'function',
    'onClick handler must remain on __vnode.props for root Event Delegation.'
  );
  console.assert(
    imgParagraph?.querySelector('img') === null && imgParagraph?.textContent === xssImgPayload,
    'XSS <img> payload must render as plain text, not an HTML element.'
  );
  console.assert(
    scriptParagraph?.querySelector('script') === null &&
      scriptParagraph?.textContent === xssScriptPayload,
    'XSS <script> payload must render as plain text, not an executable tag.'
  );

  console.info('Sprint 1 verification checks completed.');
  return mountedMain;
}

if (typeof document !== 'undefined' && document.getElementById('app')) {
  runSprint1Verification(document.getElementById('app'));
}
