import { createElement, renderToDOM } from '../core/vdom.js';
import { resetCursor, setRenderer, useState } from '../core/state.js';
import { setupEventDelegation } from '../core/events.js';

const INITIAL_TASKS = [
  {
    id: '24520963-1001-4000-8000-000000000001',
    title: 'Review MSIS207 Lab 02 VDOM rules (Nguyen Ha Linh)',
    done: true,
  },
  {
    id: '24520963-1002-4000-8000-000000000002',
    title: 'Verify root Event Delegation on UIT task list',
    done: false,
  },
  {
    id: '24520963-1003-4000-8000-000000000003',
    title: 'Prepare 3-minute live defense for Sprint 2',
    done: false,
  },
];

const FILTERS = ['ALL', 'ACTIVE', 'DONE'];

/**
 * Generate a stable unique identifier for new tasks.
 *
 * @returns {string}
 */
function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${performance.now().toString(36)}`;
}

/**
 * Reactive Task Manager component built with custom VDOM and useState.
 */
export function TaskManagerApp() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [draftTitle, setDraftTitle] = useState('');
  const [filter, setFilter] = useState('ALL');

  const handleAddTask = () => {
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      return;
    }

    setTasks((prevTasks) => [
      ...prevTasks,
      {
        id: createTaskId(),
        title: trimmed,
        done: false,
      },
    ]);
    setDraftTitle('');
  };

  const handleToggleTask = (taskId) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task
      )
    );
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddTask();
    }
  };

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'ACTIVE') {
      return !task.done;
    }
    if (filter === 'DONE') {
      return task.done;
    }
    return true;
  });

  const activeCount = tasks.filter((task) => !task.done).length;

  return createElement(
    'main',
    { className: 'task-app', 'aria-labelledby': 'task-app-title' },
    createElement(
      'header',
      { className: 'task-header' },
      createElement('h1', { id: 'task-app-title' }, 'MSIS207 Task Manager'),
      createElement(
        'p',
        null,
        `Nguyen Ha Linh (24520963) — ${activeCount} active / ${tasks.length} total`
      )
    ),
    createElement(
      'section',
      { className: 'task-controls', 'aria-label': 'Add new task' },
      createElement('label', { for: 'new-task-input' }, 'New Task'),
      createElement('input', {
        id: 'new-task-input',
        type: 'text',
        value: draftTitle,
        placeholder: 'Enter a task title...',
        onInput: (event) => setDraftTitle(event.target.value),
        onKeyDown: handleInputKeyDown,
      }),
      createElement(
        'button',
        {
          type: 'button',
          'data-action': 'add-task',
          onClick: handleAddTask,
        },
        'Add Task'
      )
    ),
    createElement(
      'section',
      { className: 'task-filters', 'aria-label': 'Filter tasks' },
      ...FILTERS.map((filterName) =>
        createElement(
          'button',
          {
            key: `filter-${filterName}`,
            type: 'button',
            'aria-pressed': String(filter === filterName),
            className: filter === filterName ? 'filter-btn active' : 'filter-btn',
            onClick: () => setFilter(filterName),
          },
          filterName
        )
      )
    ),
    createElement(
      'section',
      { className: 'task-list-section', 'aria-label': 'Task list' },
      visibleTasks.length === 0
        ? createElement('p', { className: 'empty-state' }, 'No tasks match this filter.')
        : createElement(
            'ul',
            { className: 'task-list' },
            ...visibleTasks.map((task) =>
              createElement(
                'li',
                {
                  key: task.id,
                  className: task.done ? 'task-item done' : 'task-item',
                },
                createElement(
                  'button',
                  {
                    type: 'button',
                    'aria-pressed': String(task.done),
                    onClick: () => handleToggleTask(task.id),
                  },
                  task.done ? `[Done] ${task.title}` : `[Active] ${task.title}`
                )
              )
            )
          )
    )
  );
}

/**
 * Mount TaskManagerApp into a root container with Event Delegation and reactive re-rendering.
 *
 * @param {HTMLElement} rootContainer
 */
export function mountTaskManagerApp(rootContainer) {
  if (!rootContainer) {
    return;
  }

  setupEventDelegation(rootContainer);

  const render = () => {
    const activeEl = document.activeElement;
    const focusedId = activeEl?.id || null;
    const selStart = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;
    const selEnd = typeof activeEl?.selectionEnd === 'number' ? activeEl.selectionEnd : null;

    resetCursor();
    const tree = renderToDOM(createElement(TaskManagerApp, null));
    rootContainer.replaceChildren(tree);

    if (focusedId) {
      const nextFocused = document.getElementById(focusedId);
      if (nextFocused) {
        nextFocused.focus();
        if (selStart !== null && selEnd !== null && typeof nextFocused.setSelectionRange === 'function') {
          nextFocused.setSelectionRange(selStart, selEnd);
        }
      }
    }
  };

  setRenderer(render);
  render();
}
