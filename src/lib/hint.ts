import { create } from 'zustand';

const KEY = 'cue.hint.v1';

function initiallyActive(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get('nohint') === '1') return false;
    return window.localStorage.getItem(KEY) !== '1';
  } catch {
    return true; // storage blocked (private mode): show the hint, remember it for this session only
  }
}

/** First-visit hint state. `done()` is called on dismiss, on finishing the tour, or on the first "I'm busy". */
export const useHint = create<{ active: boolean; done: () => void }>((set) => ({
  active: initiallyActive(),
  done() {
    try { window.localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    set({ active: false });
  },
}));
