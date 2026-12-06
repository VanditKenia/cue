import { useMatch } from '../store/useMatch';

/** Screen-reader announcements for Radar alerts: polite normally, assertive for the final over. */
export function LiveAnnouncer() {
  const a = useMatch((s) => s.announcement);
  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true" role="status">{a && !a.assertive ? a.text : ''}</div>
      <div className="sr-only" aria-live="assertive" aria-atomic="true" role="alert">{a?.assertive ? a.text : ''}</div>
    </>
  );
}
