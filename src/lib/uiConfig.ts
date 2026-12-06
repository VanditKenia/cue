// UI scheduling knobs, in milliseconds. These are presentation settings, NOT engine constants:
// safe to tune. Raise a delay to keep the first seconds lighter (lower Total Blocking Time);
// lower it if the page feels empty for too long.

/**
 * How long after the page has loaded and gone idle the decorative 3D hero ball starts (it always starts after the
 * pitch scene). The pitch scene itself starts as soon as the browser is idle, with no extra delay.
 * Suggested: 2000. The hero is decoration, so it can wait; the poster below it keeps the header looking finished.
 */
export const HERO_3D_START_DELAY_MS = 2000;

/** Longest we wait for the browser to be idle before mounting the pitch 3D scene. */
export const PITCH_3D_IDLE_TIMEOUT_MS = 1500;

/** Bloom (post-processing) is switched on this long after the first 3D frame, so shader work is split across tasks. */
export const BLOOM_DELAY_MS = 700;

/** The first-visit tour starts this long after load and idle. */
export const TOUR_START_DELAY_MS = 1200;

/** Small lazy panels (lock screen, catch-up reel, tour, shortcuts) are fetched this long after load and idle. */
export const PREFETCH_PANELS_DELAY_MS = 1000;

/** The reel's GSAP camera library is fetched this long after load and idle (it is only used in the catch-up reel). */
export const PREFETCH_REEL_DELAY_MS = 3500;
