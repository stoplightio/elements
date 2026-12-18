// must run before anything that reads `process`, see ../../../process-shim.js
import '../../../process-shim';
import '../src/styles.css';

// This file must stay TypeScript: Vite applies the `paths` of tsconfig.json to TypeScript importers only, so from a
// .jsx file `@stoplight/elements-core` would resolve to the package's `dist`, which a fresh checkout doesn't have.
import { PersistenceContextProvider, Styled } from '@stoplight/elements-core';
import { Provider as MosaicProvider, subscribeTheme } from '@stoplight/mosaic';
import type { Decorator } from '@storybook/react';
import * as React from 'react';

import { DevPortalProvider } from '../src/components/DevPortalProvider';

export * from '../../../.storybook/preview';

const ThemeProvider: Decorator = (Story, context) => {
  const theme = context.globals.theme;
  React.useEffect(() => {
    subscribeTheme({ mode: theme === 'dark' ? 'dark' : 'light' });
  }, [theme]);
  return <Story {...context} />;
};

const PersistenceBoundaryDecorator: Decorator = Story => (
  <PersistenceContextProvider>
    <Story />
  </PersistenceContextProvider>
);

const MosaicProviderDecorator: Decorator = Story => (
  <MosaicProvider>
    <Story />
  </MosaicProvider>
);

const DevPortalProviderDecorator: Decorator = (Story, context) => {
  return (
    <DevPortalProvider platformUrl={context.args.platformUrl as string | undefined}>
      <Story />
    </DevPortalProvider>
  );
};

const StyledDecorator: Decorator = Story => (
  <Styled>
    <Story />
  </Styled>
);

export const decorators: Decorator[] = [
  ThemeProvider,
  MosaicProviderDecorator,
  PersistenceBoundaryDecorator,
  DevPortalProviderDecorator,
  StyledDecorator,
];
