import type { Sensitivity } from '../engine/cueScore';
import type { Level } from '../ai/templates';

const KEY = 'cue.settings.v1';

export type Saved = Partial<{ sensitivity: Sensitivity; level: Level; haptics: boolean; notify: boolean; busy: boolean }>;

const SENS: Sensitivity[] = ['big', 'balanced', 'everything'];
const LEVELS: Level[] = ['casual', 'regular', 'nerd'];

/** Reads saved settings. Anything missing, malformed or blocked (private mode) is ignored. */
export function loadSettings(): Saved {
  try {
    const j = JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>;
    const out: Saved = {};
    if (SENS.includes(j.sensitivity as Sensitivity)) out.sensitivity = j.sensitivity as Sensitivity;
    if (LEVELS.includes(j.level as Level)) out.level = j.level as Level;
    for (const k of ['haptics', 'notify', 'busy'] as const) if (typeof j[k] === 'boolean') out[k] = j[k] as boolean;
    return out;
  } catch {
    return {};
  }
}

export function saveSettings(s: Saved): void {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked: settings last for this session only */ }
}
