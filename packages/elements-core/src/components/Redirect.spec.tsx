import { act, render, screen } from '@testing-library/react';
import * as React from 'react';
import { BrowserRouter, MemoryRouter, useLocation, useNavigate } from 'react-router';

import { RecordNavigationCommits } from '../context/NavigationCommit';
import { Redirect } from './Redirect';

const Location = () => <div data-testid="location">{useLocation().pathname}</div>;

describe('Redirect', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('redirects like Navigate inside a memory router', () => {
    render(
      <MemoryRouter initialEntries={['/old']}>
        <RecordNavigationCommits>
          <Location />
          <Redirect to="/new" replace />
        </RecordNavigationCommits>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('location')).toHaveTextContent('/new');
  });

  it('redirects like Navigate inside a browser router', () => {
    render(
      <BrowserRouter>
        <RecordNavigationCommits>
          <Location />
          <Redirect to="/first" replace />
        </RecordNavigationCommits>
      </BrowserRouter>,
    );

    expect(screen.getByTestId('location')).toHaveTextContent('/first');
    expect(window.location.pathname).toBe('/first');
  });

  it('does not redirect while the browser URL is ahead of the router', () => {
    let navigate: (to: string) => void = () => {};
    let setRedirecting: (value: boolean) => void = () => {};
    const App = () => {
      const [redirecting, setState] = React.useState(false);
      navigate = useNavigate();
      setRedirecting = setState;
      return redirecting ? <Redirect to="/first" replace /> : null;
    };

    render(
      <BrowserRouter>
        <RecordNavigationCommits>
          <Location />
          <App />
        </RecordNavigationCommits>
      </BrowserRouter>,
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/');

    // a navigation is in flight: the URL has changed, the router has not committed it yet
    act(() => window.history.pushState(null, '', '/elsewhere'));
    act(() => setRedirecting(true));

    expect(screen.getByTestId('location')).toHaveTextContent('/');
    expect(window.location.pathname).toBe('/elsewhere');

    // once the router commits a location that matches the URL, redirects work again
    act(() => navigate('/elsewhere'));
    act(() => setRedirecting(false));
    act(() => setRedirecting(true));

    expect(screen.getByTestId('location')).toHaveTextContent('/first');
  });
});
