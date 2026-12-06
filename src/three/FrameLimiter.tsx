import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

/**
 * Drives a `frameloop="never"` canvas at a capped frame rate, and stops completely while `active` is false
 * (tab hidden, scene offscreen, an overlay on top).
 * The first frame waits for `compileAsync`, so shaders compile in parallel off the main thread instead of
 * as one long blocking task. One frame is always drawn so the canvas is never blank.
 */
export function FrameLimiter({ active, fps = 30 }: { active: boolean; fps?: number }) {
  const advance = useThree((s) => s.advance);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    let dead = false;
    const first = () => { if (!dead) setTimeout(() => { if (!dead) advance(performance.now() / 1000); }, 0); };
    const compiled = typeof gl.compileAsync === 'function' ? gl.compileAsync(scene, camera) : Promise.resolve();
    compiled.catch(() => undefined).then(first);
    return () => { dead = true; };
  }, [advance, gl, scene, camera]);

  useEffect(() => {
    if (!active) return;
    const step = 1000 / fps;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < step - 2) return;
      last = t;
      advance(t / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, advance, fps]);
  return null;
}
