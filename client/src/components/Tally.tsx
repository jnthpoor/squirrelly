import { useMemo } from 'react';
import { ACTIONS, FUR_COLORS, furFill, type Squirrel } from '@/lib/squirrels';

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** The census at a glance, counted from the loaded sightings. */
const Tally: React.FC<{ squirrels: Squirrel[] }> = ({ squirrels }) => {
  const stats = useMemo(() => {
    const total = squirrels.length;
    const fur = FUR_COLORS.map((color) => ({
      color,
      count: squirrels.filter((s) => s.primaryFurColor === color).length,
    }));
    const am = squirrels.filter((s) => s.shift === 'AM').length;
    const actions = ACTIONS.map((action) => ({
      action,
      count: squirrels.filter((s) => s.actions.includes(action)).length,
    })).sort((a, b) => b.count - a.count);
    const hectares = new Set(squirrels.map((s) => s.hectare)).size;
    return { total, fur, am, pm: total - am, topAction: actions[0], hectares };
  }, [squirrels]);

  const cell = 'min-w-0 px-3 py-4 text-center sm:px-4';

  return (
    <section aria-label="Census at a glance" className="sheet grid grid-cols-2 lg:grid-cols-4">
      <div className={`${cell} border-b-2 border-r-2 border-ink lg:border-b-0`}>
        <p className="display text-5xl sm:text-6xl">{stats.total.toLocaleString()}</p>
        <p className="caps mt-1">Sightings in {stats.hectares} hectares</p>
      </div>

      <div className={`${cell} border-b-2 border-ink lg:border-b-0 lg:border-r-2`}>
        <div
          className="mx-auto mt-3 flex h-9 w-full max-w-56 overflow-hidden rounded-sm border-2 border-ink"
          role="img"
          aria-label={stats.fur.map((f) => `${f.color} ${percent(f.count, stats.total)} percent`).join(', ')}
        >
          {stats.fur.map((f) => (
            <span key={f.color} style={{ background: furFill(f.color), flexGrow: f.count }} />
          ))}
        </div>
        <p className="caps mt-3">
          {stats.fur.map((f) => `${percent(f.count, stats.total)}% ${f.color}`).join(' · ')}
        </p>
      </div>

      <div className={`${cell} border-r-2 border-ink`}>
        <p className="display text-5xl sm:text-6xl">
          {percent(stats.pm, stats.total)}
          <span className="text-4xl">%</span>
        </p>
        <p className="caps mt-1">Spotted on the PM shift</p>
      </div>

      <div className={cell}>
        <p className="display text-4xl sm:text-6xl">{stats.topAction?.action ?? 'n/a'}</p>
        <p className="caps mt-1">
          Most common activity ({percent(stats.topAction?.count ?? 0, stats.total)}%)
        </p>
      </div>
    </section>
  );
};

export default Tally;
