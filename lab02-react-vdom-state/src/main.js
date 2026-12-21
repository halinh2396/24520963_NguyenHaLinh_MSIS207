import './styles/main.css';
import './styles/sprint3.css';
import './styles/datagrid.css';
import './styles/visualizer.css';
import './styles/flashsale.css';

import { clearStateStore } from './core/state.js';
import { runSprint1Verification } from './sprints/sprint1-verify.js';
import { mountTaskManagerApp } from './sprints/TaskManagerApp.js';
import { mountDataFeedSprint3 } from './sprints/DataFeedSprint3.js';
import { mountDataGrid } from './hw1/DataGrid.js';
import { mountAudioVisualizer } from './hw2/AudioVisualizer.js';
import { mountFlashSaleApp } from './hw3/FlashSaleApp.js';

const MODULE_MOUNTERS = {
  sprint1: (container) => {
    runSprint1Verification(container);
    return null;
  },
  sprint2: (container) => {
    mountTaskManagerApp(container);
    return null;
  },
  sprint3: (container) => {
    mountDataFeedSprint3(container);
    return null;
  },
  hw1: (container) => {
    mountDataGrid(container);
    return null;
  },
  hw2: (container) => mountAudioVisualizer(container),
  hw3: (container) => mountFlashSaleApp(container),
};

const navEl = document.getElementById('shell-nav');
const stageEl = document.getElementById('module-stage');

let activeModule = 'hw3';
let activeCleanup = null;

/**
 * Switch the active module inside the workspace stage cleanly.
 *
 * @param {string} moduleKey
 */
function activateModule(moduleKey) {
  const mounter = MODULE_MOUNTERS[moduleKey];
  if (!mounter || !stageEl) {
    return;
  }

  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  clearStateStore();
  activeModule = moduleKey;

  if (navEl) {
    const buttons = navEl.querySelectorAll('button[data-module]');
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.module === moduleKey));
    }
  }

  const hostEl = document.createElement('section');
  hostEl.className = 'module-host';
  stageEl.replaceChildren(hostEl);

  const maybeCleanup = mounter(hostEl);
  if (typeof maybeCleanup === 'function') {
    activeCleanup = maybeCleanup;
  }
}

if (navEl) {
  navEl.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-module]');
    if (!button) {
      return;
    }
    const targetModule = button.dataset.module;
    if (targetModule && targetModule !== activeModule) {
      activateModule(targetModule);
    }
  });

  navEl.addEventListener('keydown', (event) => {
    const buttons = Array.from(navEl.querySelectorAll('button[data-module]'));
    const currentIndex = buttons.indexOf(document.activeElement);
    if (currentIndex === -1) {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      buttons[(currentIndex + 1) % buttons.length].focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      buttons[(currentIndex - 1 + buttons.length) % buttons.length].focus();
    }
  });
}

activateModule('hw3');
