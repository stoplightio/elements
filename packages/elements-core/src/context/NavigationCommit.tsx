import * as React from 'react';
import { useLocation } from 'react-router';

/**
 * The browser URL as it was when the router last committed a location, `null` when unknown.
 *
 * React Router 7+ applies a navigation to the router state inside a React transition: the browser URL changes at
 * once, while the components see the new location only when the transition has rendered. Until then, the components
 * of the old location stay mounted. A navigation they start in the meantime (a redirect to the first node, for
 * example) supersedes the one in flight, and the user ends up somewhere else than where they clicked.
 * Comparing the browser URL with the one recorded here tells whether such a navigation is in flight.
 */
export const UrlAtCommitContext = React.createContext<string | null>(null);

/** Records the browser URL whenever the router commits a location. Render it inside the router. */
export const RecordNavigationCommits = ({ children }: { children: React.ReactNode }): React.JSX.Element => {
  const location = useLocation();
  const [urlAtCommit, setUrlAtCommit] = React.useState<string | null>(null);

  React.useEffect(() => {
    setUrlAtCommit(window.location.href);
  }, [location]);

  return <UrlAtCommitContext.Provider value={urlAtCommit}>{children}</UrlAtCommitContext.Provider>;
};
