import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';

export type CameraPreset = { key: number; theta: number; radius: number; height: number };

type Props = { preset?: CameraPreset; shakeKey: number };

/**
 * Live: slow idle sway. Reel: GSAP cuts to `preset` and dollies in. Wickets shake the camera.
 * With reduced motion there is no sway, no dolly and no shake: cuts only.
 * GSAP is imported on demand, so the live pitch never downloads it.
 */
export function CameraRig({ preset, shakeKey }: Props) {
  const reduce = useReducedMotion();
  const rig = useRef({ theta: 0, radius: 54, height: 34 });
  const shakeAt = useRef(-1e9);

  useEffect(() => {
    if (!preset) return;
    let tl: { kill(): void } | undefined;
    let dead = false;
    void import('gsap').then(({ default: gsap }) => {
      if (dead) return;
      const t = gsap.timeline();
      t.set(rig.current, { theta: preset.theta, height: preset.height });
      if (reduce) t.set(rig.current, { radius: preset.radius });
      else t.fromTo(rig.current, { radius: preset.radius * 1.3 }, { radius: preset.radius, duration: 1.2, ease: 'power2.out' });
      tl = t;
    });
    return () => { dead = true; tl?.kill(); };
  }, [preset, reduce]);

  useEffect(() => {
    if (shakeKey && !reduce) shakeAt.current = performance.now();
  }, [shakeKey, reduce]);

  useFrame(({ camera, clock }) => {
    const r = rig.current;
    const sway = !preset && !reduce ? Math.sin(clock.elapsedTime * 0.18) * 0.55 : 0;
    const th = r.theta + sway;
    camera.position.set(Math.sin(th) * r.radius, r.height, Math.cos(th) * r.radius);
    const dt = (performance.now() - shakeAt.current) / 1000;
    if (dt < 0.5) {
      const a = 0.5 * Math.exp(-dt * 7) * Math.sin(dt * 70);
      camera.position.x += a;
      camera.position.y += a * 0.6;
    }
    camera.lookAt(0, 2, 1);
  });
  return null;
}
