// Illustrative shot zones. Cricsheet has no shot coordinates, so directions are seeded from
// (ball index, runs): stable across replays, never presented as real data.
import type { Ball } from '../engine/types';

export type ShotKind = 'four' | 'six' | 'single' | 'dot' | 'wicket';
export type Shot = { index: number; kind: ShotKind; end: [number, number]; apex: number };
export type Pt = [number, number, number];

export const FIELD = { rx: 34, rz: 30, rope: 0.93 }; // yards-ish; the rope sits at `rope` of the ellipse
export const STRIKER: [number, number] = [0, 9.3];
export const STUMPS_Z = 11;
export const KIND_VAR: Record<ShotKind, string> = {
  four: '--four', six: '--six', wicket: '--wicket', single: '--text-1', dot: '--text-2',
};

export function kindOf(b: Ball): ShotKind {
  if (b.wicket) return 'wicket';
  if (b.runsBat === 6) return 'six';
  if (b.runsBat === 4) return 'four';
  return b.runsBat >= 1 ? 'single' : 'dot';
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Distance from the striker along (dx, dz) to the rope ellipse. */
export function ropeDistance(dx: number, dz: number): number {
  const rx = FIELD.rx * FIELD.rope, rz = FIELD.rz * FIELD.rope;
  const [x0, z0] = STRIKER;
  const a = (dx / rx) ** 2 + (dz / rz) ** 2;
  const b = 2 * ((x0 * dx) / rx ** 2 + (z0 * dz) / rz ** 2);
  const c = (x0 / rx) ** 2 + (z0 / rz) ** 2 - 1;
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}

export function shotFor(b: Ball, index: number): Shot {
  const kind = kindOf(b);
  const r = rng(index * 7919 + b.runsBat * 104729 + b.extras * 13 + 1);
  const ang = (r() * 2 - 1) * 2.4; // 0 = straight back past the bowler; ±2.4 keeps shots in front of or square to the bat
  const dx = Math.sin(ang), dz = -Math.cos(ang);
  const rope = ropeDistance(dx, dz);
  let t = 0, apex = 0;
  if (kind === 'four') { t = rope; apex = 0.4; }
  else if (kind === 'six') { t = rope + 4 + r() * 4; apex = 8 + r() * 4; }
  else if (kind === 'single') { t = rope * (0.3 + 0.12 * Math.min(b.runsBat, 3) + 0.15 * r()); apex = 1.2 + r(); }
  else if (kind === 'dot') { t = 2.5 + r() * 3; apex = 0.5; }
  return { index, kind, end: [STRIKER[0] + dx * t, STRIKER[1] + dz * t], apex };
}

/** Control points for the trajectory (empty for a wicket: that one is a particle burst). */
export function arcPoints(s: Shot, n = 9): Pt[] {
  if (s.kind === 'wicket') return [];
  return Array.from({ length: n }, (_, k) => {
    const u = k / (n - 1);
    return [
      STRIKER[0] + (s.end[0] - STRIKER[0]) * u,
      0.2 + s.apex * 4 * u * (1 - u),
      STRIKER[1] + (s.end[1] - STRIKER[1]) * u,
    ] as Pt;
  });
}
