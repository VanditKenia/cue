import { FIELD, KIND_VAR, STRIKER, STUMPS_Z } from './shots';
import type { SceneArc } from './PitchScene';

/** 2D top-down view of the same shot data, used when WebGL is unavailable. */
export function PitchFallback({ arcs }: { arcs: SceneArc[] }) {
  const R = FIELD.rope;
  return (
    <svg viewBox="-40 -36 80 72" className="absolute inset-0 h-full w-full" role="img" aria-label="Top-down pitch view">
      <rect x="-40" y="-36" width="80" height="72" fill="var(--bg-0)" />
      <ellipse rx={FIELD.rx} ry={FIELD.rz} fill="var(--pitch)" />
      <ellipse rx={FIELD.rx * R} ry={FIELD.rz * R} fill="none" stroke="var(--flood)" strokeOpacity={0.5} strokeWidth={0.3} />
      <rect x={-1.6} y={-STUMPS_Z} width={3.2} height={STUMPS_Z * 2} fill="var(--flood)" fillOpacity={0.3} />
      {arcs.map((a) => {
        const op = Math.max(0.2, 1 - a.rank * 0.17);
        const color = `var(${KIND_VAR[a.shot.kind]})`;
        if (a.shot.kind === 'wicket') return <circle key={a.id} cx={0} cy={STUMPS_Z} r={2.2} fill={color} opacity={op} />;
        const [ex, ez] = a.shot.end;
        const mx = (STRIKER[0] + ex) / 2, mz = (STRIKER[1] + ez) / 2 - a.shot.apex * 0.4;
        return (
          <path
            key={`${a.id}-${a.born}`} d={`M${STRIKER[0]},${STRIKER[1]} Q${mx},${mz} ${ex},${ez}`}
            fill="none" stroke={color} strokeWidth={a.shot.kind === 'six' ? 0.8 : 0.5} strokeLinecap="round" opacity={op}
          />
        );
      })}
    </svg>
  );
}
