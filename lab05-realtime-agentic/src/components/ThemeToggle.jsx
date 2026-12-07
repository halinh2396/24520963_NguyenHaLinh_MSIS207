import { memo, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppTheme } from '../context/AppProvider';

/**
 * Isolated ThemeToggle component (Exercise 0.1).
 * Consumes ONLY AppThemeContext and AppDispatchContext so pagination,
 * chat messages, and telemetry updates NEVER trigger a re-render here.
 */
export const ThemeToggle = memo(function ThemeToggle() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const renderCountRef = useRef(0);
  renderCountRef.current += 1;

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      aria-pressed={theme === 'light'}
      title="Split Context Proof: ThemeToggle never re-renders on page shift"
    >
      {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
      <span className="render-pill" aria-label={`ThemeToggle render count ${renderCountRef.current}`}>
        renders: {renderCountRef.current}
      </span>
    </button>
  );
});
