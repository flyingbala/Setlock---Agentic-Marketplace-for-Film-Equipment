import { useEffect, useState } from 'react';
import { loadState, reducer, saveState, type AppState, type StoreAction } from './store';

function browserStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function useSetlock(): { state: AppState; dispatch: (action: StoreAction) => void } {
  const [state, setState] = useState<AppState>(() => loadState(browserStorage()));

  useEffect(() => {
    saveState(browserStorage(), state);
  }, [state]);

  return {
    state,
    dispatch: (action) => setState((current) => reducer(current, action))
  };
}
