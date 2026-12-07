import { useEffect, useReducer } from 'react';
import { appReducer, initialState } from './appReducer';
import {
  AppDispatchContext,
  AppStateContext,
  AppThemeContext,
} from './appContexts';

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
