interface Props {
  active: boolean;
  name: string;
  onToggle: () => void;
  withLabel?: boolean;
}

const Heart = ({ filled }: { filled: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Heart toggle. Red when the squirrel is a favorite. */
const FavoriteButton: React.FC<Props> = ({ active, name, onToggle, withLabel = false }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={active}
    aria-label={active ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
    title={active ? 'Remove from favorites' : 'Add to favorites'}
    className={
      withLabel
        ? `btn ${active ? '!bg-stamp !border-stamp !text-paper' : ''}`
        : `inline-flex h-10 w-10 items-center justify-center rounded-full border-2 cursor-pointer transition-colors ${
            active
              ? 'bg-stamp border-stamp text-paper'
              : 'bg-paper border-ink text-ink hover:bg-ink hover:text-paper'
          }`
    }
  >
    <Heart filled={active} />
    {withLabel && <span>{active ? 'Favorited' : 'Add to favorites'}</span>}
  </button>
);

export default FavoriteButton;
