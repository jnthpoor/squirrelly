import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import errorGif from '@/assets/squirrel-error.gif';

export default function ErrorPage() {
  const error = useRouteError();
  console.error(error);

  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div id="error-page" className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="caps">{notFound ? 'Error 404' : 'Something went wrong'}</p>
      <h1 className="display mt-2 text-8xl">{notFound ? 'Off the map' : 'Nuts.'}</h1>
      <div className="dots my-6" aria-hidden="true" />
      <img src={errorGif} alt="" className="sheet mx-auto max-h-64" />
      <p className="mt-6 text-lg">
        {notFound
          ? 'No sighter has ever logged this page.'
          : 'An unexpected error got in the way. It is us, not you.'}
      </p>
      <Link to="/" className="btn btn-primary mt-6">
        Back to the roster
      </Link>
    </div>
  );
}
