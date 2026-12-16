import { useRef, useState, type ChangeEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import SquirrelCard from '@/components/SquirrelCard';
import StatusNote from '@/components/StatusNote';
import defaultAvatar from '@/assets/useravatar.svg';
import { useFavorites } from '@/lib/useFavorites';
import { getSessionUser, updateSessionUser } from '@/lib/session';

const AVATAR_SIZE = 256;

// Shrink the chosen picture and store it as text, so it survives a page reload.
const toAvatarDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = AVATAR_SIZE;
      canvas
        .getContext('2d')
        ?.drawImage(
          image,
          (image.width - side) / 2,
          (image.height - side) / 2,
          side,
          side,
          0,
          0,
          AVATAR_SIZE,
          AVATAR_SIZE
        );
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file is not an image we can read.'));
    };
    image.src = url;
  });

const User: React.FC = () => {
  const [user, setUser] = useState(getSessionUser);
  const [avatarError, setAvatarError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { favorites, ids, toggle, loading, error } = useFavorites();

  if (!user) return <Navigate to="/login" replace />;

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError('');
    try {
      const avatarUrl = await toAvatarDataUrl(file);
      setUser(updateSessionUser({ avatarUrl }));
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Could not use that picture.');
    }
  };

  // Blob links saved by older versions stop working after a reload.
  const avatar = user.avatarUrl && user.avatarUrl.startsWith('data:') ? user.avatarUrl : defaultAvatar;
  const shown = favorites.filter((s) => ids.has(s.squirrelUUID));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="sheet mx-auto flex max-w-3xl flex-col items-center gap-6 p-6 sm:flex-row sm:items-start">
        <div className="flex-none text-center">
          <img
            src={avatar}
            alt=""
            className="h-36 w-36 rounded-full border-2 border-ink bg-paper-deep object-cover"
          />
          <button type="button" className="link caps mt-3 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            Change photo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="caps">Official squirrel sighter</p>
          <h1 className="display mt-1 break-words text-7xl">{user.username}</h1>
          <p className="mt-2 text-sm text-ink-soft">{user.email}</p>
          {user.bio && <p className="mt-3">{user.bio}</p>}
          <p className="mt-4">
            <span className="stamp">
              {shown.length} {shown.length === 1 ? 'favorite' : 'favorites'} on file
            </span>
          </p>
          {avatarError && (
            <p className="notice mt-4" role="alert">
              {avatarError}
            </p>
          )}
        </div>
      </section>

      <h2 className="display mt-12 border-b-2 border-ink pb-2 text-5xl">My favorite squirrels</h2>

      {loading ? (
        <StatusNote title="Checking your files" />
      ) : error ? (
        <StatusNote title="Favorites unavailable" tone="alert">
          We could not load your favorites. Try logging out and back in.
        </StatusNote>
      ) : shown.length === 0 ? (
        <StatusNote title="Nothing on file yet">
          <p>Tap the heart on any squirrel to keep it here.</p>
          <Link to="/" className="btn mt-4">
            Browse the roster
          </Link>
        </StatusNote>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((squirrel) => (
            <SquirrelCard key={squirrel.squirrelUUID} squirrel={squirrel} isFavorited onToggleFavorite={toggle} />
          ))}
        </div>
      )}
    </div>
  );
};

export default User;
