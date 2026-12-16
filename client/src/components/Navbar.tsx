import { Link, NavLink, useNavigate } from 'react-router-dom';
import squirrelIcon from '@/assets/squirrel.svg';
import { getSessionUser, signOut } from '@/lib/session';

const navLink = ({ isActive }: { isActive: boolean }) =>
  `caps px-1 py-1 border-b-2 ${isActive ? 'border-ink' : 'border-transparent hover:border-ink'}`;

/** The masthead: a notice strip, the wordmark, and the navigation row. */
const Navbar: React.FC = () => {
  const user = getSessionUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <header>
      <p className="caps bg-ink px-4 py-2 text-center text-paper">
        Data from the 2018 Central Park Squirrel Census · October 6 to 20, 2018
      </p>

      <div className="mx-auto max-w-6xl px-4 pt-8 text-center">
        <Link to="/" className="inline-flex items-center gap-3 sm:gap-5" aria-label="Squirrelly home">
          <img src={squirrelIcon} alt="" className="h-14 w-14 sm:h-20 sm:w-20" />
          <span className="display text-7xl sm:text-9xl">Squirrelly</span>
        </Link>
        <p className="caps mt-3 !text-[0.8rem] sm:!text-sm">A field guide to the squirrels of Central Park</p>
        <div className="dots mt-4" aria-hidden="true" />
      </div>

      <div className="mx-auto mt-5 max-w-6xl px-4">
      <nav
        aria-label="Main"
        className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 border-y-2 border-ink py-3"
      >
        <NavLink to="/" end className={navLink}>
          The Roster
        </NavLink>
        <NavLink to="/about" className={navLink}>
          About
        </NavLink>
        {user ? (
          <>
            <NavLink to="/user" className={navLink}>
              My Favorites
            </NavLink>
            <button type="button" onClick={handleLogout} className={`${navLink({ isActive: false })} cursor-pointer`}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={navLink}>
              Log in
            </NavLink>
            <NavLink to="/signup" className={navLink}>
              Become a sighter
            </NavLink>
          </>
        )}
      </nav>
      </div>
    </header>
  );
};

export default Navbar;
