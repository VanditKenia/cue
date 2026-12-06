import { create } from 'zustand';
import type { MatchData, MatchState } from '../engine/types';
import { deriveAll } from '../engine/state';
import { computeAlerts, type Alert, type Sensitivity } from '../engine/cueScore';
import { selectCatchup, type Catchup } from '../engine/catchup';
import { Replay, type Speed } from '../engine/replay';
import type { Level } from '../ai/templates';

export type Reel = Catchup & { from: number; to: number };

type Store = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  data?: MatchData;
  states: MatchState[];
  alerts: Alert[];
  index: number; // last ball played, -1 = none
  playing: boolean;
  speed: Speed;
  level: Level;
  sensitivity: Sensitivity;
  pocket: { from: number } | null;
  reel: Reel | null;
  load: () => Promise<void>;
  toggle: () => void;
  setSpeed: (s: Speed) => void;
  seek: (i: number) => void;
  setLevel: (l: Level) => void;
  setSensitivity: (s: Sensitivity) => void;
  goBusy: () => void;
  goBack: () => void;
  closeReel: () => void;
};

let replay: Replay | undefined;
let resumeAfterReel = false;

export const useMatch = create<Store>((set, get) => ({
  status: 'idle', states: [], alerts: [], index: -1, playing: false, speed: 4,
  level: 'regular', sensitivity: 'balanced', pocket: null, reel: null,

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
          // Haptic only once the fan has interacted (pocket mode), or browsers block it.
          if (tick && get().pocket && get().alerts.some((a) => a.atIndex === i)) navigator.vibrate?.([30, 40, 30]);
        },
        () => set({ playing: false }),
      );
      set({ status: 'ready', data, states, alerts });
      // Default demo moment: innings 2, 15.0 overs, 4x.
      const firstOf15 = data.balls.findIndex((b) => b.inning === 2 && b.over === 15);
      replay.seek(firstOf15 - 1);
      get().setSpeed(4);
      replay.play();
      set({ playing: true });
    } catch {
      set({ status: 'error' });
    }
  },

  toggle() {
    if (!replay) return;
    if (replay.playing) replay.pause(); else replay.play();
    set({ playing: replay.playing });
  },
  setSpeed(s) { replay?.setSpeed(s); set({ speed: s }); },
  seek(i) { replay?.seek(i); },
  setLevel(level) { set({ level }); },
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
