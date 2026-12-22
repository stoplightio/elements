import * as React from 'react';
import { Navigate, NavigateProps } from 'react-router';

import { useIsNavigationPending } from '../hooks/useIsNavigationPending';

/**
 * `Navigate` from React Router, except that it does nothing while another navigation is already in flight.
 *
 * Use it for the redirects a component renders on its own initiative, such as the redirect to the first node of an
 * API: if the app that hosts Elements navigates away while that component is still loading, the redirect must not
 * override the user's choice. See `useIsNavigationPending`.
 */
export const Redirect = (props: NavigateProps): React.JSX.Element | null => {
  const navigationPending = useIsNavigationPending();

  return navigationPending ? null : <Navigate {...props} />;
};
