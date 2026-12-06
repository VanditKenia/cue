// Background-tab alerts: flash the tab title, and (only if the fan opted in) show a browser notification.
let base: string | undefined;
let timer: ReturnType<typeof setInterval> | undefined;

export function restoreTitle(): void {
  if (timer) clearInterval(timer);
  timer = undefined;
  if (base !== undefined) document.title = base;
  base = undefined;
}

/** Alternates the tab title between the alert and the normal title while the tab is hidden. */
export function flashTitle(text: string): void {
  if (!document.hidden) return;
  if (base === undefined) base = document.title;
  if (timer) clearInterval(timer);
  let on = true;
  document.title = text;
  timer = setInterval(() => { on = !on; document.title = on ? text : (base ?? text); }, 1000);
}

export const canNotify = () => typeof window !== 'undefined' && 'Notification' in window;

export function browserNotify(title: string, body: string): void {
  try {
    if (!canNotify() || Notification.permission !== 'granted' || !document.hidden) return;
    const n = new Notification(title, { body, icon: '/favicon.svg', tag: 'cue-alert' });
    n.onclick = () => { window.focus(); n.close(); };
  } catch { /* some browsers only allow notifications from a service worker */ }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (!document.hidden) restoreTitle(); });
  window.addEventListener('focus', restoreTitle);
}
