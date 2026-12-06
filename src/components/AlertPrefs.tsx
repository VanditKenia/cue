import { useMatch } from '../store/useMatch';
import { useUi } from '../lib/useUi';
import { canNotify } from '../lib/attention';

function Switch({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      role="switch" aria-checked={on} aria-label={label} onClick={onClick}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-bg-1 px-3 text-sm text-text-1"
    >
      <span className={`flex h-4 w-7 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none ${on ? 'bg-flood' : 'bg-bg-2'}`}>
        <span className={`block h-3 w-3 rounded-full bg-bg-0 transition-transform motion-reduce:transition-none ${on ? 'translate-x-3' : 'bg-text-2'}`} />
      </span>
      {label}
    </button>
  );
}

/** Small alert preferences: haptics (where supported) and an opt-in browser notification for hidden tabs. */
export function AlertPrefs() {
  const haptics = useMatch((s) => s.haptics);
  const notify = useMatch((s) => s.notify);
  const setHaptics = useMatch((s) => s.setHaptics);
  const setNotify = useMatch((s) => s.setNotify);
  const showToast = useUi((s) => s.showToast);

  async function toggleNotify() {
    if (notify) return setNotify(false);
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm === 'granted') setNotify(true);
    else showToast('Notifications are blocked in your browser settings');
  }

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Alert preferences">
      {'vibrate' in navigator && navigator.maxTouchPoints > 0 && <Switch label="Haptics" on={haptics} onClick={() => setHaptics(!haptics)} />}
      {canNotify() && <Switch label="Notify when tab is hidden" on={notify} onClick={() => void toggleNotify()} />}
    </div>
  );
}
