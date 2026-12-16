import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t-2 border-ink">
      <div className="mx-auto max-w-6xl px-4 py-8 text-center">
        <div className="dots mb-4" aria-hidden="true" />
        <p className="caps">Squirrelly · Central Park, New York</p>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-soft">
          Sightings come from the 2018 Central Park Squirrel Census, published on{' '}
          <a
            className="link"
            href="https://data.cityofnewyork.us/Environment/2018-Central-Park-Squirrel-Census-Squirrel-Data/vfnx-vebw"
            target="_blank"
            rel="noreferrer"
          >
            NYC Open Data
          </a>
          . Squirrelly is a fan project and is not affiliated with{' '}
          <a className="link" href="https://www.thesquirrelcensus.com" target="_blank" rel="noreferrer">
            The Squirrel Census
          </a>
          . Names and photos are ours, not the census's.
        </p>
        <p className="mt-4 text-sm">
          <Link className="link" to="/about">
            About
          </Link>{' '}
          · &copy; {new Date().getFullYear()} Squirrelly
        </p>
      </div>
    </footer>
  );
};

export default Footer;
