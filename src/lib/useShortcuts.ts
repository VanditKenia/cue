import { useEffect } from 'react';
import { useMatch } from '../store/useMatch';
import { useHint } from './hint';
import { useUi } from './useUi';

const TYPING = 'input, textarea, select, [contenteditable="true"]';
const ACTIVATES_ON_SPACE = 'button, a, [role="radio"], [role="switch"], summary';

/** Desktop shortcuts: B = busy/back, Space = play/pause, ? = shortcuts sheet, Esc = close. Ignored while typing. */
export function useShortcuts(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest(TYPING)) return;
      const ui = useUi.getState();
      if (e.key === 'Escape') { if (ui.shortcuts) ui.setShortcuts(false); return; }
      if (e.key === '?') { e.preventDefault(); ui.setShortcuts(!ui.shortcuts); return; }
      if (ui.shortcuts) return;
      const m = useMatch.getState();
      if (m.status !== 'ready' || m.reel) return;
      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        if (m.pocket) m.goBack(); else { useHint.getState().done(); m.goBusy(); }
      } else if (e.key === ' ' && !t?.closest(ACTIVATES_ON_SPACE) && !m.pocket) {
        e.preventDefault(); // stops the page scrolling
        m.toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
