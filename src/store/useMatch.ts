import { create } from 'zustand';
import type { MatchData, MatchState } from '../engine/types';
import { deriveAll } from '../engine/state';
import { computeAlerts, type Alert, type Sensitivity } from '../engine/cueScore';
import { selectCatchup, type Catchup } from '../engine/catchup';
import { Replay, type Speed } from '../engine/replay';
import { alertReason, alertTitle, etaShort, type Level } from '../ai/templates';
import { browserNotify, flashTitle } from '../lib/attention';
import { loadSettings, saveSettings } from '../lib/settings';
import { whenIdle } from '../lib/idle';

export type Reel = Catchup & { from: number; to: number };

type Store = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  data?: MatchData;
  states: MatchState[];
  alerts: Alert[];
  index: number; // last ball played, -1 = none
  playing: boolean;
  starting: boolean; // replay is about to start (waits for browser idle); the UI already shows it as playing
  speed: Speed;
  level: Level;
  sensitivity: Sensitivity;
  pocket: { from: number } | null;
  reel: Reel | null;
  haptics: boolean;
  notify: boolean;
  announcement: { key: number; text: string; assertive: boolean } | null;
  load: () => Promise<void>;
  toggle: () => void;
  setSpeed: (s: Speed) => void;
  seek: (i: number) => void;
  setLevel: (l: Level) => void;
  setSensitivity: (s: Sensitivity) => void;
  setHaptics: (on: boolean) => void;
  setNotify: (on: boolean) => void;
  goBusy: () => void;
  goBack: () => void;
  closeReel: () => void;
};

const saved = loadSettings();
let replay: Replay | undefined;
let resumeAfterReel = false;

export const useMatch = create<Store>((set, get) => ({
  status: 'idle', states: [], alerts: [], index: -1, playing: false, starting: false, speed: 4,
  level: saved.level ?? 'regular', sensitivity: saved.sensitivity ?? 'balanced', pocket: null, reel: null,
  haptics: saved.haptics ?? true, notify: saved.notify ?? false, announcement: null,

  async load() {
    if (get().status === 'loading' || get().status === 'ready') return;
    set({ status: 'loading' });
    try {
      const data: MatchData = await (await fetch('/matches/ipl2019-final.json')).json();
      const states = deriveAll(data.balls);
      const alerts = computeAlerts(data.balls, states, { sensitivity: get().sensitivity });
      replay = new Replay(
        data.balls.length,
        (i) => {
          const tick = i === get().index + 1;
          set({ index: i, playing: !!replay?.playing });
          const a = tick ? get().alerts.find((x) => x.atIndex === i) : undefined;
          if (a) onAlert(a);
        },
        () => set({ playing: false }),
      );
      set({ status: 'ready', data, states, alerts, starting: true });
      // Default demo moment: innings 2, 15.0 overs, 4x.
      const firstOf15 = data.balls.findIndex((b) => b.inning === 2 && b.over === 15);
      replay.seek(firstOf15 - 1);
      get().setSpeed(4);
      // The replay ticks (and re-renders the room every few hundred ms) only once the page is idle,
      // so first paint and hydration are never competing with it.
      whenIdle(() => { replay?.play(); set({ playing: !!replay?.playing, starting: false }); }, { timeout: 1500 });
      if (saved.busy) set({ pocket: { from: get().index } }); // reloaded while busy: back to the lock screen
    } catch {
      set({ status: 'error' });
    }
  },

  toggle() {
    if (!replay || get().starting) return;
    if (replay.playing) replay.pause(); else replay.play();
    set({ playing: replay.playing });
  },
  setSpeed(s) { replay?.setSpeed(s); set({ speed: s }); },
  seek(i) { replay?.seek(i); },
  setLevel(level) { set({ level }); },
  setHaptics(haptics) { set({ haptics }); },
  setNotify(notify) { set({ notify }); },
  setSensitivity(sensitivity) {
    const { data, states } = get();
    if (data) set({ sensitivity, alerts: computeAlerts(data.balls, states, { sensitivity }) });
  },

  goBusy() { set({ pocket: { from: get().index } }); },
  goBack() {
    const { pocket, data, states, index } = get();
    if (!pocket || !data) return;
    resumeAfterReel = !!replay?.playing;
    replay?.pause();
    set({ pocket: null, playing: false, reel: { ...selectCatchup(data.balls, states, pocket.from, index), from: pocket.from, to: index } });
  },
  closeReel() {
    set({ reel: null });
    if (resumeAfterReel) { replay?.play(); set({ playing: true }); }
  },
}));

/** A Radar alert just fired during live replay: announce it, buzz, and get attention if the tab is hidden. */
function onAlert(a: Alert) {
  const st = useMatch.getState();
  const title = alertTitle(a);
  useMatch.setState({
    announcement: { key: a.atIndex, text: `Look up in ${etaShort(a.etaSec)}. ${title}. ${alertReason(a)}`, assertive: a.type === 'FINAL_OVER' },
  });
  // Haptic only once the fan has interacted (pocket mode), or browsers block it.
  if (st.haptics && st.pocket) navigator.vibrate?.([30, 40, 30]);
  if (typeof document !== 'undefined' && document.hidden) {
    flashTitle(`● Look up – ${title}`);
    if (st.notify) browserNotify(`Look up: ${title}`, alertReason(a));
  }
}

// Persist settings (skips the write when nothing relevant changed, so ticks stay cheap).
let lastSaved = '';
useMatch.subscribe((s) => {
  const next = { sensitivity: s.sensitivity, level: s.level, haptics: s.haptics, notify: s.notify, busy: !!s.pocket };
  const str = JSON.stringify(next);
  if (str === lastSaved) return;
  lastSaved = str;
  saveSettings(next);
});
