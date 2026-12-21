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

const FORM_STATES = {
  IDLE: 'idle',
  SUBMITTING: 'submitting',
  SUCCESS: 'success',
  ERROR: 'error',
};

function submitRegistrationRequest(payload) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (!payload.email.includes('@')) {
        reject(new Error('Please enter a valid email address containing @.'));
        return;
      }
      resolve(payload);
    }, 600);
  });
}

function initRegistrationForm() {
  const form = document.getElementById('hub-form');
  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const trackSelect = document.getElementById('reg-track');
  const feedbackEl = document.getElementById('feedback-message') || document.getElementById('form-feedback');

  if (!form || !nameInput || !emailInput || !trackSelect || !feedbackEl) {
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');

  function setFormState(state, feedbackText) {
    form.dataset.state = state;

    if (submitBtn) {
      if (state === FORM_STATES.SUBMITTING) {
        submitBtn.textContent = 'Submitting...';
      } else if (state === FORM_STATES.SUCCESS) {
        submitBtn.textContent = 'Register Another';
      } else if (state === FORM_STATES.ERROR) {
        submitBtn.textContent = 'Try Again';
      } else {
        submitBtn.textContent = 'Register Now';
      }
    }

    if (typeof feedbackText === 'string') {
      feedbackEl.textContent = feedbackText;
    }
  }

  setFormState(FORM_STATES.IDLE, 'Complete the form above to reserve your seat.');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const fullName = nameInput.value.trim();
    const email = emailInput.value.trim();
    const trackOption = trackSelect.options[trackSelect.selectedIndex];
    const trackLabel = trackOption ? trackOption.textContent : '';

    if (fullName.length < 3 || !trackSelect.value) {
      setFormState(FORM_STATES.ERROR, 'Please enter your full name (at least 3 characters) and select a track.');
      return;
    }

    setFormState(FORM_STATES.SUBMITTING, 'Submitting your registration, please wait...');

    try {
      await submitRegistrationRequest({ fullName, email, trackLabel });
      form.reset();
      setFormState(
        FORM_STATES.SUCCESS,
        `Registration confirmed for ${fullName} in ${trackLabel}.`
      );
    } catch (error) {
      setFormState(FORM_STATES.ERROR, error.message);
    }
  });
}

initCountdown();
initRegistrationForm();
