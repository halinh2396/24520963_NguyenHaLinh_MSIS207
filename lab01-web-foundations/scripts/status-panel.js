'use strict';

const MILESTONES = [
  {
    title: 'MSIS207 Lab 01: Semantic Landmarks',
    detail: 'Completed zero-div HTML5 portfolio structure with accessible navigation.',
    course: 'MSIS207',
    status: 'Done',
  },
  {
    title: 'T-02 Design Tokens & Theme Engine',
    detail: 'Built WCAG AA light/dark tokens and persistent localStorage theme toggle.',
    course: 'MSIS207',
    status: 'Done',
  },
  {
    title: 'IT004 Database Schema Normalization',
    detail: 'Reviewing 3NF relational tables and indexing strategies for coursework.',
    course: 'IT004',
    status: 'In Progress',
  },
];

const LOADING_DELAY_MS = 350;

function createHeading(text) {
  const heading = document.createElement('h3');
  heading.textContent = text;
  return heading;
}

function renderLoading(container) {
  container.dataset.state = 'loading';
  container.replaceChildren(createHeading('Recent Updates'));

  const list = document.createElement('ul');
  list.className = 'skeleton-list';
  list.setAttribute('aria-label', 'Loading updates');

  for (let i = 0; i < 3; i += 1) {
    const item = document.createElement('li');
    item.className = 'skeleton-item';
    list.appendChild(item);
  }

  container.appendChild(list);
}

function renderLive(container) {
  container.dataset.state = 'live';
  container.replaceChildren(createHeading('Active UIT Milestones'));

  const list = document.createElement('ul');
  list.className = 'milestone-list';

  for (const milestone of MILESTONES) {
    const item = document.createElement('li');
    item.className = 'milestone-item';

    const title = document.createElement('strong');
    title.textContent = milestone.title;

    const detail = document.createElement('p');
    detail.textContent = milestone.detail;

    const meta = document.createElement('p');
    meta.className = 'milestone-meta';

    const courseBadge = document.createElement('span');
    courseBadge.className = 'milestone-badge';
    courseBadge.textContent = milestone.course;

    const statusBadge = document.createElement('span');
    statusBadge.className = 'milestone-badge';
    statusBadge.textContent = milestone.status;

    meta.append(courseBadge, statusBadge);
    item.append(title, detail, meta);
    list.appendChild(item);
  }

  container.appendChild(list);
}

function renderEmpty(container) {
  container.dataset.state = 'empty';
  container.replaceChildren(createHeading('Recent Updates'));

  const message = document.createElement('p');
  message.className = 'status-empty';
  message.textContent = 'No active milestones found.';

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.dataset.action = 'retry';
  retryBtn.textContent = 'Reload Milestones';

  container.append(message, retryBtn);
}

function renderError(container) {
  container.dataset.state = 'error';
  container.replaceChildren(createHeading('Recent Updates'));

  const alertBox = document.createElement('p');
  alertBox.className = 'status-error';
  alertBox.setAttribute('role', 'alert');
  alertBox.textContent = 'Unable to load milestones. Please check your connection and try again.';

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.dataset.action = 'retry';
  retryBtn.textContent = 'Retry';

  container.append(alertBox, retryBtn);
}

function initStatusPanel() {
  const container = document.getElementById('status-container');
  const loadBtn = document.getElementById('btn-load-data');
  const emptyBtn = document.getElementById('btn-simulate-empty');
  const errorBtn = document.getElementById('btn-simulate-error');

  if (!container) {
    return;
  }

  let pendingTimer = null;

  function loadMilestones() {
    if (pendingTimer !== null) {
      window.clearTimeout(pendingTimer);
    }
    renderLoading(container);
    pendingTimer = window.setTimeout(() => {
      pendingTimer = null;
      renderLive(container);
    }, LOADING_DELAY_MS);
  }

  if (loadBtn) {
    loadBtn.addEventListener('click', loadMilestones);
  }

  if (emptyBtn) {
    emptyBtn.addEventListener('click', () => {
      if (pendingTimer !== null) {
        window.clearTimeout(pendingTimer);
        pendingTimer = null;
      }
      renderEmpty(container);
    });
  }

  if (errorBtn) {
    errorBtn.addEventListener('click', () => {
      if (pendingTimer !== null) {
        window.clearTimeout(pendingTimer);
        pendingTimer = null;
      }
      renderError(container);
    });
  }

  container.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }
    const retryTrigger = target.closest('[data-action="retry"]');
    if (retryTrigger) {
      loadMilestones();
    }
  });

  loadMilestones();
}

initStatusPanel();
