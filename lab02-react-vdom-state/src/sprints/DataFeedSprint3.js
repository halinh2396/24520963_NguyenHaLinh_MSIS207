import { createElement, renderToDOM } from '../core/vdom.js';
import { resetCursor, setRenderer, useState } from '../core/state.js';
import { setupEventDelegation } from '../core/events.js';

export const FEED_STATES = Object.freeze({
  IDLE: 'IDLE',
  LOADING: 'LOADING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
});

const VALID_TRANSITIONS = Object.freeze({
  [FEED_STATES.IDLE]: new Set([FEED_STATES.LOADING]),
  [FEED_STATES.LOADING]: new Set([FEED_STATES.SUCCESS, FEED_STATES.ERROR]),
  [FEED_STATES.SUCCESS]: new Set([FEED_STATES.LOADING, FEED_STATES.IDLE]),
  [FEED_STATES.ERROR]: new Set([FEED_STATES.LOADING, FEED_STATES.IDLE]),
});

const SAMPLE_FEED_ITEMS = [
  {
    id: 'msis207-feed-01',
    course: 'MSIS207',
    title: 'Lab 02 Sprint 1: VNode Factory & XSS-Safe Mounting',
    owner: 'Nguyen Ha Linh (24520963)',
    updatedAt: '09:00',
  },
  {
    id: 'msis207-feed-02',
    course: 'MSIS207',
    title: 'Lab 02 Sprint 2: Indexed useState & Root Event Delegation',
    owner: 'Nguyen Ha Linh (24520963)',
    updatedAt: '10:15',
  },
  {
    id: 'msis207-feed-03',
    course: 'MSIS207',
    title: 'Lab 02 Sprint 3: Memoization, Windowing & 4-State FSM',
    owner: 'Nguyen Ha Linh (24520963)',
    updatedAt: '11:30',
  },
];

const SKELETON_ROWS = ['skel-1', 'skel-2', 'skel-3'];

/**
 * Validate and perform a strict 4-state FSM transition.
 *
 * @param {'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'} currentState
 * @param {'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'} nextState
 * @returns {'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'}
 */
export function transitionFeedState(currentState, nextState) {
  const allowed = VALID_TRANSITIONS[currentState];
  if (!allowed || !allowed.has(nextState)) {
    throw new Error(`Invalid FSM transition from ${currentState} to ${nextState}.`);
  }
  return nextState;
}

/**
 * 4-State Finite State Machine Data Feed component for Sprint 3.
 */
export function DataFeedSprint3() {
  const [status, setStatus] = useState(FEED_STATES.IDLE);
  const [items, setItems] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastOutcome, setLastOutcome] = useState('SUCCESS');

  const runFetchSimulation = (outcome) => {
    setLastOutcome(outcome);
    setErrorMessage('');
    setStatus((prev) => transitionFeedState(prev, FEED_STATES.LOADING));

    window.setTimeout(() => {
      if (outcome === 'ERROR') {
        setErrorMessage('Could not reach the UIT MSIS207 feed server. Please check your connection.');
        setStatus((prev) => transitionFeedState(prev, FEED_STATES.ERROR));
        return;
      }

      setItems(SAMPLE_FEED_ITEMS);
      setStatus((prev) => transitionFeedState(prev, FEED_STATES.SUCCESS));
    }, 650);
  };

  const handleRetry = () => {
    runFetchSimulation('SUCCESS');
  };

  const handleReset = () => {
    setItems([]);
    setErrorMessage('');
    setStatus((prev) => transitionFeedState(prev, FEED_STATES.IDLE));
  };

  return createElement(
    'main',
    { className: 'sprint3-main', 'aria-labelledby': 'sprint3-title' },
    createElement(
      'header',
      { className: 'sprint3-header' },
      createElement('h1', { id: 'sprint3-title' }, 'Sprint 3: 4-State FSM Data Feed'),
      createElement(
        'p',
        null,
        'Student: Nguyen Ha Linh (24520963) — UIT MSIS207'
      ),
      createElement(
        'p',
        { className: 'fsm-badge', 'aria-live': 'polite' },
        `Current FSM State: ${status}`
      )
    ),
    createElement(
      'section',
      { className: 'sprint3-controls', 'aria-label': 'Simulation Controls' },
      createElement(
        'button',
        {
          type: 'button',
          className: 'btn btn-primary',
          disabled: status === FEED_STATES.LOADING,
          onClick: () => runFetchSimulation('SUCCESS'),
        },
        'Simulate Success'
      ),
      createElement(
        'button',
        {
          type: 'button',
          className: 'btn btn-danger',
          disabled: status === FEED_STATES.LOADING,
          onClick: () => runFetchSimulation('ERROR'),
        },
        'Simulate Error'
      ),
      status === FEED_STATES.SUCCESS || status === FEED_STATES.ERROR
        ? createElement(
            'button',
            {
              type: 'button',
              className: 'btn btn-secondary',
              onClick: handleReset,
            },
            'Reset to IDLE'
          )
        : null
    ),
    createElement(
      'section',
      {
        className: 'sprint3-panel',
        'aria-label': 'Feed Output',
        'aria-busy': String(status === FEED_STATES.LOADING),
      },
      status === FEED_STATES.IDLE
        ? createElement(
            'p',
            { className: 'idle-message' },
            'Feed is idle. Choose "Simulate Success" or "Simulate Error" to start.'
          )
        : null,
      status === FEED_STATES.LOADING
        ? createElement(
            'ul',
            { className: 'skeleton-list', 'aria-label': 'Loading feed items' },
            ...SKELETON_ROWS.map((rowId) =>
              createElement(
                'li',
                { key: rowId, className: 'skeleton-card' },
                createElement('span', { className: 'skeleton-line skeleton-title' }),
                createElement('span', { className: 'skeleton-line skeleton-meta' })
              )
            )
          )
        : null,
      status === FEED_STATES.ERROR
        ? createElement(
            'article',
            { className: 'error-box', role: 'alert' },
            createElement('h2', null, 'Feed Request Failed'),
            createElement(
              'p',
              null,
              errorMessage || `Failed during ${lastOutcome} simulation.`
            ),
            createElement(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                onClick: handleRetry,
              },
              'Retry Connection'
            )
          )
        : null,
      status === FEED_STATES.SUCCESS
        ? createElement(
            'ul',
            { className: 'feed-list' },
            ...items.map((item) =>
              createElement(
                'li',
                { key: item.id, className: 'feed-card' },
                createElement('h2', { className: 'feed-title' }, item.title),
                createElement(
                  'p',
                  { className: 'feed-meta' },
                  `${item.course} | ${item.owner} | Updated ${item.updatedAt}`
                )
              )
            )
          )
        : null
    )
  );
}

/**
 * Mount DataFeedSprint3 into a root container.
 *
 * @param {HTMLElement} rootContainer
 */
export function mountDataFeedSprint3(rootContainer) {
  if (!rootContainer) {
    return;
  }

  setupEventDelegation(rootContainer);

  const render = () => {
    resetCursor();
    const tree = renderToDOM(createElement(DataFeedSprint3, null));
    rootContainer.replaceChildren(tree);
  };

  setRenderer(render);
  render();
}
