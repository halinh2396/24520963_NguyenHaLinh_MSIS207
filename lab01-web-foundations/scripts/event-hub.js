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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeInput(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

function submitRegistrationRequest(payload) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (!EMAIL_PATTERN.test(payload.email)) {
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
  let formState = FORM_STATES.IDLE;

  function renderFeedbackMessage(nodes) {
    feedbackEl.replaceChildren(...nodes);
  }

  function setFormState(state, feedbackNodes) {
    formState = state;
    form.dataset.state = state;

    if (submitBtn) {
      submitBtn.disabled = state === FORM_STATES.SUBMITTING;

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

    if (Array.isArray(feedbackNodes)) {
      renderFeedbackMessage(feedbackNodes);
    }
  }

  setFormState(FORM_STATES.IDLE, [
    document.createTextNode('Complete the form above to reserve your seat.'),
  ]);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (formState === FORM_STATES.SUBMITTING) {
      return;
    }

    const fullName = sanitizeInput(nameInput.value);
    const email = sanitizeInput(emailInput.value);
    const trackValue = sanitizeInput(trackSelect.value);
    const trackOption = trackSelect.options[trackSelect.selectedIndex];
    const trackLabel = sanitizeInput(trackOption ? trackOption.textContent : '');

    if (fullName.length < 3 || fullName.length > 100) {
      setFormState(FORM_STATES.ERROR, [
        document.createTextNode('Please enter your full name (3 to 100 characters).'),
      ]);
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      setFormState(FORM_STATES.ERROR, [
        document.createTextNode('Please enter a valid student email address.'),
      ]);
      return;
    }

    if (!trackValue) {
      setFormState(FORM_STATES.ERROR, [
        document.createTextNode('Please select a session track.'),
      ]);
      return;
    }

    setFormState(FORM_STATES.SUBMITTING, [
      document.createTextNode('Submitting your registration, please wait...'),
    ]);

    try {
      const result = await submitRegistrationRequest({ fullName, email, trackLabel });
      form.reset();

      const nameStrong = document.createElement('strong');
      nameStrong.textContent = result.fullName;

      const trackStrong = document.createElement('strong');
      trackStrong.textContent = result.trackLabel;

      const emailSpan = document.createElement('span');
      emailSpan.textContent = result.email;

      setFormState(FORM_STATES.SUCCESS, [
        document.createTextNode('Registration confirmed for '),
        nameStrong,
        document.createTextNode(' ('),
        emailSpan,
        document.createTextNode(') in '),
        trackStrong,
        document.createTextNode('.'),
      ]);
    } catch (error) {
      setFormState(FORM_STATES.ERROR, [
        document.createTextNode(error.message),
      ]);
    }
  });
}

initCountdown();
initRegistrationForm();
