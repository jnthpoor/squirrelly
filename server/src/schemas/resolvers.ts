import bcrypt from 'bcryptjs';
import Comments, { IComment } from '../models/comments.js';
import User, { IUser } from '../models/user.js';
import { getAllSquirrels, getSquirrelById, type CensusSquirrel } from '../services/census.js';

const MAX_COMMENT_LENGTH = 500;

const isBcryptHash = (value: string): boolean => /^\$2[aby]\$/.test(value);

const resolvers = {
  Comments: {
    createdAt: (comment: IComment): string | null =>
      comment.createdAt ? new Date(comment.createdAt).toISOString() : null,
  },

  Query: {
    findUser: async (_parent: unknown, { _id }: { _id: string }): Promise<IUser | null> => {
      if (!_id) return null;
      return User.findById(_id).exec();
    },

    // All field notes left on one squirrel, newest first.
    findComments: async (_parent: unknown, { _id }: { _id: string }): Promise<IComment[]> => {
      if (!_id) return [];
      return Comments.find({ squirrelUUID: _id }).sort({ _id: -1 }).exec();
    },

    getSquirrels: async (): Promise<CensusSquirrel[]> => {
      try {
        return await getAllSquirrels();
      } catch (error) {
        console.error('Error getting squirrels', error);
        throw new Error('Failed to get squirrels');
      }
    },

    getUserFavorites: async (
      _parent: unknown,
      { username }: { username: string }
    ): Promise<CensusSquirrel[]> => {
      const user = await User.findOne({ username });
      if (!user) throw new Error('User not found');

      const favorites = new Set(user.favSquirrels ?? []);
      const squirrels = await getAllSquirrels();
      return squirrels.filter((squirrel) => favorites.has(squirrel.squirrelUUID));
    },

    getAllUsers: async () => {
      return await User.find({});
    },

    getSingleSquirrel: async (
      _parent: unknown,
      { _id }: { _id: string }
    ): Promise<CensusSquirrel | null> => {
      try {
        return await getSquirrelById(_id);
      } catch (error) {
        console.error('Error getting squirrel', error);
        throw new Error('Failed to get squirrel');
      }
    },
  },

  Mutation: {
    createUser: async (
      _parent: unknown,
      { username, email, password, bio }: { username: string; email: string; password: string; bio?: string }
    ): Promise<IUser> => {
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters');
      }
      const existing = await User.findOne({ $or: [{ username }, { email }] });
      if (existing) {
        throw new Error('That username or email is already registered');
      }
      const hashed = await bcrypt.hash(password, 10);
      return User.create({ username, email, password: hashed, bio: bio ?? '' });
    },

    login: async (
      _parent: unknown,
      { email, password }: { email: string; password: string }
    ): Promise<IUser> => {
      const user = await User.findOne({ email });
      const invalid = new Error('Invalid email or password');
      if (!user) throw invalid;

      if (isBcryptHash(user.password)) {
        if (!(await bcrypt.compare(password, user.password))) throw invalid;
      } else {
        // Accounts created before passwords were hashed: check once, then upgrade.
        if (user.password !== password) throw invalid;
        user.password = await bcrypt.hash(password, 10);
        await user.save();
      }
      return user;
    },

    // Toggles a squirrel in or out of the user's favorites.
    addFavSquirrels: async (
      _parent: unknown,
      { username, squirrelUUID }: { username: string; squirrelUUID: string }
    ): Promise<IUser> => {
      const user = await User.findOne({ username });
      if (!user) throw new Error('user does not exist');

      user.favSquirrels ||= [];
      if (user.favSquirrels.includes(squirrelUUID)) {
        user.favSquirrels = user.favSquirrels.filter((uuid) => uuid !== squirrelUUID);
      } else {
        user.favSquirrels.push(squirrelUUID);
      }

      await user.save();
      return user;
    },

    addComment: async (
      _parent: unknown,
      { username, squirrelUUID, textContent }: { username: string; squirrelUUID: string; textContent: string }
    ): Promise<IComment> => {
      const trimmed = textContent.trim();
      if (!trimmed) throw new Error('A field note cannot be empty');
      if (trimmed.length > MAX_COMMENT_LENGTH) {
        throw new Error(`A field note can be at most ${MAX_COMMENT_LENGTH} characters`);
      }
      const user = await User.findOne({ username });
      if (!user) throw new Error('user does not exist');

      return Comments.create({ username, squirrelUUID, textContent: trimmed });
    },
  },
};

export default resolvers;
