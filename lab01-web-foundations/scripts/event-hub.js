'use strict';

function padTwo(value) {
  return String(value).padStart(2, '0');
}

function initCountdown() {
  const section = document.getElementById('countdown-section');
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');
  const statusEl = document.getElementById('cd-status');

  if (!section || !daysEl || !hoursEl || !minsEl || !secsEl || !statusEl) {
    return;
  }

  const targetMs = Date.parse(section.dataset.targetUtc || '');
  if (Number.isNaN(targetMs)) {
    statusEl.textContent = 'Invalid event target date.';
    return;
  }

  let timerId = null;

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function updateCountdown() {
    const remainingMs = Math.max(0, targetMs - Date.now());
    const totalSeconds = Math.floor(remainingMs / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = padTwo(days);
    hoursEl.textContent = padTwo(hours);
    minsEl.textContent = padTwo(minutes);
    secsEl.textContent = padTwo(seconds);

    if (remainingMs <= 0) {
      statusEl.textContent = 'The event has started!';
      stopTimer();
      return;
    }

    statusEl.textContent = 'Countdown active (UTC-synchronized).';
  }

  updateCountdown();

  if (targetMs > Date.now()) {
    timerId = window.setInterval(updateCountdown, 1000);
  }

  window.addEventListener('pagehide', stopTimer);
}

initCountdown();
