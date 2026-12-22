import type { Route } from '@native-router/react';

import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, View } from '@native-router/react';

import ApiReference from './index';


function renderPage(componentId: string) {
  const routes = [
    {
      path: '/api/:componentId',
      component: () => Promise.resolve({ default: ApiReference }),
    },
    {
      path: '/components/:name',
      component: () => Promise.resolve({ default: () => null }),
    },
    {
      path: '/guides/a11y-contracts',
      component: () => Promise.resolve({ default: () => null }),
    },
  ] as Route[];
  return render(
    <MemoryRouter routes={routes} initialEntries={[`/api/${componentId}`]}>
      <View />
    </MemoryRouter>
  );
}

describe('ApiReference page', () => {
  it('renders the Button reference from the checked-in generated data', async () => {
    renderPage('button');

    expect(
      await screen.findByRole('heading', { name: 'Button API', level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Button demo/ })).toHaveAttribute(
      'href',
      '/components/button'
    );

    expect(screen.getByText(/buttonSizes/)).toBeInTheDocument();
    expect(screen.getByText(/haze-ui\/css\/button\.css/)).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'ButtonProps', level: 3 })
    ).toBeInTheDocument();
    expect(screen.getAllByText('variant').length).toBeGreaterThan(0);
    expect(screen.getAllByText("'solid'").length).toBeGreaterThan(0);

    expect(screen.getAllByText('--haze-color-primary').length).toBeGreaterThan(
      0
    );

    expect(document.title).toBe('Button API — Haze UI');
  });

  it('renders the a11y contract chips and test count', async () => {
    renderPage('button');

    const a11ySection = (
      await screen.findByRole('heading', { name: 'Accessibility' })
    ).closest('div');
    expect(a11ySection).not.toBeNull();
    const scope = within(a11ySection!);

    expect(scope.getByText('button')).toBeInTheDocument();
    expect(scope.getByText('link')).toBeInTheDocument();
    expect(scope.getByText('aria-busy')).toBeInTheDocument();
    expect(scope.getByText(/Enforced by 30 tests/)).toBeInTheDocument();
    expect(
      scope.getByRole('link', { name: /contracts page/ })
    ).toHaveAttribute('href', '/guides/a11y-contracts');
  });

  it('degrades gracefully for a route without a props index entry', async () => {
    renderPage('form');

    expect(
      await screen.findByRole('heading', { name: 'Form API', level: 1 })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no entry in the generated props index/)
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Form demo/ })).toHaveAttribute(
      'href',
      '/components/form'
    );
    expect(document.title).toBe('Form API — Haze UI');
  });

  it('labels the space key as Space like the contracts page', async () => {
    renderPage('tree');

    await screen.findByRole('heading', { name: 'Tree API', level: 1 });
    expect(screen.getAllByText('Space').length).toBeGreaterThan(0);
    expect(screen.getAllByText('ArrowRight').length).toBeGreaterThan(0);
  });

  it('falls back to 404 for an unknown componentId', async () => {
    renderPage('does-not-exist');

    expect(
      await screen.findByRole('heading', {
        name: 'Component not found: does-not-exist',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No component lives at this URL/)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Back to all components' })
    ).toHaveAttribute('href', '/components');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
