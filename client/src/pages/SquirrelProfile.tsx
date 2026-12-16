import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Link, useParams } from 'react-router-dom';
import FavoriteButton from '@/components/FavoriteButton';
import ParkMap from '@/components/ParkMap';
import StatusNote from '@/components/StatusNote';
import { FIND_COMMENTS, GET_SINGLE_SQUIRREL, GET_SQUIRRELS } from '@/utils/queries';
import { ADD_COMMENT } from '@/utils/mutations';
import { useFavorites } from '@/lib/useFavorites';
import { getSessionUser } from '@/lib/session';
import { fieldReport, formatDate, furFill, highlightText, photoFor, type Squirrel } from '@/lib/squirrels';

interface FieldNote {
  _id: string;
  username: string;
  textContent: string;
  createdAt?: string | null;
}

const MAX_NOTE_LENGTH = 500;

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex gap-4 border-b border-dashed border-ink py-2">
    <dt className="caps w-32 flex-none pt-1">{label}</dt>
    <dd>{children}</dd>
  </div>
);

const orNone = (items?: string[] | null) => (items && items.length ? items.join(', ') : 'None recorded');

const Profile: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const user = getSessionUser();

  const { loading, error, data } = useQuery(GET_SINGLE_SQUIRREL, { variables: { _id: id } });
  // The full roster draws the locator map. It is cached after the first visit.
  const { data: rosterData } = useQuery(GET_SQUIRRELS);
  const { data: notesData, refetch: refetchNotes } = useQuery(FIND_COMMENTS, { variables: { _id: id } });
  const [addComment, { loading: saving }] = useMutation(ADD_COMMENT);
  const { ids: favoriteIds, toggle } = useFavorites();

  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');

  if (loading) return <StatusNote title="Pulling the file">Looking up squirrel {id}.</StatusNote>;

  const squirrel: Squirrel | null = data?.getSingleSquirrel ?? null;

  if (error || !squirrel) {
    return (
      <StatusNote title="No such squirrel" tone={error ? 'alert' : 'plain'}>
        <p>
          {error
            ? 'We could not load this field report. Please try again.'
            : `Nobody logged a squirrel numbered ${id} in Central Park.`}
        </p>
        <Link to="/" className="btn mt-4">
          Back to the roster
        </Link>
      </StatusNote>
    );
  }

  const roster: Squirrel[] = rosterData?.getSquirrels ?? [];
  const notes: FieldNote[] = notesData?.findComments ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = note.trim();
    if (!user || !text) return;
    setNoteError('');
    try {
      await addComment({
        variables: { username: user.username, squirrelUUID: squirrel.squirrelUUID, textContent: text },
      });
      setNote('');
      await refetchNotes();
    } catch (err) {
      console.error('Could not save field note', err);
      setNoteError('Your note was not saved. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="caps link">
        ← The roster
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <figure className="sheet photo-frame overflow-hidden">
            <img src={photoFor(squirrel.squirrelUUID, 900)} alt="" className="photo aspect-[4/3] w-full object-cover" />
            <figcaption className="border-t-2 border-ink px-3 py-2 text-sm text-ink-soft">
              File photo. The census took notes, not pictures, so this is a stand-in.
            </figcaption>
          </figure>

          {roster.length > 0 && squirrel.x != null && (
            <figure className="mt-6">
              <ParkMap all={roster} highlightId={squirrel.squirrelUUID} compact />
              <figcaption className="mt-2 text-sm text-ink-soft">
                Where {squirrel.squirrelName} was spotted. 59th Street is on the left, 110th Street on the right.
              </figcaption>
            </figure>
          )}
        </div>

        <div>
          <p className="caps">Field report no. {squirrel.squirrelUUID}</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <h1 className="display text-8xl sm:text-9xl">{squirrel.squirrelName}</h1>
            {favoriteIds.has(squirrel.squirrelUUID) && <span className="stamp mb-3">A favorite</span>}
          </div>

          <p className="mt-5 text-lg">{fieldReport(squirrel)}</p>

          <div className="mt-5">
            <FavoriteButton
              withLabel
              active={favoriteIds.has(squirrel.squirrelUUID)}
              name={squirrel.squirrelName}
              onToggle={() => toggle(squirrel.squirrelUUID)}
            />
          </div>

          <dl className="mt-6 border-t-2 border-ink">
            <Row label="Fur">
              <span className="inline-flex items-center gap-2">
                <span className="swatch" style={{ background: furFill(squirrel.primaryFurColor) }} />
                {squirrel.primaryFurColor === 'Unknown' ? 'Not recorded' : squirrel.primaryFurColor}
                {squirrel.highlightFurColor && ` with ${highlightText(squirrel.highlightFurColor)} highlights`}
              </span>
            </Row>
            <Row label="Age">{squirrel.age === 'Unknown' ? 'Not recorded' : squirrel.age}</Row>
            <Row label="Sighted">
              {formatDate(squirrel.date)}, {squirrel.shift} shift
            </Row>
            <Row label="Hectare">{squirrel.hectare}</Row>
            <Row label="Position">
              {squirrel.location === 'Unknown' ? 'Not recorded' : squirrel.location}
              {squirrel.specificLocation && ` (${squirrel.specificLocation})`}
            </Row>
            <Row label="Activities">
              {orNone(squirrel.actions)}
              {squirrel.otherActivities && (
                <span className="block text-ink-soft">Sighter's note: {squirrel.otherActivities}</span>
              )}
            </Row>
            <Row label="Sounds">{orNone(squirrel.sounds)}</Row>
            <Row label="Tail signals">{orNone(squirrel.tailSignals)}</Row>
            <Row label="Around humans">{orNone(squirrel.humanReactions)}</Row>
          </dl>
          <p className="mt-3 text-sm text-ink-soft">
            The census did not name its squirrels. "{squirrel.squirrelName}" is our nickname for no.{' '}
            {squirrel.squirrelUUID}.
          </p>
        </div>
      </div>

      <section className="mx-auto mt-14 max-w-3xl" aria-labelledby="notes-heading">
        <h2 id="notes-heading" className="display border-b-2 border-ink pb-2 text-5xl">
          Field notes ({notes.length})
        </h2>

        {user ? (
          <form onSubmit={handleSubmit} className="mt-5">
            <label htmlFor="note" className="caps">
              Add a note as {user.username}
            </label>
            <textarea
              id="note"
              className="field mt-2"
              rows={3}
              maxLength={MAX_NOTE_LENGTH}
              placeholder={`Seen ${squirrel.squirrelName} lately? Tell the other sighters.`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="mt-2 flex items-center justify-between gap-4">
              <span className="text-sm text-ink-soft">
                {note.length}/{MAX_NOTE_LENGTH}
              </span>
              <button type="submit" className="btn btn-primary" disabled={saving || !note.trim()}>
                {saving ? 'Filing...' : 'File note'}
              </button>
            </div>
            {noteError && (
              <p className="notice mt-3" role="alert">
                {noteError}
              </p>
            )}
          </form>
        ) : (
          <p className="mt-5">
            <Link to="/login" className="link">
              Log in
            </Link>{' '}
            to add a field note.
          </p>
        )}

        {notes.length === 0 ? (
          <p className="mt-6 text-ink-soft">No notes yet. Be the first to file one.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {notes.map((n) => (
              <li key={n._id} className="sheet px-4 py-3">
                <p className="whitespace-pre-wrap break-words">{n.textContent}</p>
                <p className="caps mt-2 text-ink-soft">
                  {n.username || 'Anonymous sighter'}
                  {n.createdAt && ` · ${formatDate(n.createdAt.slice(0, 10))}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default Profile;
