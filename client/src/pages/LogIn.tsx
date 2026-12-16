import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { LOGIN } from '@/utils/mutations';
import { signIn } from '@/lib/session';

const LogIn: React.FC = () => {
  const [login, { loading }] = useMutation(LOGIN);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please fill out both fields.');
      return;
    }
    setError('');

    try {
      const { data } = await login({ variables: { email: email.trim(), password } });
      signIn(data.login);
      navigate('/user');
    } catch (err) {
      console.error('Error signing in:', err);
      setError('That email and password do not match an account.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="sheet p-8">
        <p className="caps text-center">Sighters only</p>
        <h1 className="display mt-2 text-center text-6xl">Welcome back</h1>
        <div className="dots my-5" aria-hidden="true" />
        <form onSubmit={handleSignIn} className="space-y-4" noValidate>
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
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field mt-1"
            />
          </div>
          {error && (
            <p className="notice" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Checking...' : 'Log in'}
          </button>
          <p className="text-center text-sm">
            New here?{' '}
            <Link to="/signup" className="link">
              Become a sighter
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default LogIn;
