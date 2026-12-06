import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { FIELD, STUMPS_Z } from './shots';
import { cssColor } from './colors';

const STUMP_X = [-0.22, 0, 0.22];
const TOWERS: [number, number][] = [[-40, -34], [40, -34], [-40, 34], [40, 34]];

/** Stylised night field: oval grass, 22-yard strip, creases, stumps, rope, floodlight towers. */
export function Field() {
  const c = useMemo(() => {
    const grass = cssColor('--pitch'), flood = cssColor('--flood');
    return {
      grass, flood,
      mown: grass.clone().lerp(flood, 0.035),
      strip: grass.clone().lerp(flood, 0.22),
      outside: cssColor('--bg-1'),
    };
  }, []);
  const rope = useMemo(
    () => Array.from({ length: 97 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2;
      return [Math.sin(a) * FIELD.rx * FIELD.rope, 0.06, Math.cos(a) * FIELD.rz * FIELD.rope] as [number, number, number];
    }),
    [],
  );

  return (
    <group>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={[c.flood, c.grass, 0.35]} />
      {TOWERS.map(([x, z]) => (
        <group key={`${x}${z}`}>
          <pointLight position={[x * 0.8, 26, z * 0.8]} intensity={650} distance={0} decay={2} color={c.flood} />
          <mesh position={[x, 7, z]}><cylinderGeometry args={[0.25, 0.35, 14, 6]} /><meshStandardMaterial color={c.outside} /></mesh>
          <mesh position={[x, 14.5, z]}><boxGeometry args={[3, 1.2, 0.4]} /><meshBasicMaterial color={c.flood} toneMapped={false} /></mesh>
        </group>
      ))}

      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}><circleGeometry args={[110, 48]} /><meshStandardMaterial color={c.outside} /></mesh>
      <mesh rotation-x={-Math.PI / 2} scale={[FIELD.rx, FIELD.rz, 1]}><circleGeometry args={[1, 72]} /><meshStandardMaterial color={c.grass} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} scale={[FIELD.rx * 0.66, FIELD.rz * 0.66, 1]}><circleGeometry args={[1, 64]} /><meshStandardMaterial color={c.mown} /></mesh>
      <Line points={rope} color={c.flood} lineWidth={2} transparent opacity={0.55} />

      <mesh position={[0, 0.03, 0]}><boxGeometry args={[3.2, 0.06, STUMPS_Z * 2]} /><meshStandardMaterial color={c.strip} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0, 0.08, s * (STUMPS_Z - 1.3)]}><boxGeometry args={[3.4, 0.01, 0.09]} /><meshBasicMaterial color={c.flood} /></mesh>
          {STUMP_X.map((x) => (
            <mesh key={x} position={[x, 0.55, s * STUMPS_Z]}><cylinderGeometry args={[0.06, 0.06, 1.1, 8]} /><meshStandardMaterial color={c.flood} emissive={c.flood} emissiveIntensity={0.25} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
