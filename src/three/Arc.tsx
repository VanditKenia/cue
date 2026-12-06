import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, MeshBasicMaterial, TubeGeometry, Vector3, type Color } from 'three';
import type { Pt } from './shots';

export const makeCurve = (points: Pt[]) => new CatmullRomCurve3(points.map((p) => new Vector3(...p)));

type Props = {
  points: Pt[]; color: Color; born: number; // performance.now() when the draw-on starts
  duration?: number; opacity?: number; segments?: number; radius?: number;
};

const RADIAL = 6;

/** A tube along a CatmullRom curve that draws on over `duration` ms, then holds at `opacity`. */
export function Arc({ points, color, born, duration = 700, opacity = 1, segments = 32, radius = 0.14 }: Props) {
  const geo = useMemo(() => new TubeGeometry(makeCurve(points), segments, radius, RADIAL, false), [points, segments, radius]);
  const mat = useMemo(() => new MeshBasicMaterial({ color, transparent: true, toneMapped: false, depthWrite: false, opacity: 0 }), [color]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => () => mat.dispose(), [mat]);

  const target = useRef(opacity);
  target.current = opacity;
  useFrame(() => {
    const p = Math.min(1, Math.max(0, (performance.now() - born) / duration));
    geo.setDrawRange(0, Math.floor(p * segments) * RADIAL * 6);
    mat.opacity += ((p > 0 ? target.current : 0) - mat.opacity) * 0.15; // fade older arcs smoothly
  });
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}
