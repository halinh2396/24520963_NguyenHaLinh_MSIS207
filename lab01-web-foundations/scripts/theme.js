'use strict';

const THEME_KEY = 'theme';
const DARK_CLASS = 'dark-theme';
const LIGHT_CLASS = 'light-theme';

function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark' || savedTheme === 'light') {
    return savedTheme;
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

function applyTheme(theme, themeBtn) {
  const isDark = theme === 'dark';

  document.body.classList.toggle(DARK_CLASS, isDark);
  document.body.classList.toggle(LIGHT_CLASS, !isDark);

  if (themeBtn) {
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.textContent = isDark ? 'Dark Mode' : 'Light Mode';
  }
}

function initTheme() {
  const themeBtn = document.getElementById('theme-btn');
  let currentTheme = getInitialTheme();

  applyTheme(currentTheme, themeBtn);

  if (!themeBtn) {
    return;
  }

  themeBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, currentTheme);
    applyTheme(currentTheme, themeBtn);
  });
}

initTheme();
