const EVENT_PROP_MAP = {
  click: 'onClick',
  input: 'onInput',
  keydown: 'onKeyDown',
  change: 'onChange',
};

const DELEGATED_EVENTS = ['click', 'input', 'keydown', 'change'];

/**
 * Attach root-level event delegation on a container element.
 * Walks from the event target up to rootContainer and invokes matching VNode handlers.
 *
 * @param {HTMLElement} rootContainer
 * @returns {() => void} Cleanup function to remove delegated listeners.
 */
export function setupEventDelegation(rootContainer) {
  if (!rootContainer || rootContainer.__eventDelegationReady) {
    return () => {};
  }

  rootContainer.__eventDelegationReady = true;
  const listeners = [];

  for (const eventType of DELEGATED_EVENTS) {
    const handlerProp = EVENT_PROP_MAP[eventType];

    const listener = (nativeEvent) => {
      let stopped = false;
      const originalStopPropagation = nativeEvent.stopPropagation.bind(nativeEvent);
      nativeEvent.stopPropagation = () => {
        stopped = true;
        originalStopPropagation();
      };

      let target = nativeEvent.target;
      if (target && target.nodeType === 3) {
        target = target.parentNode;
      }

      while (target && target !== rootContainer.parentNode) {
        const handler = target.__vnode?.props?.[handlerProp];
        if (typeof handler === 'function') {
          handler(nativeEvent);
          if (stopped) {
            break;
          }
        }
        if (target === rootContainer) {
          break;
        }
        target = target.parentNode;
      }
    };

    rootContainer.addEventListener(eventType, listener);
    listeners.push({ eventType, listener });
  }

  return () => {
    for (const { eventType, listener } of listeners) {
      rootContainer.removeEventListener(eventType, listener);
    }
    delete rootContainer.__eventDelegationReady;
  };
}
