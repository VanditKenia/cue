export const SPEEDS = [1, 4, 16] as const;
export type Speed = (typeof SPEEDS)[number];
export const BASE_MS_PER_BALL = 1500; // at 1×

/** Ball-by-ball clock. index = last ball played (-1 = nothing yet). */
export class Replay {
  index = -1;
  speed: Speed = 1;
  playing = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private total: number,
    private onBall: (index: number) => void,
    private onEnd: () => void = () => {},
  ) {}

  play() {
    if (this.playing) return;
    if (this.index >= this.total - 1) this.index = -1; // restart from the top
    this.playing = true;
    this.schedule();
  }

  pause() {
    this.playing = false;
    clearTimeout(this.timer);
  }

  setSpeed(s: Speed) {
    this.speed = s;
    if (this.playing) { clearTimeout(this.timer); this.schedule(); }
  }

  seek(i: number) {
    this.index = Math.min(Math.max(i, -1), this.total - 1);
    this.onBall(this.index);
  }

  private schedule() {
    this.timer = setTimeout(() => {
      this.index++;
      this.onBall(this.index);
      if (this.index >= this.total - 1) { this.pause(); this.onEnd(); } else this.schedule();
    }, BASE_MS_PER_BALL / this.speed);
  }
}
