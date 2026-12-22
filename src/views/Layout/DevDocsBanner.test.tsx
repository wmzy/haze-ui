import { render, screen } from '@testing-library/react';

import DevDocsBanner from './DevDocsBanner';

vi.mock('@/views/i18n', () => ({
  useSiteLocale: () => ({
    locale: 'en',
    setLocale: vi.fn(),
    t: {
      chrome: {
        devDocsBanner: 'MOCK_DEV_BANNER',
        devDocsBannerStableLink: 'MOCK_STABLE_LINK',
      },
    },
  }),
}));

describe('DevDocsBanner', () => {
  it('renders the dev-docs notice with a link to the stable docs', () => {
    render(<DevDocsBanner />);
    expect(screen.getByText('MOCK_DEV_BANNER')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'MOCK_STABLE_LINK' });
    expect(link).toHaveAttribute('href', '/');
  });

  it('is exposed to assistive tech as a note', () => {
    render(<DevDocsBanner />);
    expect(screen.getByRole('note')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(<DevDocsBanner />);
    const { axe } = await import('jest-axe');
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
