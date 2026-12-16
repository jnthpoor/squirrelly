import { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SquirrelCard from '@/components/SquirrelCard';
import ParkMap from '@/components/ParkMap';
import Tally from '@/components/Tally';
import StatusNote from '@/components/StatusNote';
import { GET_SQUIRRELS } from '@/utils/queries';
import { useFavorites } from '@/lib/useFavorites';
import { ACTIONS, FUR_COLORS, furFill, type Squirrel } from '@/lib/squirrels';

const PAGE_SIZE = 12;

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { loading, error, data, refetch } = useQuery(GET_SQUIRRELS);
  const { ids: favoriteIds, toggle, signedIn } = useFavorites();

  // Filters live in the address bar, so the back button and shared links keep them.
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const fur = params.get('fur') ?? '';
  const age = params.get('age') ?? '';
  const shift = params.get('shift') ?? '';
  const action = params.get('doing') ?? '';
  const favoritesOnly = params.get('fav') === '1';
  const view = params.get('view') === 'map' ? 'map' : 'cards';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const setParam = (key: string, value: string, keepPage = false) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (!keepPage && key !== 'page') next.delete('page');
        return next;
      },
      { replace: key === 'q', preventScrollReset: true }
    );
  };

  const squirrels: Squirrel[] = useMemo(() => data?.getSquirrels ?? [], [data]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return squirrels.filter(
      (s) =>
        (!needle ||
          s.squirrelName.toLowerCase().includes(needle) ||
          s.squirrelUUID.toLowerCase().includes(needle) ||
          s.hectare.toLowerCase() === needle) &&
        (!fur || s.primaryFurColor === fur) &&
        (!age || s.age === age) &&
        (!shift || s.shift === shift) &&
        (!action || s.actions.includes(action)) &&
        (!favoritesOnly || favoriteIds.has(s.squirrelUUID))
    );
  }, [squirrels, q, fur, age, shift, action, favoritesOnly, favoriteIds]);

  if (loading) {
    return <StatusNote title="Counting squirrels">Fetching the census from NYC Open Data.</StatusNote>;
  }

  if (error) {
    return (
      <StatusNote title="The census is out" tone="alert">
        <p>We could not load the sightings. The data service may be down.</p>
        <button type="button" className="btn mt-4" onClick={() => refetch()}>
          Try again
        </button>
      </StatusNote>
    );
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilters = Boolean(q || fur || age || shift || action || favoritesOnly);

  const goToPage = (next: number) => {
    setParam('page', next > 1 ? String(next) : '');
    document.getElementById('roster')?.scrollIntoView();
  };

  const chip = (key: string, value: string, current: string, label: React.ReactNode) => (
    <button
      key={value}
      type="button"
      className="btn !px-3 !py-1.5"
      aria-pressed={current === value}
      onClick={() => setParam(key, current === value ? '' : value)}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Tally squirrels={squirrels} />

      <section aria-label="Find a squirrel" className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="search">
            Search by name, squirrel number, or hectare
          </label>
          <input
            id="search"
            type="search"
            className="field flex-1"
            placeholder="Search by name, squirrel number, or hectare (try 13A)"
            value={q}
            onChange={(e) => setParam('q', e.target.value)}
          />
          <div className="flex" role="group" aria-label="View">
            <button
              type="button"
              className="btn flex-1 !rounded-r-none"
              aria-pressed={view === 'cards'}
              onClick={() => setParam('view', '', true)}
            >
              Cards
            </button>
            <button
              type="button"
              className="btn flex-1 !rounded-l-none !border-l-0"
              aria-pressed={view === 'map'}
              onClick={() => setParam('view', 'map', true)}
            >
              Map
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Fur color">
            <span className="caps">Fur</span>
            {FUR_COLORS.map((color) =>
              chip(
                'fur',
                color,
                fur,
                <>
                  <span className="swatch" style={{ background: furFill(color) }} />
                  {color}
                </>
              )
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Age">
            <span className="caps">Age</span>
            {['Adult', 'Juvenile'].map((value) => chip('age', value, age, value))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Shift">
            <span className="caps">Shift</span>
            {['AM', 'PM'].map((value) => chip('shift', value, shift, value))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Activity">
            <span className="caps">Doing</span>
            {ACTIONS.map((value) => chip('doing', value, action, value))}
          </div>
          {signedIn && (
            <button
              type="button"
              className="btn !px-3 !py-1.5"
              aria-pressed={favoritesOnly}
              onClick={() => setParam('fav', favoritesOnly ? '' : '1')}
            >
              My favorites only
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
          <h2 id="roster" className="display scroll-mt-4 text-5xl">{view === 'map' ? 'The Sightings Map' : 'The Roster'}</h2>
          <p className="text-sm" aria-live="polite">
            {filtered.length.toLocaleString()} of {squirrels.length.toLocaleString()} sightings
            {hasFilters && (
              <>
                {' · '}
                <button type="button" className="link cursor-pointer" onClick={() => setParams(view === 'map' ? { view: 'map' } : {}, { preventScrollReset: true })}>
                  clear filters
                </button>
              </>
            )}
          </p>
        </div>
      </section>

      {filtered.length === 0 ? (
        <StatusNote title="No squirrels match">Loosen a filter or clear the search to see the full roster.</StatusNote>
      ) : view === 'map' ? (
        <section className="mt-6" aria-label="Sightings map">
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              <ParkMap
                all={squirrels}
                shown={filtered}
                favoriteIds={favoriteIds}
                onSelect={(id) => navigate(`/squirrelprofile/${id}`)}
              />
            </div>
          </div>
          <p className="mt-3 text-center text-sm text-ink-soft">
            One dot per sighting, colored by fur. Hover for a name, click to open the field report.
            {signedIn && ' Your favorites are ringed in red.'} The empty patch is the Reservoir.
          </p>
        </section>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((squirrel) => (
              <SquirrelCard
                key={squirrel.squirrelUUID}
                squirrel={squirrel}
                isFavorited={favoriteIds.has(squirrel.squirrelUUID)}
                onToggleFavorite={toggle}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                className="btn"
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
              >
                ← Previous
              </button>
              <span className="caps">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn"
                disabled={currentPage === totalPages}
                onClick={() => goToPage(currentPage + 1)}
              >
                Next →
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
