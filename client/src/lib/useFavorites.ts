import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { GET_USER_FAVORITES } from '@/utils/queries';
import { ADD_FAV_SQUIRREL } from '@/utils/mutations';
import { getSessionUser } from '@/lib/session';
import type { Squirrel } from '@/lib/squirrels';

/**
 * The signed-in user's favorite squirrels, plus a toggle.
 * The heart flips immediately and the server catches up behind it.
 * Signed-out visitors are sent to the login page instead.
 */
export const useFavorites = () => {
  const navigate = useNavigate();
  const username = getSessionUser()?.username ?? '';

  const { data, loading, error } = useQuery(GET_USER_FAVORITES, {
    variables: { username },
    skip: !username,
  });
  const [mutate] = useMutation(ADD_FAV_SQUIRREL, {
    refetchQueries: [{ query: GET_USER_FAVORITES, variables: { username } }],
    awaitRefetchQueries: true,
  });

  // Pending toggles, shown before the server confirms them.
  const [pending, setPending] = useState<Record<string, boolean>>({});

  const favorites: Squirrel[] = useMemo(() => data?.getUserFavorites ?? [], [data]);

  const ids = useMemo(() => {
    const set = new Set(favorites.map((s) => s.squirrelUUID));
    for (const [id, on] of Object.entries(pending)) {
      if (on) set.add(id);
      else set.delete(id);
    }
    return set;
  }, [favorites, pending]);

  const toggle = useCallback(
    async (squirrelUUID: string) => {
      if (!username) {
        navigate('/login');
        return;
      }
      setPending((p) => ({ ...p, [squirrelUUID]: !ids.has(squirrelUUID) }));
      try {
        await mutate({ variables: { username, squirrelUUID } });
      } catch (err) {
        console.error('Could not update favorites', err);
      } finally {
        setPending((p) => {
          const next = { ...p };
          delete next[squirrelUUID];
          return next;
        });
      }
    },
    [username, ids, mutate, navigate]
  );

  return { ids, favorites, toggle, loading, error, signedIn: Boolean(username) };
};
