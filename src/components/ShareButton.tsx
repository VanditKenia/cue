import { useUi } from '../lib/useUi';

const TITLE = 'CUE: know exactly when to look up';
const TEXT = "Most fans can't watch every ball. CUE taps you before the moment, not after.";

async function copy(url: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(url); return true; } catch { return false; }
}

/** Web Share API where available (the link preview comes from the page's Open Graph tags); otherwise copy the link. */
export function ShareButton() {
  const toast = useUi((s) => s.showToast);

  async function share() {
    const url = `${window.location.origin}/`;
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: TITLE, text: TEXT, url }); return; }
      catch (e) { if ((e as DOMException).name === 'AbortError') return; } // cancelled by the fan: do nothing; other errors fall back to copy
    }
    toast((await copy(url)) ? 'Link copied' : 'Could not copy. Copy the address from your browser.');
  }

  return (
    <button
      onClick={() => void share()}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-bg-1/80 px-4 text-sm text-text-0 backdrop-blur"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" /><path d="M16 6l-4-4-4 4" /><path d="M12 2v14" />
      </svg>
      Share
    </button>
  );
}
