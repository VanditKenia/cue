import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// usage: npx tsx scripts/build-wp-table.ts [raw-dir] [out]
const dir = process.argv[2] ?? 'data/raw';
const out = process.argv[3] ?? 'src/engine/wp-table.json';
const EXCLUDE = new Set(['1181768.json']); // the demo match: keep it out of training so the demo isn't in-sample

const MIN_N = 20;
const END_BALLS = 12; // exact 1-ball / 1-run grid for the last two overs
const END_RUNS = 60;
const CHASE = { step: 5, n: 51 }; // runs needed grid: 0..250 step 5
const FIRST = { step: 10, n: 27 }; // score grid: 0..260 step 10

type Sample = { w: number; b: number; r: number; win: number }; // win: 1, 0, or 0.5 for a tied match
type Cell = { n: number; wins: number };

/* eslint-disable @typescript-eslint/no-explicit-any -- raw third-party JSON */
const chase: Sample[] = [];
const first: Sample[] = [];
const end: Sample[] = [];
let used = 0;
const skipped: Record<string, number> = {};
const skip = (why: string) => { skipped[why] = (skipped[why] ?? 0) + 1; };

for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !EXCLUDE.has(x))) {
  const j: any = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const o = j.info.outcome ?? {};
  // A super-over match is a tie after 40 overs: kept, counted as half a win for each side.
  const tie = o.result === 'tie' || j.innings.some((i: any) => i.super_over);
  if (!o.winner && !tie) { skip('no result'); continue; }
  if (o.method) { skip('DLS'); continue; }
  j.innings = j.innings.filter((i: any) => !i.super_over);
  if (j.innings.length !== 2) { skip('odd innings'); continue; }
  if (j.info.overs !== 20 || j.innings[1].target?.overs !== 20) { skip('shortened'); continue; }
  if (tie) skip('tie kept as 0.5');
  used++;
  const target: number = j.innings[1].target.runs;

  for (const [idx, inn] of j.innings.entries() as Iterable<[number, any]>) {
    const battingWon = tie ? 0.5 : o.winner === inn.team ? 1 : 0;
    let score = 0, wk = 0, legal = 0;
    const push = () => {
      const left = 120 - legal;
      if (left <= 0 || wk >= 10) return;
      if (idx === 0) first.push({ w: wk, b: Math.round(left / 6), r: Math.min(FIRST.n - 1, Math.round(score / FIRST.step)), win: battingWon });
      else if (target - score > 0) {
        const need = target - score;
        if (left <= END_BALLS && need <= END_RUNS) end.push({ w: wk, b: left, r: need, win: battingWon });
        chase.push({ w: wk, b: Math.round(left / 6), r: Math.min(CHASE.n - 1, Math.round((target - score) / CHASE.step)), win: battingWon });
      }
    };
    push(); // before the first ball
    for (const over of inn.overs) for (const d of over.deliveries) {
      score += d.runs.total;
      wk += d.wickets?.length ?? 0;
      if (!d.extras?.wides && !d.extras?.noballs) { legal++; push(); }
    }
  }
}

/** Pool neighbours until a cell has MIN_N samples, Laplace-smooth, return 0..1000 (-1 = no data). */
function build(samples: Sample[], NB: number, nr: number, decreasing: boolean, RADIUS: number): number[][][] {
  const grid: Cell[][][] = Array.from({ length: 10 }, () =>
    Array.from({ length: NB }, () => Array.from({ length: nr }, () => ({ n: 0, wins: 0 }))));
  for (const s of samples) { const c = grid[s.w][s.b][s.r]; c.n++; c.wins += s.win; }

  const pool = (w: number, b: number, r: number, wr: number, rad: number): Cell => {
    const t = { n: 0, wins: 0 };
    for (let ww = Math.max(0, w - wr); ww <= Math.min(9, w + wr); ww++)
      for (let bb = Math.max(0, b - rad); bb <= Math.min(NB - 1, b + rad); bb++)
        for (let rr = Math.max(0, r - rad); rr <= Math.min(nr - 1, r + rad); rr++) {
          const c = grid[ww][bb][rr]; t.n += c.n; t.wins += c.wins;
        }
    return t;
  };

  const val: number[][][] = [];
  const wt: number[][][] = [];
  for (let w = 0; w < 10; w++) {
    val.push([]); wt.push([]);
    for (let b = 0; b < NB; b++) {
      val[w].push([]); wt[w].push([]);
      for (let r = 0; r < nr; r++) {
        let c = grid[w][b][r];
        for (let wr = 0; wr <= 1 && c.n < MIN_N; wr++)
          for (let rad = 0; rad <= RADIUS && c.n < MIN_N; rad++) c = pool(w, b, r, wr, rad);
        val[w][b].push(c.n < 5 ? -1 : (c.wins + 1) / (c.n + 2)); // Laplace
        wt[w][b].push(c.n);
      }
    }
  }

  // Pool-adjacent-violators along the runs axis so noise can't make "more runs needed" look better.
  for (let w = 0; w < 10; w++) for (let b = 0; b < NB; b++) {
    const idx = val[w][b].map((v, i) => (v >= 0 ? i : -1)).filter((i) => i >= 0);
    const blocks: { v: number; n: number; len: number }[] = [];
    for (const i of idx) {
      blocks.push({ v: val[w][b][i], n: Math.max(1, wt[w][b][i]), len: 1 });
      while (blocks.length > 1) {
        const a = blocks[blocks.length - 2], z = blocks[blocks.length - 1];
        if (decreasing ? a.v >= z.v : a.v <= z.v) break;
        blocks.splice(-2, 2, { v: (a.v * a.n + z.v * z.n) / (a.n + z.n), n: a.n + z.n, len: a.len + z.len });
      }
    }
    let k = 0;
    for (const bl of blocks) for (let t = 0; t < bl.len; t++) val[w][b][idx[k++]] = bl.v;
  }
  return val.map((a) => a.map((row) => row.map((v) => (v < 0 ? -1 : Math.round(v * 1000)))));
}

const table = {
  note: 'Empirical IPL win probability for the batting side. cells[wickets][ballsLeft/bStep][runs/rStep] in per-mille, -1 = no data.',
  matches: used,
  chase: { bStep: 6, rStep: CHASE.step, samples: chase.length, cells: build(chase, 21, CHASE.n, true, 5) },
  first: { bStep: 6, rStep: FIRST.step, samples: first.length, cells: build(first, 21, FIRST.n, false, 5) },
  end: { bStep: 1, rStep: 1, samples: end.length, cells: build(end, END_BALLS + 1, END_RUNS + 1, true, 3) },
};
writeFileSync(out, JSON.stringify(table));
const kb = (readFileSync(out).length / 1024).toFixed(0);
console.log(`matches used ${used}, skipped`, skipped, `\nchase samples ${chase.length}, first-innings samples ${first.length}\nwrote ${out} (${kb} KB)`);
