import { memo, useMemo, useState } from 'react';
import { furFill, project, type Squirrel } from '@/lib/squirrels';

interface Props {
  /** Every sighting. Sets the outline of the park and the faint background dots. */
  all: Squirrel[];
  /** The sightings to draw in full. Defaults to all of them. */
  shown?: Squirrel[];
  /** One sighting to mark with a red ring. */
  highlightId?: string;
  favoriteIds?: Set<string>;
  onSelect?: (squirrelUUID: string) => void;
  /** Smaller, with no street labels. Used on the squirrel page. */
  compact?: boolean;
}

interface Dot {
  id: string;
  name: string;
  fur: string;
  px: number;
  py: number;
}

const toDots = (squirrels: Squirrel[]): Dot[] =>
  squirrels
    .filter((s) => typeof s.x === 'number' && typeof s.y === 'number')
    .map((s) => ({
      id: s.squirrelUUID,
      name: s.squirrelName,
      fur: s.primaryFurColor,
      ...project(s.x as number, s.y as number),
    }));

const DotLayer = memo(function DotLayer({ dots, radius }: { dots: Dot[]; radius: number }) {
  return (
    <>
      {dots.map((d) => (
        <circle
          key={d.id}
          data-id={d.id}
          cx={d.px}
          cy={d.py}
          r={radius}
          fill={furFill(d.fur)}
          stroke="var(--color-ink)"
          strokeWidth={d.fur === 'Unknown' ? 3 : 1.5}
        />
      ))}
    </>
  );
});

/**
 * Every sighting plotted where it was recorded. The park is turned to lie
 * flat, so north points to the right. The empty patch in the upper half of
 * the park is the Reservoir.
 */
const ParkMap: React.FC<Props> = ({ all, shown, highlightId, favoriteIds, onSelect, compact = false }) => {
  const allDots = useMemo(() => toDots(all), [all]);
  const shownDots = useMemo(() => (shown ? toDots(shown) : allDots), [shown, allDots]);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const box = useMemo(() => {
    if (allDots.length === 0) return { x: -2100, y: -450, w: 4200, h: 900 };
    const xs = allDots.map((d) => d.px);
    const ys = allDots.map((d) => d.py);
    const pad = 45;
    const x = Math.min(...xs) - pad;
    const y = Math.min(...ys) - pad;
    return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
  }, [allDots]);

  const byId = useMemo(() => new Map(allDots.map((d) => [d.id, d])), [allDots]);
  const hovered = hoverId ? byId.get(hoverId) : undefined;
  const highlighted = highlightId ? byId.get(highlightId) : undefined;
  const favorites = useMemo(
    () => (favoriteIds ? shownDots.filter((d) => favoriteIds.has(d.id)) : []),
    [favoriteIds, shownDots]
  );

  const margin = compact ? 30 : 170;
  const viewBox = `${box.x - margin} ${box.y - margin} ${box.w + margin * 2} ${box.h + margin * 2}`;
  const filtered = Boolean(shown) && shownDots.length !== allDots.length;
  const interactive = Boolean(onSelect);
  const idFromEvent = (target: EventTarget) => (target as SVGElement).getAttribute?.('data-id') ?? null;

  const label = {
    fontFamily: 'var(--font-caps)',
    fontWeight: 600,
    fontSize: 52,
    letterSpacing: 9,
    fill: 'var(--color-ink)',
  } as const;

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={`Map of Central Park showing ${shownDots.length.toLocaleString()} squirrel sightings`}
      className="block h-auto w-full"
    >
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx={28}
        fill="var(--color-paper-deep)"
        stroke="var(--color-ink)"
        strokeWidth={compact ? 10 : 7}
      />

      {!compact && (
        <g style={label} textAnchor="middle" aria-hidden="true">
          <text x={box.x + box.w / 2} y={box.y - 55}>CENTRAL PARK WEST</text>
          <text x={box.x + box.w / 2} y={box.y + box.h + 105}>FIFTH AVENUE</text>
          <text transform={`translate(${box.x - 60} ${box.y + box.h / 2}) rotate(-90)`}>59TH ST</text>
          <text transform={`translate(${box.x + box.w + 60} ${box.y + box.h / 2}) rotate(90)`}>110TH ST</text>
          <text x={box.x + box.w - 150} y={box.y - 55} textAnchor="end">NORTH →</text>
        </g>
      )}

      {/* When a filter is on, the rest of the census stays visible as a faint trace. */}
      {(filtered || highlighted) && (
        <g opacity={0.16} style={{ pointerEvents: 'none' }}>
          {allDots.map((d) => (
            <circle key={d.id} cx={d.px} cy={d.py} r={9} fill="var(--color-ink)" />
          ))}
        </g>
      )}

      {!highlighted && (
        <g
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          onMouseOver={(e) => setHoverId(idFromEvent(e.target))}
          onMouseLeave={() => setHoverId(null)}
          onClick={(e) => {
            const id = idFromEvent(e.target);
            if (id && onSelect) onSelect(id);
          }}
        >
          <DotLayer dots={shownDots} radius={13} />
        </g>
      )}

      <g style={{ pointerEvents: 'none' }}>
        {favorites.map((d) => (
          <circle key={d.id} cx={d.px} cy={d.py} r={24} fill="none" stroke="var(--color-stamp)" strokeWidth={8} />
        ))}
        {highlighted && (
          <>
            <circle cx={highlighted.px} cy={highlighted.py} r={70} fill="none" stroke="var(--color-stamp)" strokeWidth={12} />
            <circle cx={highlighted.px} cy={highlighted.py} r={22} fill="var(--color-stamp)" />
          </>
        )}
        {hovered && (
          <g>
            <circle cx={hovered.px} cy={hovered.py} r={26} fill="none" stroke="var(--color-ink)" strokeWidth={7} />
            <g
              transform={`translate(${Math.min(Math.max(hovered.px, box.x + 330), box.x + box.w - 330)} ${
                hovered.py < box.y + 190 ? hovered.py + 150 : hovered.py - 60
              })`}
            >
              <rect x={-320} y={-88} width={640} height={120} rx={6} fill="var(--color-ink)" />
              <text
                textAnchor="middle"
                y={-28}
                style={{ fontFamily: 'var(--font-caps)', fontWeight: 600, fontSize: 44, letterSpacing: 5 }}
                fill="var(--color-paper)"
              >
                {hovered.name.toUpperCase()} · {hovered.id}
              </text>
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};

export default ParkMap;
