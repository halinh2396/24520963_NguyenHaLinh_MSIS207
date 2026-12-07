import { createContext, useContext, useEffect, useReducer } from 'react';
import { appReducer, initialState } from './appReducer';

export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);
export const AppThemeContext = createContext('dark');

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Sync DOM dataset.theme without causing context provider re-mounts
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppThemeContext.Provider value={state.theme}>
        <AppDispatchContext.Provider value={dispatch}>
          {children}
        </AppDispatchContext.Provider>
      </AppThemeContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (ctx === null) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return ctx;
}

export function useAppDispatch() {
  const ctx = useContext(AppDispatchContext);
  if (ctx === null) {
    throw new Error('useAppDispatch must be used inside AppProvider');
  }
  return ctx;
}

export function useAppTheme() {
  return useContext(AppThemeContext);
}
