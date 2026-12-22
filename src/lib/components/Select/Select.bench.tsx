import { act, fireEvent, render } from '@testing-library/react';

import { describe, it } from 'vitest';

import Select from './Select';


const OPTIONS = Array.from({ length: 50 }, (_, index) => ({
  value: `opt-${index}`,
  label: `Option ${index}`,
}));

describe('Select benchmarks', () => {
  it('toggles the floating panel open and closed', async ({ bench }) => {
    const { getByRole, unmount } = render(
      <Select multiple options={OPTIONS} aria-label='bench' />
    );
    const trigger = getByRole('combobox');

    await bench('open + close cycle (50 options)', () => {
      act(() => {
        fireEvent.click(trigger);
        fireEvent.click(trigger);
      });
    }).run();

    unmount();
  });
});
