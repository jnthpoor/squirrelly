import { Link } from 'react-router-dom';
import FavoriteButton from '@/components/FavoriteButton';
import { formatDate, furFill, photoFor, type Squirrel } from '@/lib/squirrels';

interface Props {
  squirrel: Squirrel;
  isFavorited: boolean;
  onToggleFavorite: (squirrelUUID: string) => void;
}

/** One sighting, laid out like an index card from the census files. */
const SquirrelCard: React.FC<Props> = ({ squirrel, isFavorited, onToggleFavorite }) => {
  const { squirrelUUID, squirrelName, primaryFurColor, age, actions, location, hectare, shift, date } = squirrel;

  return (
    <article className="sheet sheet-lift photo-frame relative flex flex-col overflow-hidden">
      <Link to={`/squirrelprofile/${squirrelUUID}`} className="block focus-visible:outline-offset-[-4px]">
        <div className="relative border-b-2 border-ink bg-paper-deep">
          <img
            src={photoFor(squirrelUUID)}
            alt=""
            loading="lazy"
            className="photo h-44 w-full object-cover"
          />
          <span className="caps absolute bottom-0 left-0 bg-ink px-2 py-1 text-paper">No. {squirrelUUID}</span>
        </div>
        <div className="px-4 pt-4">
          <h3 className="display text-5xl">{squirrelName}</h3>
          <p className="mt-2 flex items-center gap-2 text-sm">
            <span className="swatch" style={{ background: furFill(primaryFurColor) }} />
            {primaryFurColor === 'Unknown' ? 'Fur not recorded' : primaryFurColor}
            {age !== 'Unknown' && ` · ${age}`}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Hectare {hectare} · {shift} · {formatDate(date, true)}
            {location !== 'Unknown' && ` · ${location}`}
          </p>
        </div>
      </Link>

      <div className="mt-auto flex items-end justify-between gap-3 px-4 pb-4 pt-3">
        <ul className="flex flex-wrap gap-1.5" aria-label="Activities">
          {actions.length > 0 ? (
            actions.map((action) => (
              <li key={action} className="tag">
                {action}
              </li>
            ))
          ) : (
            <li className="tag border-dashed text-ink-soft">no activity logged</li>
          )}
        </ul>
        <FavoriteButton
          active={isFavorited}
          name={squirrelName}
          onToggle={() => onToggleFavorite(squirrelUUID)}
        />
      </div>
    </article>
  );
};

export default SquirrelCard;
