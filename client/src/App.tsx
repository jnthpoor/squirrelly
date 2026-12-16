import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { ApolloClient, InMemoryCache, ApolloProvider } from '@apollo/client';

const client = new ApolloClient({
  uri: '/graphql',
  cache: new InMemoryCache(),
});

const App: React.FC = () => {
  return (
    <ApolloProvider client={client}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-grow">
          <Outlet />
        </main>
        <Footer />
      </div>
      <ScrollRestoration />
    </ApolloProvider>
  );
};

export default App;
