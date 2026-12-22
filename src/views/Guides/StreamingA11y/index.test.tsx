import {render, screen} from '@testing-library/react';

import StreamingA11yGuide from './index';


describe('StreamingA11y guide page', () => {
  it('renders the three transient-state pattern sections with code and components', () => {
    render(<StreamingA11yGuide />);

    expect(
      screen.getByRole('heading', {
        name: /interruption tiers: status vs alert \(toast\)/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /async option loading: busy, never a lie/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {name: /lazy tree nodes: busy at the node/i})
    ).toBeInTheDocument();

    expect(screen.getAllByText(/danger/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/not here yet/i)).toBeInTheDocument();
    expect(screen.getByText(/aria-required-children/i)).toBeInTheDocument();
  });

  it('keeps the streaming announcement sections from the first revision', () => {
    render(<StreamingA11yGuide />);

    expect(
      screen.getByRole('heading', {name: /why streaming output is silent/i})
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {name: /the haze pattern/i})
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {name: /rolling your own/i})
    ).toBeInTheDocument();
  });
});
