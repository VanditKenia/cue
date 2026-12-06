import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, PointsMaterial, type Color } from 'three';
import { STRIKER, STUMPS_Z } from './shots';

const N = 56;
const LIFE = 1.1; // seconds

/** Red particle burst at the stumps for a wicket. */
export function Burst({ born, color }: { born: number; color: Color }) {
  const { geo, vel } = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(N * 3), 3));
    const v = Array.from({ length: N }, () => {
      const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 7;
      return [Math.cos(a) * s, 4 + Math.random() * 8, Math.sin(a) * s];
    });
    return { geo: g, vel: v };
  }, []);
  const mat = useMemo(() => new PointsMaterial({ color, size: 0.55, transparent: true, toneMapped: false, depthWrite: false }), [color]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame(() => {
    const t = Math.max(0, (performance.now() - born) / 1000);
    const pos = geo.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < N; i++) {
      pos.setXYZ(i, STRIKER[0] + vel[i][0] * t, 0.8 + vel[i][1] * t - 9 * t * t, STUMPS_Z + vel[i][2] * t * 0.6);
    }
    pos.needsUpdate = true;
    mat.opacity = Math.max(0, 1 - t / LIFE);
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}
