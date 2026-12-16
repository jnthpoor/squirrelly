import { Link } from 'react-router-dom';
import squirrelGif from '@/assets/funny-squirrel.gif';

const About: React.FC = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="caps text-center">About</p>
      <h1 className="display mt-2 text-center text-7xl sm:text-8xl">Every squirrel counts</h1>
      <div className="dots my-6" aria-hidden="true" />

      <figure className="sheet photo-frame mx-auto max-w-xl overflow-hidden">
        <img src={squirrelGif} alt="A squirrel mid-antic" className="photo w-full" />
      </figure>

      <div className="mt-8 space-y-5 text-lg">
        <p>
          Squirrelly is a field guide to the squirrels of Central Park. Browse the roster, find a squirrel on the map,
          keep a list of favorites, and leave field notes for other sighters.
        </p>

        <h2 className="display pt-4 text-5xl">Where the data comes from</h2>
        <p>
          In October 2018, volunteers with{' '}
          <a className="link" href="https://www.thesquirrelcensus.com" target="_blank" rel="noreferrer">
            The Squirrel Census
          </a>{' '}
          walked Central Park hectare by hectare and wrote down every squirrel they saw: its fur, what it was doing,
          the sounds it made, and how it felt about people. The results are public on{' '}
          <a
            className="link"
            href="https://data.cityofnewyork.us/Environment/2018-Central-Park-Squirrel-Census-Squirrel-Data/vfnx-vebw"
            target="_blank"
            rel="noreferrer"
          >
            NYC Open Data
          </a>
          , and that is what you see here.
        </p>

        <h2 className="display pt-4 text-5xl">What we added</h2>
        <p>
          The census gave each squirrel a number, not a name. We gave each one a nickname, and it stays the same every
          time you visit. The census also took notes rather than photographs, so the pictures are stand-ins. Everything
          else on a field report is exactly what a sighter recorded.
        </p>
        <p className="text-base text-ink-soft">
          Squirrelly is a fan project. It is not affiliated with or endorsed by The Squirrel Census.
        </p>
      </div>

      <p className="mt-10 text-center">
        <Link to="/" className="btn btn-primary">
          Meet the squirrels
        </Link>
      </p>
    </div>
  );
};

export default About;
