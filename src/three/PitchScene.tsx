import { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { Arc } from './Arc';
import { Burst } from './Burst';
import { CameraRig, type CameraPreset } from './CameraRig';
import { Field } from './Field';
import { FrameLimiter } from './FrameLimiter';
import { usePageVisible } from '../lib/useVisibility';
import { BLOOM_DELAY_MS } from '../lib/uiConfig';
import { KIND_VAR, type Pt, type Shot, type ShotKind } from './shots';
import { cssColor } from './colors';

export type SceneArc = { id: number; shot: Shot; points: Pt[]; born: number; rank: number };
type Props = { arcs: SceneArc[]; shakeKey: number; preset?: CameraPreset; paused?: boolean; onReady?: () => void };

const MUTED: ShotKind[] = ['single', 'dot'];

/** The shared 3D pitch: used live (idle orbit) and in the catch-up reel (GSAP camera cuts). */
export default function PitchScene({ arcs, shakeKey, preset, paused = false, onReady }: Props) {
  const [low, setLow] = useState(false); // PerformanceMonitor flips this: no bloom, DPR 1, fewer arc segments
  const [fx, setFx] = useState(false); // bloom compiles its shaders on a later task than the first frame
  const pageVisible = usePageVisible();
  useEffect(() => { const t = setTimeout(() => setFx(true), BLOOM_DELAY_MS); return () => clearTimeout(t); }, []);
  const bg = useMemo(() => cssColor('--bg-0'), []);
  const colors = useMemo(
    () => Object.fromEntries((Object.keys(KIND_VAR) as ShotKind[]).map((k) => [k, cssColor(KIND_VAR[k])])) as Record<ShotKind, ReturnType<typeof cssColor>>,
    [],
  );

  return (
    <Canvas
      frameloop="never" dpr={low ? 1 : [1, 1.5]} camera={{ fov: 44, near: 0.5, far: 260, position: [0, 34, 54] }}
      gl={{ antialias: !low, powerPreference: 'high-performance' }}
    >
      <FrameLimiter active={!paused && pageVisible} fps={low ? 24 : 30} onFirstFrame={onReady} />
      <PerformanceMonitor bounds={() => [22, 45]} onDecline={() => setLow(true)} />
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 70, 150]} />
      <Field />
      {arcs.map((a) =>
        a.shot.kind === 'wicket' ? (
          <Burst key={`${a.id}-${a.born}`} born={a.born} color={colors.wicket} />
        ) : (
          <Arc
            key={`${a.id}-${a.born}`} points={a.points} color={colors[a.shot.kind]} born={a.born}
            duration={a.shot.kind === 'six' ? 950 : 650} segments={low ? 16 : 36}
            opacity={Math.max(0.15, 1 - a.rank * 0.17) * (MUTED.includes(a.shot.kind) ? 0.75 : 1)}
            radius={a.shot.kind === 'six' ? 0.2 : 0.15}
          />
        ),
      )}
      <CameraRig preset={preset} shakeKey={shakeKey} />
      {!low && fx && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.7} luminanceThreshold={0.6} luminanceSmoothing={0.25} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
