import { useEffect, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import type { Mesh } from 'three';
import { useRef } from 'react';
import { Arc, makeCurve } from './Arc';
import type { Pt } from './shots';
import { cssColor } from './colors';
import { FrameLimiter } from './FrameLimiter';

const DURATION = 2600;
const LOOP = 3400;
const POINTS: Pt[] = Array.from({ length: 9 }, (_, k) => {
  const u = k / 8;
  return [-6 + 12 * u, -1.6 + 4.2 * 4 * u * (1 - u), 0] as Pt;
});

function Ball({ born, still }: { born: number; still: boolean }) {
  const mesh = useRef<Mesh>(null);
  const curve = useMemo(() => makeCurve(POINTS), []);
  const c = useMemo(() => ({ ball: cssColor('--flood'), halo: cssColor('--four') }), []);
  useFrame(() => {
    const p = still ? 0.5 : Math.min(1, (performance.now() - born) / DURATION);
    mesh.current?.position.copy(curve.getPoint(p));
  });
  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[0.3, 16, 16]} /><meshBasicMaterial color={c.ball} toneMapped={false} />
      <mesh><sphereGeometry args={[0.75, 16, 16]} /><meshBasicMaterial color={c.halo} transparent opacity={0.16} depthWrite={false} toneMapped={false} /></mesh>
    </mesh>
  );
}

/** Small looping ball on a glowing arc, behind the wordmark. Light: no postprocessing, DPR 1. */
export default function HeroBall({ active, onReady }: { active: boolean; onReady?: () => void }) {
  const reduce = useReducedMotion() ?? false;
  const [born, setBorn] = useState(() => performance.now());
  const color = useMemo(() => cssColor('--four'), []);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setBorn(performance.now()), LOOP);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <Canvas dpr={1} camera={{ fov: 30, position: [0, 0, 16] }} gl={{ alpha: true, antialias: true }} frameloop="never">
      <FrameLimiter active={active && !reduce} fps={24} onFirstFrame={onReady} />
      <Arc key={born} points={POINTS} color={color} born={reduce ? 0 : born} duration={DURATION} opacity={0.55} segments={28} radius={0.05} />
      <Ball key={`b${born}`} born={born} still={reduce} />
    </Canvas>
  );
}
