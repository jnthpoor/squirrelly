import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { ADD_USER } from '@/utils/mutations';
import { signIn } from '@/lib/session';

const MIN_PASSWORD_LENGTH = 8;

const SignUp: React.FC = () => {
  const [addUser, { loading }] = useMutation(ADD_USER);

  const [username, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !email.trim() || !password) {
      setError('Please fill out your name, email, and a password.');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Your password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    setError('');

    try {
      const { data } = await addUser({
        variables: { username: username.trim(), email: email.trim(), password, bio: bio.trim() },
      });
      // A new sighter is signed in right away.
      signIn(data.createUser);
      navigate('/user');
    } catch (err) {
      console.error('Error signing up:', err);
      const message = err instanceof Error ? err.message : '';
      setError(
        message.includes('already registered')
          ? 'That name or email is already registered. Try logging in.'
          : 'We could not create your account. Please check your details and try again.'
      );
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="sheet p-8">
        <p className="caps text-center">Join the count</p>
        <h1 className="display mt-2 text-center text-6xl">Become a sighter</h1>
        <div className="dots my-5" aria-hidden="true" />
        <form onSubmit={handleSignUp} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="caps">
              Sighter name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setName(e.target.value)}
              className="field mt-1"
            />
          </div>
          <div>
            <label htmlFor="email" className="caps">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field mt-1"
            />
          </div>
          <div>
            <label htmlFor="password" className="caps">
              Password (at least {MIN_PASSWORD_LENGTH} characters)
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field mt-1"
            />
          </div>
          <div>
            <label htmlFor="bio" className="caps">
              About you (optional)
            </label>
            <textarea
              id="bio"
              rows={3}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What I like most about squirrels is..."
              className="field mt-1"
            />
          </div>
          {error && (
            <p className="notice" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Registering...' : 'Sign up'}
          </button>
          <p className="text-center text-sm">
            Already a sighter?{' '}
            <Link to="/login" className="link">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
