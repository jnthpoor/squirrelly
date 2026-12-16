export interface SessionUser {
  username: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
}

const PROFILE_KEY = 'userProfile';
const TOKEN_KEY = 'loginToken';

/** The signed-in user, or null. Passwords are never kept in the browser. */
export const getSessionUser = (): SessionUser | null => {
  if (!localStorage.getItem(TOKEN_KEY)) return null;
  try {
    const stored = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null');
    if (!stored?.username) return null;
    if ('password' in stored) {
      // Older versions of the app saved the password here. Remove it.
      delete stored.password;
      localStorage.setItem(PROFILE_KEY, JSON.stringify(stored));
    }
    return stored as SessionUser;
  } catch {
    return null;
  }
};

export const signIn = (user: SessionUser): void => {
  // Keep an avatar picked earlier on this device for the same account.
  let avatarUrl = user.avatarUrl;
  try {
    const previous = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null');
    if (!avatarUrl && previous?.username === user.username) avatarUrl = previous.avatarUrl;
  } catch {
    // Nothing usable stored. Start fresh.
  }
  const { username, email, bio } = user;
  localStorage.setItem(PROFILE_KEY, JSON.stringify({ username, email, bio, avatarUrl }));
  localStorage.setItem(TOKEN_KEY, 'signed-in');
};

export const updateSessionUser = (changes: Partial<SessionUser>): SessionUser | null => {
  const current = getSessionUser();
  if (!current) return null;
  const next = { ...current, ...changes };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
  return next;
};

export const signOut = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};
