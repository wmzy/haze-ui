import type {Route} from '@native-router/react';

import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from '@native-router/react';

import contracts from '@/generated/a11y-contracts.json';
import {COMPONENT_GROUPS} from '@/views/Layout/component-groups';

import A11yContracts from './index';


const routes = [
  {
    path: '/guides/a11y-contracts',
    component: () => Promise.resolve({default: () => null}),
  },
  {
    path: '/components/:name',
    component: () => Promise.resolve({default: () => null}),
  },
] as Route[];

function renderPage() {
  return render(
    <MemoryRouter routes={routes} initialEntries={['/guides/a11y-contracts']}>
      <A11yContracts />
    </MemoryRouter>
  );
}

const TOTAL_COMPONENTS = COMPONENT_GROUPS.reduce(
  (sum, group) => sum + group.items.length,
  0
);

describe('A11yContracts guide page', () => {
  it('renders one row per sidebar component, grouped', () => {
    const {container} = renderPage();

    const dataRows = container.querySelectorAll('tbody tr');
    expect(dataRows).toHaveLength(TOTAL_COMPONENTS);

    for (const group of COMPONENT_GROUPS) {
      expect(
        screen.getByRole('heading', {name: new RegExp(`^${group.group}`)})
      ).toBeInTheDocument();
    }
  });

  it('links every component to its demo route', () => {
    renderPage();

    const dialogLink = screen.getByRole('link', {name: 'Dialog'});
    expect(dialogLink).toHaveAttribute('href', '/components/dialog');
    expect(screen.getByRole('link', {name: 'StreamingText'})).toHaveAttribute(
      'href',
      '/components/streaming-text'
    );
  });

  it('shows extracted contract values and — for uncovered facets', () => {
    renderPage();

    const treeRow = screen.getByRole('link', {name: 'Tree'}).closest('tr');
    expect(treeRow).not.toBeNull();
    expect(treeRow!).toHaveTextContent('treeitem');
    expect(treeRow!).toHaveTextContent('aria-expanded');
    expect(treeRow!).toHaveTextContent('ArrowRight');
    expect(treeRow!).toHaveTextContent('Space');

    const badgeRow = screen.getByRole('link', {name: 'Badge'}).closest('tr');
    expect(badgeRow).not.toBeNull();
    expect(badgeRow!.querySelectorAll('td')[1]!).toHaveTextContent('—');
    expect(badgeRow!.querySelectorAll('td')[2]!).toHaveTextContent('—');
    expect(badgeRow!.querySelectorAll('td')[3]!).toHaveTextContent('—');
  });

  it('filters by component, role and key', async () => {
    const user = userEvent.setup();
    const {container} = renderPage();

    const input = screen.getByRole('textbox', {name: 'Filter contracts'});
    const dataRows = () => container.querySelectorAll('tbody tr');

    await user.type(input, 'treeitem');
    expect(dataRows()).toHaveLength(2);
    expect(screen.getByRole('link', {name: 'Tree'})).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'TreeSelect'})).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'ArrowLeft');
    const leftCount = contracts.components.filter((c) =>
      c.keys.includes('ArrowLeft')
    ).length;
    expect(dataRows()).toHaveLength(leftCount);

    await user.clear(input);
    await user.type(input, 'Switch');
    expect(dataRows()).toHaveLength(1);

    await user.clear(input);
    expect(dataRows()).toHaveLength(TOTAL_COMPONENTS);
  });

  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup();
    const {container} = renderPage();

    await user.type(
      screen.getByRole('textbox', {name: 'Filter contracts'}),
      'zzzz-nothing'
    );

    expect(container.querySelector('tbody tr')).toBeNull();
    expect(screen.getByText(/no components match/i)).toBeInTheDocument();
  });
});
