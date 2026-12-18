import * as React from 'react';
import { useHref, useLocation } from 'react-router';

import { UrlAtCommitContext } from '../context/NavigationCommit';

/**
 * Whether the browser URL has moved ahead of the location the router has committed, see `UrlAtCommitContext`.
 *
 * A navigation is in flight when the URL has changed since the router last committed a location, and no longer
 * shows that location. Routers without a browser URL (memory, static) never change it, so this is always `false`
 * for them, and so it is without a `RecordNavigationCommits` above.
 */
export function useIsNavigationPending(): boolean {
  const urlAtCommit = React.useContext(UrlAtCommitContext);
  const location = useLocation();
  const committedHref = useHref({ pathname: location.pathname, search: location.search, hash: location.hash });

  if (typeof window === 'undefined' || urlAtCommit === null) return false;
  if (window.location.href === urlAtCommit) return false;

  return pathOf(committedHref) !== pathOf(window.location.hash) && pathOf(committedHref) !== window.location.pathname;
}

/** The path of an href, without query and fragment, and without the `#` that a hash router puts in front of it */
const pathOf = (href: string) => href.replace(/^#/, '').split(/[?#]/)[0];
