# 08 — Performance: knobs, and how to check it on a real device

## What was done (short)

- The 3D scene and hero ball load only after the page is idle; a static CSS poster in the same look is there from first paint and the canvas cross-fades over it.
- The room mounts in three stages (controls, scoreboard and stakes first; then pitch, pulse and timeline; then radar), one stage per frame, so no single task is long.
- The replay clock starts at idle (the play button already shows its final state meanwhile).
- 3D runs at a capped 30 fps (24 for the hero) and pauses when hidden, offscreen or covered; DPR is capped at 1.5.
- Entrance animations, the pulse ring and the glow are CSS. Framer Motion `layout` is not used on per-tick elements.
- Fonts are declared in our own CSS and preloaded; no render-blocking font stylesheet.

## Tuning knobs (`src/lib/uiConfig.ts`, not engine constants)

| Constant | Value | Meaning |
|---|---|---|
| `HERO_3D_START_DELAY_MS` | 2000 | Wait after load and idle before the decorative hero ball starts. Raise it to keep the first seconds lighter; lower it if the header feels empty. |
| `PITCH_3D_IDLE_TIMEOUT_MS` | 1500 | Longest wait for the browser to be idle before the pitch scene mounts. |
| `BLOOM_DELAY_MS` | 700 | Bloom switches on this long after the first 3D frame. |
| `TOUR_START_DELAY_MS` | 1200 | First-visit tour start. |
| `PREFETCH_PANELS_DELAY_MS` | 1000 | Lock screen, reel, tour and shortcuts chunks are fetched this long after idle. |
| `PREFETCH_REEL_DELAY_MS` | 3500 | The reel's GSAP chunk is fetched this long after idle. |

## Checklist: run this yourself after deploying

Software rendering in my test browser can't show real-GPU behaviour, so these numbers have to come from you.

**Lighthouse (desktop, real GPU)**
1. Open the deployed site in a **new incognito window** with **extensions off** (Chrome incognito disables them unless allowed).
2. DevTools, **Lighthouse**, **Desktop**, **Performance** only, **Clear storage** ticked. Run it **3 times** and use the median.
3. Note: **Performance score, FCP, LCP, TBT, CLS, Speed Index**.
4. Good targets on this app: Performance 85+, TBT under 200 ms (the earlier run was 800 ms), LCP under 1.5 s, CLS under 0.1.
5. **LCP element:** Lighthouse should report a **text block**, most likely `<p class="font-display text-xl …">` (the stakes line) or the header paragraph. It must **not** be the canvas, and it should not be an image. If the LCP time is much later than the first text appears, the stakes line is being replaced by a longer sentence as the replay ticks; that's expected and still text.
6. Under Diagnostics: **long tasks** should be few or none; **render-blocking requests** should list only the app's own CSS file (no fonts); **forced reflow** should be empty or tiny.
7. If TBT is still high, in the DevTools **Performance** panel record 5 s from reload and look for red-cornered tasks. Raise `HERO_3D_START_DELAY_MS` first and re-test.

**Network tab**
- Chunk order: main JS first; the large three.js chunk and the pitch chunk only **after** load.
- Fonts: three `cdn.fontshare.com` woff2 files and one `fonts.gstatic.com` file, all `200`.

**On your phone** (mid-range Android if you have one; test in Chrome, then Safari on iPhone)
1. Open the link on mobile data. You should see the dark pitch **poster** immediately, then the 3D pitch fades in. No blank white or black panel.
2. Tap **I'm busy** straight after load: the lock screen should appear at once, with no freeze.
3. Let the replay run for 2 minutes: scrolling stays smooth, the phone doesn't get hot, the radar cards and the pulse ring don't stutter.
4. Press play/pause and **16×**: the room stays responsive.
5. Turn the phone's **Reduce motion** setting on and reload: no sliding or shaking, only fades.
6. Lock the screen and unlock: the 3D should resume without a blank canvas.
7. Check the body text is General Sans (rounder, slightly narrower than the system font) and that scores don't jump width.
