import type { Route } from '@native-router/react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { MemoryRouter } from '@native-router/react';

import sizeReportJson from '@/generated/size-report.json';

import { COMPONENT_GROUPS } from '@/views/Layout/component-groups';

import Home from './index';

const componentCount = COMPONENT_GROUPS.reduce(
  (sum, group) => sum + group.items.length,
  0
);

const formatBytes = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} kB`;

const routes = [
  { path: '/', component: () => Promise.resolve({ default: () => null }) },
  { path: '/getting-started', component: () => Promise.resolve({ default: () => null }) },
  { path: '/components', component: () => Promise.resolve({ default: () => null }) },
] as Route[];

function renderHome() {
  return render(
    <MemoryRouter routes={routes} initialEntries={['/']}>
      <Home />
    </MemoryRouter>
  );
}

function stubClipboard(writeText: (text: string) => Promise<void>) {
  const fn = vi.fn(writeText);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: fn },
    configurable: true,
  });
  return {
    fn,
    restore: () => {
      Reflect.deleteProperty(navigator, 'clipboard');
    },
  };
}

describe('Home', () => {
  it('renders the hero with the live component count', () => {
    renderHome();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Build faster with Haze UI' })
    ).toBeInTheDocument();
    expect(screen.getByText(`${componentCount}+ Components`)).toBeInTheDocument();
    expect(screen.getByText(/production-ready components/)).toBeInTheDocument();
    expect(screen.queryByText(/33\+/)).not.toBeInTheDocument();
    expect(screen.queryByText(/32KB/)).not.toBeInTheDocument();
  });

  it('pins the four hard differentiators on the feature grid', () => {
    renderHome();
    expect(screen.getByText('Native Popover Overlays')).toBeInTheDocument();
    expect(screen.getByText(/CSS anchor positioning/)).toBeInTheDocument();
    expect(screen.getByText('VoiceOver CI Gate')).toBeInTheDocument();
    expect(screen.getByText(/macOS CI/)).toBeInTheDocument();
    expect(screen.getByText(/Control<T> \| T/)).toBeInTheDocument();
    expect(screen.getByText(/defaultValue twin API/)).toBeInTheDocument();
    expect(screen.getByText(/npx haze-ui-mcp/)).toBeInTheDocument();
    expect(screen.getByText(/llms\.txt/)).toBeInTheDocument();
  });

  it('renders four stat cards sourced from props.json and size-report.json', () => {
    renderHome();
    expect(screen.getByText(String(componentCount))).toBeInTheDocument();
    expect(
      screen.getByText(formatBytes(sizeReportJson.aggregate.cssGzipBytes))
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `CSS full bundle \u00b7 ${formatBytes(sizeReportJson.aggregate.cssBytes)} raw`
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Runtime JS for styles')).toBeInTheDocument();
    expect(screen.getByText('Built-in themes')).toBeInTheDocument();
  });

  it('copies the install command and flashes a Copied confirmation', async () => {
    const user = userEvent.setup();
    const clipboard = stubClipboard(() => Promise.resolve());
    try {
      renderHome();
      await user.click(screen.getByRole('button', { name: 'Copy install command' }));
      expect(clipboard.fn).toHaveBeenCalledWith('pnpm add haze-ui');
      expect(await screen.findByText('Copied')).toBeInTheDocument();
    } finally {
      clipboard.restore();
    }
  });

  it('renders the live component wall with 8+ interactive components', () => {
    renderHome();
    expect(
      screen.getByRole('heading', { name: 'Real components, not screenshots' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Notifications' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Opacity' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Week' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Email address' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Demo pages' })).toBeInTheDocument();
  });

  it('drives the Switch from outside through its control', async () => {
    const user = userEvent.setup();
    renderHome();
    const sw = screen.getByRole('switch', { name: 'Notifications' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(sw).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('On')).toBeInTheDocument();
  });
});
