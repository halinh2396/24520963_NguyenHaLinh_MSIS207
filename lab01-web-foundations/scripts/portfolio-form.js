'use strict';

function initPortfolioForm() {
  const contactSection = document.getElementById('contact');
  if (!contactSection) {
    return;
  }

  const form = contactSection.querySelector('form');
  const dialog = document.getElementById('contact-dialog');
  const dialogMessage = document.getElementById('dialog-message');
  const closeBtn = document.getElementById('dialog-close-btn');

  if (!form || !dialog || !dialogMessage || !closeBtn) {
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');

  let lastTrigger = submitBtn;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (name.length < 3 || message.length < 3 || !email) {
      form.reportValidity();
      return;
    }

    lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : submitBtn;

    dialogMessage.textContent =
      `Thank you, ${name}. Your message has been received, and we will reply to ${email} soon.`;

    form.reset();

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      closeBtn.focus();
    } else {
      dialog.setAttribute('open', '');
      closeBtn.focus();
    }
  });

  function restoreFocus() {
    if (submitBtn) {
      submitBtn.focus();
    } else if (lastTrigger) {
      lastTrigger.focus();
    }
  }

  closeBtn.addEventListener('click', () => {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      restoreFocus();
    }
  });

  dialog.addEventListener('close', restoreFocus);
}

initPortfolioForm();
