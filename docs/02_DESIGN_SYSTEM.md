# 02 — Design System: "Floodlight"

## 1. Direction
**A night match under floodlights, seen through a radar.** Deep black-blue sky, cold white floodlight glow, and one electric accent that means "look up now". The feel is premium sports broadcast meets instrument panel: calm most of the time, then **alive** when a moment is coming.

Principle: **Calm by default, loud only when it matters.** The UI gets brighter, glowier and faster as tension rises. The design *is* the product idea.

Avoid: generic purple gradients, emoji-heavy cards, glassmorphism on everything, and any Dream11 or IPL logos or team logos (use team colour codes and short names only).

## 2. Color tokens
```css
:root {
  --bg-0: #05070B;        /* night sky */
  --bg-1: #0B0F17;        /* panels */
  --bg-2: #121826;        /* raised */
  --line: rgba(255,255,255,0.08);
  --text-0: #F2F5FA;      /* primary */
  --text-1: #A7B0C0;      /* secondary */
  --text-2: #5D6678;      /* muted */

  --cue: #C6FF3D;         /* radar lime = "look up" (use sparingly) */
  --flood: #E8F1FF;       /* floodlight glow */
  --amber: #FFB020;       /* building tension */
  --wicket: #FF4D5E;      /* wicket / danger */
  --six: #7C5CFF;         /* six */
  --four: #2EC5FF;        /* four */
  --pitch: #1E3A2A;       /* grass, in 3D only */
}
```
Tension gradient (0 → 1): `#2EC5FF → #C6FF3D → #FFB020 → #FF4D5E`

## 3. Typography
- **Display:** *Clash Display* (Fontshare, free), 600, tight tracking (-0.02em)
- **Body:** *General Sans* (Fontshare), 400/500
- **Numbers / scores:** *JetBrains Mono*, tabular numerals, so scores don't jitter
- Scale: 12 / 14 / 16 / 20 / 28 / 44 / 72 px. Hero 72–120 px.

## 4. Layout
- Mobile-first (390 px), then 768 and 1280.
- Match Room on desktop: a 3-column bento — `[3D pitch + pulse | scoreboard + stakes | radar feed]`. On mobile: stacked, with the radar as a bottom sheet.
- Radius 20 px for cards, 999 px for chips. 8 px spacing grid.

## 5. Motion rules (Framer Motion + GSAP)
| Use | Spec |
|---|---|
| Default ease | `cubic-bezier(0.22, 1, 0.36, 1)` (easeOutQuint), 400–600 ms |
| Ball chip enter | scale 0.6 → 1, y 12 → 0, spring (stiffness 400, damping 28) |
| Score number change | rolling digits (per-digit translateY) |
| Radar alert | slides in from the top with a lime glow pulse 2×, haptic `vibrate([30,40,30])` |
| Wicket | 120 ms red screen-edge flash + camera shake 4 px (respect reduced motion) |
| Page transitions | shared-layout `layoutId` morphs, never hard cuts |
| Scroll | Lenis smooth scroll on the landing page only |
| Tension | the background glow's intensity and the pulse's speed scale with the tension value |

**Always** honour `prefers-reduced-motion`: turn off shake, parallax and auto camera moves, and keep fades.

## 6. The 3D scenes (React Three Fiber)

### Scene A: Landing hero "Night Stadium"
- Low-poly oval stadium (simple geometry: a torus segment plus extruded stands), 4 floodlight towers with volumetric-looking cones (additive transparent cone meshes) and **Bloom** postprocessing.
- An instanced crowd (2–4k tiny boxes) with a twinkle shader, like phone flashlights.
- A ball arcs over the stadium on a loop; the scroll moves the camera from the sky down to pitch level, and the CTA appears.
- Budget: < 60k triangles, ≤ 2 draw calls for the crowd, DPR clamped to [1, 1.75].

### Scene B: Match Room "Pitch View"
- A top-down-angled 3D field: grass disc, 22-yard pitch strip, creases, stumps.
- Each ball draws a **trajectory arc** (a CatmullRom curve tube) from the bat to its zone, coloured by outcome (four = cyan, six = violet with a higher arc, wicket = red burst particles).
- The shot direction is **illustrative**: Cricsheet has no shot coordinates, so the zone is generated with a seeded random generator from runs plus the batter's handedness. Label this in the UI ("Illustrative shot map").

### Scene C: Catch-up Reel
- The same pitch; the camera cuts between key balls (GSAP timeline). A lower-third caption per ball; a progress bar of segments like Instagram stories. Tap to skip.

### Tension Pulse (2D/3D hybrid)
- A glowing ring (a shader on a plane) whose radius breathes with BPM = 50 + 90 × tension. Red-shifts as tension rises.

## 7. Components (build these as a kit)
`Button`, `Chip(BallChip)`, `ScoreTicker`, `StakesLine`, `RadarCard`, `RadarFeed`, `PulseRing`, `TensionGraph`, `PhoneLockScreen`, `NotificationToast`, `KnowledgeToggle`, `SpeedControl`, `Scrubber`, `BottomSheet`, `Onboarding`.

## 8. Quality bar ("does it look premium?")
- [ ] Nothing pops in: every element enters with motion
- [ ] Numbers use tabular figures
- [ ] There's exactly one accent colour on screen at rest (lime only for Radar)
- [ ] Empty, loading and error states are designed (skeleton shimmer, not spinners)
- [ ] It looks intentional at 390 px, not just "not broken"
