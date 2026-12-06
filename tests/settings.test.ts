import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadSettings, saveSettings } from '../src/lib/settings';

const store: Record<string, string> = {};
const okStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } };

afterEach(() => { vi.unstubAllGlobals(); for (const k of Object.keys(store)) delete store[k]; });

describe('settings persistence', () => {
  it('round-trips valid settings', () => {
    vi.stubGlobal('window', { localStorage: okStorage });
    saveSettings({ sensitivity: 'big', level: 'nerd', haptics: false, notify: true, busy: true });
    expect(loadSettings()).toEqual({ sensitivity: 'big', level: 'nerd', haptics: false, notify: true, busy: true });
  });

  it('ignores corrupt or out-of-range values', () => {
    vi.stubGlobal('window', { localStorage: okStorage });
    store['cue.settings.v1'] = JSON.stringify({ sensitivity: 'loud', level: 7, haptics: 'yes', busy: true });
    expect(loadSettings()).toEqual({ busy: true });
    store['cue.settings.v1'] = '{not json';
    expect(loadSettings()).toEqual({});
  });

  it('never throws when storage is blocked', () => {
    const blocked = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } };
    vi.stubGlobal('window', { localStorage: blocked });
    expect(loadSettings()).toEqual({});
    expect(() => saveSettings({ haptics: true })).not.toThrow();
  });
});
