import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import VersionSwitcher from './VersionSwitcher';

const { channelState, defaultEntries, manifestState } = vi.hoisted(() => {
  type Entry = { version: string; url: string };
  const channelState: { channel: 'stable' | 'dev'; version: string } = {
    channel: 'stable',
    version: 'v9.9.9',
  };
  const defaultEntries: Entry[] = [
    { version: 'v2.0.0', url: '#latest' },
    { version: 'v9.9.9', url: '#v9-9-9' },
    { version: 'v1.8.0', url: '#v1-8-0' },
    { version: 'dev', url: '#dev' },
  ];
  const manifestState: { latest: string; entries: typeof defaultEntries } = {
    latest: 'v2.0.0',
    entries: defaultEntries,
  };
  return { channelState, defaultEntries, manifestState };
});

vi.mock('@/views/version-info', () => ({
  get versionInfo() {
    return {
      version: channelState.version,
      gitTag: channelState.version,
      commit: 'abc1234',
      buildDate: null,
      channel: channelState.channel,
    };
  },
}));

vi.mock('@/generated/versions.json', () => ({
  get default() {
    return manifestState;
  },
}));

vi.mock('@/views/i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/views/i18n')>();
  return {
    ...actual,
    useSiteLocale: () => {
      const base = actual.useSiteLocale();
      return {
        ...base,
        t: {
          ...base.t,
          chrome: { ...base.t.chrome, version: 'Version' },
        },
      };
    },
  };
});

function renderSwitcher() {
  return render(<VersionSwitcher />);
}

function resetHash() {
  window.history.replaceState(null, '', window.location.pathname);
}

describe('VersionSwitcher (stable channel)', () => {
  beforeEach(() => {
    channelState.channel = 'stable';
    channelState.version = 'v9.9.9';
    manifestState.entries = [...defaultEntries];
    resetHash();
  });

  it('renders a Version-labeled select listing the manifest entries', () => {
    renderSwitcher();
    expect(
      screen.getByRole('combobox', { name: 'Version' })
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('option').map((option) => option.textContent)
    ).toEqual(['v2.0.0', 'v9.9.9', 'v1.8.0', 'dev']);
  });

  it('selects the current stable version', () => {
    renderSwitcher();
    expect(screen.getByRole('combobox')).toHaveValue('v9.9.9');
  });

  it('navigates to the chosen entry url on selection', async () => {
    const user = userEvent.setup();
    renderSwitcher();
    await user.selectOptions(screen.getByRole('combobox'), 'dev');
    expect(window.location.hash).toBe('#dev');
    await user.selectOptions(screen.getByRole('combobox'), 'v1.8.0');
    expect(window.location.hash).toBe('#v1-8-0');
  });

  it('keeps the page when re-selecting the current version', async () => {
    const user = userEvent.setup();
    renderSwitcher();
    await user.selectOptions(screen.getByRole('combobox'), 'v9.9.9');
    expect(window.location.hash).toBe('');
  });

  it('is keyboard reachable', async () => {
    const user = userEvent.setup();
    renderSwitcher();
    await user.tab();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('has no axe violations', async () => {
    const { container } = renderSwitcher();
    const { axe } = await import('jest-axe');
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});

describe('VersionSwitcher (dev channel)', () => {
  beforeEach(() => {
    channelState.channel = 'dev';
    manifestState.entries = [...defaultEntries];
    resetHash();
  });

  it('selects the dev entry', () => {
    renderSwitcher();
    expect(screen.getByRole('combobox')).toHaveValue('dev');
  });

  it('navigates from dev docs to an archived snapshot', async () => {
    const user = userEvent.setup();
    renderSwitcher();
    await user.selectOptions(screen.getByRole('combobox'), 'v1.8.0');
    expect(window.location.hash).toBe('#v1-8-0');
  });

  it('has no axe violations', async () => {
    const { container } = renderSwitcher();
    const { axe } = await import('jest-axe');
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});

describe('VersionSwitcher (current version missing from manifest)', () => {
  beforeEach(() => {
    channelState.channel = 'stable';
    channelState.version = 'v9.9.9';
    manifestState.entries = [
      { version: 'v2.0.0', url: '#latest' },
      { version: 'dev', url: '#dev' },
    ];
    resetHash();
  });

  it('prepends the current version pointing at the current page', () => {
    renderSwitcher();
    expect(screen.getByRole('combobox')).toHaveValue('v9.9.9');
    expect(
      screen.getByRole('option', { name: 'v9.9.9' })
    ).toBeInTheDocument();
  });

  it('still offers navigation to the listed versions', async () => {
    const user = userEvent.setup();
    renderSwitcher();
    await user.selectOptions(screen.getByRole('combobox'), 'v2.0.0');
    expect(window.location.hash).toBe('#latest');
  });

  it('has no axe violations', async () => {
    const { container } = renderSwitcher();
    const { axe } = await import('jest-axe');
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
