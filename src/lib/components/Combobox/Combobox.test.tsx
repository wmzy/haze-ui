import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import userEvent from '@testing-library/user-event';
import { useControl } from 'react-use-control';

import Combobox from './Combobox';
import ComboboxGroup from './ComboboxGroup';
import ComboboxOption from './ComboboxOption';

const OPTIONS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

describe('Combobox', () => {
  it('renders a combobox input', () => {
    render(<Combobox options={OPTIONS} placeholder="Search fruit" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search fruit')).toBeInTheDocument();
  });

  it('renders a listbox', () => {
    render(<Combobox options={OPTIONS} />);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('shows options on click', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('does not open on focus alone (pointer-safe open path)', () => {
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    input.focus();
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens with ArrowDown from the closed state', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    input.focus();
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: 'Apple' }).id
    );
  });

  it('toggles the listbox closed on a second click', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('filters options by query', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    await user.type(screen.getByRole('combobox'), 'ban');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByText('Banana')).toBeInTheDocument();
  });

  it('filters large option sets in a deferred render after the input commits', () => {
    let observe = false;
    const readsByInputValue = new Map<string, number>();
    const options = Array.from({ length: 2000 }, (_, index) => {
      const option = { value: `v${index}` };
      Object.defineProperty(option, 'label', {
        enumerable: true,
        get() {
          const value = `Item ${index}`;
          if (!observe) return value;
          const input = document.querySelector<HTMLInputElement>('input');
          const key = input?.value ?? '<none>';
          readsByInputValue.set(key, (readsByInputValue.get(key) ?? 0) + 1);
          return value;
        },
      });
      return option as { value: string; label: string };
    });

    render(<Combobox options={options} />);
    const input = screen.getByRole('combobox');
    const beforeChange = (input as HTMLInputElement).value;
    act(() => {
      fireEvent.click(input);
      observe = true;
      fireEvent.change(input, { target: { value: '1999' } });
    });

    // The urgent input commit lands before useDeferredValue runs the
    // 2,000-item filter: label reads during filtering only happen once the
    // controlled input already holds the new query.
    expect(readsByInputValue.has(beforeChange)).toBe(false);
    expect(readsByInputValue.get('1999') ?? 0).toBeGreaterThanOrEqual(2000);
    expect(input).toHaveValue('1999');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option')).toHaveTextContent('Item 1999');
  });

  it('selects an option on click', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText('Cherry'));
    expect(screen.getByRole('combobox')).toHaveValue('Cherry');
  });

  it('navigates with ArrowDown/ArrowUp and selects with Enter', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}');
    expect(input).toHaveValue('Apple');
  });

  it('points aria-activedescendant at the keyboard-highlighted option', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await user.keyboard('{ArrowDown}');
    const apple = screen.getByRole('option', { name: 'Apple' });
    expect(apple.id).not.toBe('');
    expect(input).toHaveAttribute('aria-activedescendant', apple.id);

    await user.keyboard('{ArrowDown}');
    const banana = screen.getByRole('option', { name: 'Banana' });
    expect(input).toHaveAttribute('aria-activedescendant', banana.id);
  });

  it('clears aria-activedescendant when the listbox closes', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Combobox options={OPTIONS} />
        <button>outside</button>
      </div>
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');
    await user.keyboard('{Escape}');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await user.click(input);
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');
    fireEvent.pointerDown(screen.getByText('outside'));
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });

  it('keeps option ids stable across open/close cycles', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}');
    const appleId = screen.getByRole('option', { name: 'Apple' }).id;
    await user.keyboard('{Escape}');
    await user.click(input);
    expect(screen.getByRole('option', { name: 'Apple' }).id).toBe(appleId);
    expect(input).toHaveAttribute('aria-activedescendant', appleId);
  });

  it('marks the highlighted option aria-selected alongside the selected value', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(input).toHaveValue('Banana');

    await user.click(input);
    expect(
      screen.getByRole('option', { name: 'Banana' })
    ).toHaveAttribute('aria-selected', 'true');

    await user.clear(input);
    await user.keyboard('{ArrowDown}');
    expect(
      screen.getByRole('option', { name: 'Apple' })
    ).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('option', { name: 'Banana' })
    ).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('option', { name: 'Cherry' })
    ).toHaveAttribute('aria-selected', 'false');
  });

  it('exposes set size and position on each option', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    await user.click(screen.getByRole('combobox'));
    screen.getAllByRole('option').forEach((option, i) => {
      expect(option).toHaveAttribute('aria-setsize', '3');
      expect(option).toHaveAttribute('aria-posinset', String(i + 1));
    });
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on outside pointerdown', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Combobox options={OPTIONS} />
        <button>outside</button>
      </div>
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    fireEvent.pointerDown(screen.getByText('outside'));
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('applies className', () => {
    const { container } = render(<Combobox options={OPTIONS} className="custom" />);
    expect(container.firstChild).toHaveClass('custom');
  });

  it('applies classNames on root, input, and option slots', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Combobox
        options={OPTIONS}
        classNames={{ root: 'c-root', input: 'c-input', item: 'c-item' }}
      />
    );
    expect(container.firstChild).toHaveClass('c-root');
    const input = screen.getByRole('combobox');
    expect(input).toHaveClass('c-input');
    await user.click(input);
    for (const opt of screen.getAllByRole('option')) {
      expect(opt).toHaveClass('c-item');
    }
  });

  it('mirrors the animated lifecycle as data-state on the listbox', async () => {
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} />);
    const input = screen.getByRole('combobox');
    const listbox = document.getElementById(input.getAttribute('aria-controls')!)!;
    expect(listbox).toHaveAttribute('data-state', 'closed');
    await user.click(input);
    expect(listbox).toHaveAttribute('data-state', 'open');
    await user.keyboard('{Escape}');
    expect(listbox).toHaveAttribute('data-state', 'closed');
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(<Combobox options={OPTIONS} placeholder="Search fruit" />);
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  it('has no axe violations when the listbox is open', async () => {
    const { axe } = await import('jest-axe');
    const user = userEvent.setup();
    render(<Combobox options={OPTIONS} placeholder="Search fruit" />);
    await user.click(screen.getByRole('combobox'));
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  describe('virtualization', () => {
    const ROW_HEIGHT = 37;

    function makeOptions(count: number) {
      return Array.from({ length: count }, (_, i) => ({
        value: `opt-${i}`,
        label: `Option ${i}`,
      }));
    }

    function giveScrollRange(port: HTMLElement, rows: number) {
      Object.defineProperty(port, 'scrollHeight', {
        value: rows * ROW_HEIGHT,
        configurable: true,
      });
    }

    it('renders the list through VirtualList above the threshold', async () => {
      const user = userEvent.setup();
      render(<Combobox options={makeOptions(30)} virtualThreshold={10} />);
      await user.click(screen.getByRole('combobox'));
      expect(document.querySelector('[data-virtualized]')).not.toBeNull();
      expect(screen.getAllByRole('option').length).toBeLessThan(30);
      expect(screen.getByText('Option 0')).toBeInTheDocument();
    });

    it('virtualizes past the default threshold of 100', async () => {
      const user = userEvent.setup();
      render(<Combobox options={makeOptions(101)} />);
      await user.click(screen.getByRole('combobox'));
      expect(document.querySelector('[data-virtualized]')).not.toBeNull();
      expect(screen.getAllByRole('option').length).toBeLessThan(101);
    });

    it('keeps the plain DOM below the threshold', async () => {
      const user = userEvent.setup();
      render(<Combobox options={makeOptions(15)} virtualThreshold={20} />);
      await user.click(screen.getByRole('combobox'));
      expect(document.querySelector('[data-virtualized]')).toBeNull();
      const listbox = screen.getByRole('listbox');
      expect(screen.getAllByRole('option')).toHaveLength(15);
      expect(listbox.children).toHaveLength(15);
    });

    it('never virtualizes when virtualThreshold is 0', async () => {
      const user = userEvent.setup();
      render(<Combobox options={makeOptions(30)} virtualThreshold={0} />);
      await user.click(screen.getByRole('combobox'));
      expect(document.querySelector('[data-virtualized]')).toBeNull();
      expect(screen.getAllByRole('option')).toHaveLength(30);
    });

    it('scrolls the highlighted row into view while navigating', async () => {
      const user = userEvent.setup();
      render(<Combobox options={makeOptions(30)} virtualThreshold={10} />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
      giveScrollRange(port, 30);

      await user.keyboard('{ArrowDown}'.repeat(12));
      expect(port.scrollTop).toBe(370);
      expect(screen.getByRole('option', { name: 'Option 12' })).toBeInTheDocument();

      await user.keyboard('{ArrowUp}'.repeat(3));
      expect(port.scrollTop).toBe(170);
      expect(screen.getByRole('option', { name: 'Option 9' })).toBeInTheDocument();
    });

    it('scrolls the highlighted row back into view when the listbox reopens', async () => {
      const user = userEvent.setup();
      render(<Combobox options={makeOptions(30)} virtualThreshold={10} />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
      giveScrollRange(port, 30);

      await user.keyboard('{ArrowDown}'.repeat(6));
      expect(port.scrollTop).toBe(185);
      await user.keyboard('{Escape}');
      port.scrollTop = 0;
      fireEvent.scroll(port);
      await user.click(input);
      expect(port.scrollTop).toBe(185);
    });

    it('reports the full set size and position on windowed options', async () => {
    const user = userEvent.setup();
    render(<Combobox options={makeOptions(30)} virtualThreshold={10} />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option').length).toBeLessThan(30);
    const first = screen.getByRole('option', { name: 'Option 0' });
    expect(first).toHaveAttribute('aria-setsize', '30');
    expect(first).toHaveAttribute('aria-posinset', '1');
  });

  it('keeps aria-activedescendant pointing at the mounted windowed row', async () => {
    const user = userEvent.setup();
    render(<Combobox options={makeOptions(30)} virtualThreshold={10} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
    giveScrollRange(port, 30);

    await user.keyboard('{ArrowDown}'.repeat(13));
    const highlighted = screen.getByRole('option', { name: 'Option 12' });
    expect(input).toHaveAttribute('aria-activedescendant', highlighted.id);
  });

  it('has no axe violations when the list is virtualized', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      render(<Combobox options={makeOptions(150)} placeholder="Search" />);
      await user.click(screen.getByRole('combobox'));
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });

    describe('explicit virtualized prop', () => {
      it('forces the VirtualList path below the threshold', async () => {
        const user = userEvent.setup();
        render(<Combobox options={OPTIONS} virtualized />);
        await user.click(screen.getByRole('combobox'));
        expect(document.querySelector('[data-virtualized]')).not.toBeNull();
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      it('sizes the scrollport to short lists instead of the full cap', async () => {
        const user = userEvent.setup();
        render(<Combobox options={OPTIONS} virtualized />);
        await user.click(screen.getByRole('combobox'));
        const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
        expect(port.style.height).toBe('111px');
      });

      it('never virtualizes above the threshold with false', async () => {
        const user = userEvent.setup();
        render(<Combobox options={makeOptions(150)} virtualized={false} />);
        await user.click(screen.getByRole('combobox'));
        expect(document.querySelector('[data-virtualized]')).toBeNull();
        expect(screen.getAllByRole('option')).toHaveLength(150);
      });

      it('applies custom itemHeight and overscan from the config object', async () => {
        const user = userEvent.setup();
        render(
          <Combobox
            options={makeOptions(30)}
            virtualized={{ itemHeight: 50, overscan: 0 }}
          />
        );
        await user.click(screen.getByRole('combobox'));
        const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
        expect(port.style.height).toBe('200px');
        expect(screen.getAllByRole('option')).toHaveLength(4);
      });

      it('keeps keyboard navigation, filtering and selection working', async () => {
        const user = userEvent.setup();
        render(<Combobox options={makeOptions(150)} virtualized />);
        const input = screen.getByRole('combobox');
        await user.click(input);
        const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
        giveScrollRange(port, 150);

        await user.keyboard('{ArrowDown}'.repeat(12));
        expect(port.scrollTop).toBe(370);
        expect(input).toHaveAttribute(
          'aria-activedescendant',
          screen.getByRole('option', { name: 'Option 11' }).id
        );

        await user.clear(input);
        await user.type(input, 'Option 14');
        expect(screen.getAllByRole('option').length).toBeLessThanOrEqual(11);
        expect(screen.getAllByRole('option')[0]).toHaveAttribute(
          'aria-setsize',
          '11'
        );
        await user.keyboard('{ArrowDown}{Enter}');
        expect(input).toHaveValue('Option 14');
      });

      it('has no axe violations with the explicit prop', async () => {
        const { axe } = await import('jest-axe');
        const user = userEvent.setup();
        render(
          <Combobox options={makeOptions(1000)} virtualized placeholder="Search" />
        );
        await user.click(screen.getByRole('combobox'));
        await user.keyboard('{ArrowDown}{ArrowDown}');
        const results = await axe(document.body, {
          rules: { region: { enabled: false } },
        });
        expect(results.violations).toEqual([]);
      });
    });
  });

  describe('multiple', () => {
    it('renders selected values as chips inside the trigger box', async () => {
      const user = userEvent.setup();
      render(<Combobox multiple options={OPTIONS} placeholder="Pick fruit" />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.keyboard('{ArrowDown}{Enter}');
      const box = input.parentElement!;
      expect(within(box).getByText('Apple')).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('marks the listbox aria-multiselectable', async () => {
      const user = userEvent.setup();
      render(<Combobox multiple options={OPTIONS} />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      const listbox = document.getElementById(
        input.getAttribute('aria-controls')!
      )!;
      expect(listbox).toHaveAttribute('aria-multiselectable', 'true');
    });

    it('toggles options with Enter without closing the panel', async () => {
      const user = userEvent.setup();
      render(<Combobox multiple options={OPTIONS} />);
      const input = screen.getByRole('combobox');
      const box = input.parentElement!;
      await user.click(input);

      await user.keyboard('{ArrowDown}{Enter}');
      expect(within(box).getByText('Apple')).toBeInTheDocument();

      await user.keyboard('{ArrowDown}{Enter}');
      expect(within(box).getByText('Banana')).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-expanded', 'true');

      await user.keyboard('{Enter}');
      expect(within(box).queryByText('Banana')).not.toBeInTheDocument();
      expect(within(box).getByText('Apple')).toBeInTheDocument();
    });

    it('drops the last chip on Backspace with an empty query', async () => {
      const user = userEvent.setup();
      render(<Combobox multiple options={OPTIONS} />);
      const input = screen.getByRole('combobox');
      const box = input.parentElement!;
      await user.click(input);
      await user.keyboard('{ArrowDown}{Enter}{ArrowDown}{Enter}');
      expect(within(box).getByText('Banana')).toBeInTheDocument();

      await user.keyboard('{Backspace}');
      expect(within(box).queryByText('Banana')).not.toBeInTheDocument();
      expect(within(box).getByText('Apple')).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('removes a chip through its × without toggling the panel', async () => {
      const user = userEvent.setup();
      render(<Combobox multiple options={OPTIONS} />);
      const input = screen.getByRole('combobox');
      const box = input.parentElement!;
      await user.click(input);
      await user.keyboard('{ArrowDown}{Enter}');
      expect(input).toHaveAttribute('aria-expanded', 'true');

      const remove = within(box).getByRole('button', { name: 'Remove' });
      await user.click(remove);
      expect(within(box).queryByText('Apple')).not.toBeInTheDocument();
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('fires onValuesChange with the selection arrays', async () => {
      const user = userEvent.setup();
      const onValuesChange = vi.fn();
      render(
        <Combobox multiple options={OPTIONS} onValuesChange={onValuesChange} />
      );
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.keyboard('{ArrowDown}{Enter}');
      expect(onValuesChange).toHaveBeenCalledWith(['apple']);
      await user.keyboard('{ArrowDown}{Enter}');
      expect(onValuesChange).toHaveBeenCalledWith(['apple', 'banana']);
    });

    it('works controlled through a value control', async () => {
      const user = userEvent.setup();
      function Harness() {
        const [value, , valueCtrl] = useControl<string[]>(undefined, []);
        return (
          <div>
            <Combobox multiple options={OPTIONS} value={valueCtrl} />
            <output data-testid="mirror">{value.join(',')}</output>
          </div>
        );
      }
      render(<Harness />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.keyboard('{ArrowDown}{Enter}{ArrowDown}{Enter}');
      expect(screen.getByTestId('mirror')).toHaveTextContent('apple,banana');
      await user.keyboard('{Backspace}');
      expect(screen.getByTestId('mirror')).toHaveTextContent('apple');
    });

    it('has no axe violations with chips and an open panel', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      render(<Combobox multiple options={OPTIONS} placeholder="Pick fruit" />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.keyboard('{ArrowDown}{Enter}{ArrowDown}');
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });
  });

  describe('maxTagCount', () => {
    it('collapses overflow chips into a +N badge listing the hidden labels', () => {
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxTagCount={1}
          value={['apple', 'banana', 'cherry']}
        />
      );
      const box = screen.getByRole('combobox').parentElement!;
      expect(within(box).getByText('Apple')).toBeInTheDocument();
      expect(within(box).queryByText('Banana')).not.toBeInTheDocument();
      expect(within(box).queryByText('Cherry')).not.toBeInTheDocument();
      const badge = within(box).getByText('+2');
      expect(badge).toHaveAttribute('title', 'Banana, Cherry');
    });

    it('renders no badge while the selection fits the cap', () => {
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxTagCount={3}
          value={['apple', 'banana']}
        />
      );
      const box = screen.getByRole('combobox').parentElement!;
      expect(within(box).getByText('Apple')).toBeInTheDocument();
      expect(within(box).getByText('Banana')).toBeInTheDocument();
      expect(
        document.querySelector('[data-slot="overflow-badge"]')
      ).toBeNull();
    });

    it('collapses everything at maxTagCount 0', () => {
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxTagCount={0}
          value={['apple', 'banana']}
        />
      );
      const box = screen.getByRole('combobox').parentElement!;
      expect(within(box).queryByText('Apple')).not.toBeInTheDocument();
      const badge = within(box).getByText('+2');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveAttribute('title', 'Apple, Banana');
    });

    it('updates the badge as Backspace removes the last selection', async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxTagCount={1}
          value={['apple', 'banana', 'cherry']}
        />
      );
      const input = screen.getByRole('combobox');
      input.focus();
      await user.keyboard('{Backspace}');
      const box = input.parentElement!;
      expect(within(box).getByText('Apple')).toBeInTheDocument();
      const badge = within(box).getByText('+1');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveAttribute('title', 'Banana');
    });

    it('converges the badge as a visible chip is removed through its ×', async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxTagCount={1}
          value={['apple', 'banana', 'cherry']}
        />
      );
      const box = screen.getByRole('combobox').parentElement!;
      await user.click(within(box).getByRole('button', { name: 'Remove' }));
      expect(within(box).getByText('Banana')).toBeInTheDocument();
      expect(within(box).getByText('+1')).toHaveAttribute('title', 'Cherry');
    });

    it('has no axe violations with collapsed chips', async () => {
      const { axe } = await import('jest-axe');
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxTagCount={1}
          value={['apple', 'banana', 'cherry']}
          placeholder="Pick fruit"
        />
      );
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });
  });

  describe('maxCount', () => {
    it('locks unselected options at the cap, rejecting clicks, and unlocks on deselect', async () => {
      const user = userEvent.setup();
      const onValuesChange = vi.fn();
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxCount={2}
          onValuesChange={onValuesChange}
        />
      );
      const input = screen.getByRole('combobox');
      const box = input.parentElement!;
      await user.click(input);
      await user.click(screen.getByRole('option', { name: 'Apple' }));
      await user.click(screen.getByRole('option', { name: 'Banana' }));
      expect(onValuesChange).toHaveBeenCalledTimes(2);

      const cherry = screen.getByRole('option', { name: 'Cherry' });
      expect(cherry).toHaveAttribute('aria-disabled', 'true');
      expect(cherry).toHaveAttribute('data-disabled', 'true');
      await user.click(cherry);
      expect(onValuesChange).toHaveBeenCalledTimes(2);
      expect(within(box).queryByText('Cherry')).not.toBeInTheDocument();

      await user.click(screen.getByRole('option', { name: 'Apple' }));
      expect(onValuesChange).toHaveBeenLastCalledWith(['banana']);
      expect(cherry).not.toHaveAttribute('aria-disabled');
      await user.click(cherry);
      expect(onValuesChange).toHaveBeenLastCalledWith(['banana', 'cherry']);
    });

    it('rejects the keyboard path too: Enter on the disabled row is inert', async () => {
      const user = userEvent.setup();
      const onValuesChange = vi.fn();
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxCount={1}
          value={['apple']}
          onValuesChange={onValuesChange}
        />
      );
      const input = screen.getByRole('combobox');
      input.focus();
      await user.keyboard('{ArrowDown}');
      expect(
        screen.getByRole('option', { name: 'Banana' })
      ).toHaveAttribute('aria-disabled', 'true');
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{Enter}');
      expect(onValuesChange).not.toHaveBeenCalled();
      expect(
        within(input.parentElement!).queryByText('Banana')
      ).not.toBeInTheDocument();
    });

    it('suppresses the creatable row at the cap', async () => {
      const user = userEvent.setup();
      const onValuesChange = vi.fn();
      render(
        <Combobox
          multiple
          options={OPTIONS}
          creatable
          maxCount={1}
          onValuesChange={onValuesChange}
        />
      );
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.keyboard('{ArrowDown}{Enter}');
      expect(onValuesChange).toHaveBeenCalledWith(['apple']);

      await user.type(input, 'kiwi');
      expect(screen.queryByText(/^Create/)).not.toBeInTheDocument();
      expect(screen.getByText('No results')).toBeInTheDocument();
      await user.keyboard('{Enter}');
      expect(onValuesChange).toHaveBeenCalledTimes(1);
    });

    it('combines with maxTagCount: the cap locks new picks while the badge keeps the collapsed view', async () => {
      const user = userEvent.setup();
      const onValuesChange = vi.fn();
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxCount={2}
          maxTagCount={1}
          onValuesChange={onValuesChange}
        />
      );
      const input = screen.getByRole('combobox');
      const box = input.parentElement!;
      await user.click(input);
      await user.click(screen.getByRole('option', { name: 'Apple' }));
      await user.click(screen.getByRole('option', { name: 'Banana' }));
      expect(within(box).getByText('Apple')).toBeInTheDocument();
      expect(within(box).getByText('+1')).toHaveAttribute('title', 'Banana');
      const cherry = screen.getByRole('option', { name: 'Cherry' });
      expect(cherry).toHaveAttribute('aria-disabled', 'true');
      await user.click(cherry);
      expect(onValuesChange).toHaveBeenCalledTimes(2);
      input.focus();
      await user.keyboard('{Backspace}');
      expect(
        within(box).queryByText('+1')
      ).not.toBeInTheDocument();
      expect(cherry).not.toHaveAttribute('aria-disabled');
    });

    it('has no axe violations with capped options', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      render(
        <Combobox
          multiple
          options={OPTIONS}
          maxCount={1}
          value={['apple']}
          placeholder="Pick fruit"
        />
      );
      await user.click(screen.getByRole('combobox'));
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });
  });

  describe('creatable', () => {
    it('offers the query as a create row when nothing matches', async () => {
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} creatable />);
      await user.type(screen.getByRole('combobox'), 'kiwi');
      const row = screen.getByRole('option', { name: 'Create "kiwi"' });
      expect(row).toHaveAttribute('aria-setsize', '1');
      expect(row).toHaveAttribute('aria-posinset', '1');
    });

    it('does not offer creation for a blank query', async () => {
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} creatable />);
      await user.click(screen.getByRole('combobox'));
      expect(screen.queryByText(/^Create/)).not.toBeInTheDocument();
      expect(screen.getAllByRole('option')).toHaveLength(3);
    });

    it('suppresses the create row when options match', async () => {
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} creatable />);
      await user.type(screen.getByRole('combobox'), 'app');
      expect(screen.queryByText(/^Create/)).not.toBeInTheDocument();
      expect(screen.getAllByRole('option')).toHaveLength(1);
    });

    it('creates, selects and remembers the new option', async () => {
      const user = userEvent.setup();
      const onCreate = vi.fn();
      render(<Combobox options={OPTIONS} creatable onCreate={onCreate} />);
      const input = screen.getByRole('combobox');
      await user.type(input, 'kiwi');
      await user.keyboard('{ArrowDown}{Enter}');
      expect(onCreate).toHaveBeenCalledWith('kiwi');
      expect(input).toHaveValue('kiwi');

      await user.click(input);
      await user.clear(input);
      await user.type(input, 'ki');
      expect(screen.getByRole('option', { name: 'kiwi' })).toBeInTheDocument();
      expect(screen.queryByText(/^Create/)).not.toBeInTheDocument();
    });

    it('trims the created value', async () => {
      const user = userEvent.setup();
      const onCreate = vi.fn();
      render(<Combobox options={OPTIONS} creatable onCreate={onCreate} />);
      await user.type(screen.getByRole('combobox'), ' kiwi ');
      await user.keyboard('{ArrowDown}{Enter}');
      expect(onCreate).toHaveBeenCalledWith('kiwi');
      expect(screen.getByRole('combobox')).toHaveValue('kiwi');
    });

    it('supports creatable in multiple mode', async () => {
      const user = userEvent.setup();
      const onCreate = vi.fn();
      render(
        <Combobox multiple options={OPTIONS} creatable onCreate={onCreate} />
      );
      const input = screen.getByRole('combobox');
      await user.type(input, 'kiwi');
      await user.keyboard('{ArrowDown}{Enter}');
      expect(onCreate).toHaveBeenCalledWith('kiwi');
      const box = input.parentElement!;
      expect(within(box).getByText('kiwi')).toBeInTheDocument();
      expect(input).toHaveValue('');
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('has no axe violations with the create row', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} creatable placeholder="Search" />);
      await user.type(screen.getByRole('combobox'), 'kiwi');
      await user.keyboard('{ArrowDown}');
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });
  });

  describe('groups', () => {
    const GROUPED = [
      { value: 'apple', label: 'Apple', group: 'Fruits' },
      { value: 'banana', label: 'Banana', group: 'Fruits' },
      { value: 'carrot', label: 'Carrot', group: 'Vegetables' },
      { value: 'daikon', label: 'Daikon', group: 'Vegetables' },
    ];

    it('renders labelled group sections around their options', async () => {
      const user = userEvent.setup();
      render(<Combobox options={GROUPED} />);
      await user.click(screen.getByRole('combobox'));
      const fruits = screen.getByRole('group', { name: 'Fruits' });
      expect(within(fruits).getAllByRole('option')).toHaveLength(2);
      const vegetables = screen.getByRole('group', { name: 'Vegetables' });
      expect(within(vegetables).getAllByRole('option')).toHaveLength(2);
      const options = screen.getAllByRole('option');
      expect(options).toHaveLength(4);
      expect(options[0]).toHaveAttribute('aria-setsize', '4');
      expect(options[3]).toHaveAttribute('aria-posinset', '4');
    });

    it('hides a group entirely when every option filtered out', async () => {
      const user = userEvent.setup();
      render(<Combobox options={GROUPED} />);
      await user.type(screen.getByRole('combobox'), 'app');
      expect(
        screen.queryByRole('group', { name: 'Vegetables' })
      ).not.toBeInTheDocument();
      expect(screen.getByRole('group', { name: 'Fruits' })).toBeInTheDocument();
      expect(screen.getAllByRole('option')).toHaveLength(1);
    });

    it('keeps keyboard navigation continuous across groups', async () => {
      const user = userEvent.setup();
      render(<Combobox options={GROUPED} />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Carrot' }).id
      );
      await user.keyboard('{ArrowDown}{Enter}');
      expect(input).toHaveValue('Daikon');
    });

    it('has no axe violations with open groups', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      render(<Combobox options={GROUPED} placeholder="Search" />);
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.keyboard('{ArrowDown}{ArrowDown}');
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });

    describe('virtualized', () => {
      class MockResizeObserver {
        private callback: (entries: ResizeObserverEntry[]) => void;
        constructor(callback: (entries: ResizeObserverEntry[]) => void) {
          this.callback = callback;
        }
        observe(target: Element) {
          this.callback([{ target } as ResizeObserverEntry]);
        }
        unobserve = () => undefined;
        disconnect = () => undefined;
      }

      beforeEach(() => {
        vi.stubGlobal('ResizeObserver', MockResizeObserver);
      });

      afterEach(() => {
        vi.unstubAllGlobals();
      });

      function groupedOptions(count: number) {
        return Array.from({ length: count }, (_, i) => ({
          value: `opt-${i}`,
          label: `Option ${i}`,
          group: i < count / 2 ? 'First half' : 'Second half',
        }));
      }

      it('renders sticky group headers over the windowed rows', async () => {
        const user = userEvent.setup();
        render(
          <Combobox options={groupedOptions(30)} virtualThreshold={10} />
        );
        const input = screen.getByRole('combobox');
        await user.click(input);
        expect(
          document.querySelector('[data-virtualized]')
        ).not.toBeNull();
        expect(
          document.querySelectorAll('[data-group-key]').length
        ).toBeGreaterThan(0);
        expect(screen.getByText('First half')).toBeInTheDocument();
        expect(screen.getAllByRole('option').length).toBeLessThan(30);
        expect(screen.getAllByRole('option')[0]).toHaveAttribute(
          'aria-setsize',
          '30'
        );
      });

      it('keeps keyboard navigation working across virtual groups', async () => {
        const user = userEvent.setup();
        render(
          <Combobox options={groupedOptions(30)} virtualThreshold={10} />
        );
        const input = screen.getByRole('combobox');
        await user.click(input);
        const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
        Object.defineProperty(port, 'scrollHeight', {
          value: 30 * 37,
          configurable: true,
        });
        await user.keyboard('{ArrowDown}'.repeat(16));
        expect(input).toHaveAttribute(
          'aria-activedescendant',
          screen.getByRole('option', { name: 'Option 15' }).id
        );
        await user.keyboard('{Enter}');
        expect(input).toHaveValue('Option 15');
      });
    });
  });

  describe('match highlighting', () => {
    it('wraps the first case-insensitive match in a mark', async () => {
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} highlightMatches />);
      await user.type(screen.getByRole('combobox'), 'A');
      const banana = screen.getByRole('option', { name: 'Banana' });
      const bananaMark = banana.querySelector('mark');
      expect(bananaMark).not.toBeNull();
      expect(bananaMark).toHaveTextContent('a');
      const apple = screen.getByRole('option', { name: 'Apple' });
      expect(apple.querySelector('mark')).toHaveTextContent('A');
      expect(screen.queryByRole('option', { name: 'Cherry' })).toBeNull();
    });

    it('stays off by default', async () => {
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} />);
      await user.type(screen.getByRole('combobox'), 'ban');
      expect(
        screen.getByRole('option', { name: 'Banana' }).querySelector('mark')
      ).toBeNull();
    });

    it('highlights through the virtualized path', async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          options={Array.from({ length: 30 }, (_, i) => ({
            value: `opt-${i}`,
            label: `Option ${i}`,
          }))}
          virtualThreshold={10}
          highlightMatches
        />
      );
      const input = screen.getByRole('combobox');
      await user.click(input);
      await user.type(input, 'Option 1');
      expect(document.querySelector('[data-virtualized]')).not.toBeNull();
      const first = screen.getAllByRole('option')[0]!;
      expect(first.querySelector('mark')).not.toBeNull();
    });

    it('has no axe violations with marks shown', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} highlightMatches placeholder="Search" />);
      await user.type(screen.getByRole('combobox'), 'an');
      await user.keyboard('{ArrowDown}');
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });
  });

  describe('loading and empty states', () => {
    it('marks the input aria-busy and replaces options with a spinner', () => {
      render(<Combobox options={OPTIONS} loading />);
      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.queryByRole('option', { name: 'Apple' })).toBeNull();
    });

    it('omits aria-busy when not loading', () => {
      render(<Combobox options={OPTIONS} />);
      expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-busy');
    });

    it('shows the localized no-results row', async () => {
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} />);
      await user.type(screen.getByRole('combobox'), 'zzz');
      const row = screen.getByRole('option', { name: 'No results' });
      expect(row).toHaveAttribute('aria-disabled', 'true');
      expect(row).toHaveAttribute('aria-selected', 'false');
    });

    it('renders a custom empty node', async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          options={OPTIONS}
          empty={<em data-testid="custom-empty">Nothing here</em>}
        />
      );
      await user.type(screen.getByRole('combobox'), 'zzz');
      expect(screen.getByTestId('custom-empty')).toBeInTheDocument();
      expect(
        screen.queryByRole('option', { name: 'No results' })
      ).not.toBeInTheDocument();
    });

    it('prefers loading over the empty state', () => {
      render(<Combobox options={OPTIONS} loading empty="custom empty" />);
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.queryByText('custom empty')).not.toBeInTheDocument();
    });

    it('has no axe violations while loading or empty', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      const { unmount } = render(
        <Combobox options={OPTIONS} loading placeholder="Search" />
      );
      let results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
      unmount();

      render(<Combobox options={OPTIONS} placeholder="Search" />);
      await user.type(screen.getByRole('combobox'), 'zzz');
      results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });
  });

  describe('remote search', () => {
    const REMOTE = [{ value: 'kiwano', label: 'Kiwano' }];

    it('reports every query transition through onSearch and suspends local filtering', async () => {
      const user = userEvent.setup();
      const onSearch = vi.fn();
      render(<Combobox options={OPTIONS} onSearch={onSearch} />);
      const input = screen.getByRole('combobox');
      await user.type(input, 'ban');
      expect(onSearch).toHaveBeenLastCalledWith('ban');
      expect(screen.getAllByRole('option')).toHaveLength(3);
      expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();

      await user.clear(input);
      expect(onSearch).toHaveBeenLastCalledWith('');
    });

    it('reports the query reset that follows a multiple-mode selection', async () => {
      const user = userEvent.setup();
      const onSearch = vi.fn();
      const onValuesChange = vi.fn();
      const props = {
        multiple: true,
        onSearch,
        onValuesChange,
        placeholder: 'Pick fruits',
      } as const;
      const { rerender } = render(<Combobox options={OPTIONS} {...props} />);
      const input = screen.getByRole('combobox');
      await user.type(input, 'ban');
      rerender(
        <Combobox
          options={[{ value: 'banana', label: 'Banana' }]}
          {...props}
        />
      );
      await user.keyboard('{ArrowDown}{Enter}');
      expect(onValuesChange).toHaveBeenCalledWith(['banana']);
      expect(onSearch).toHaveBeenLastCalledWith('');
    });

    it('pairs with loading — spinner while pending, refetched options after', async () => {
      const user = userEvent.setup();
      const onSearch = vi.fn();
      const { rerender } = render(
        <Combobox options={REMOTE} onSearch={onSearch} loading />
      );
      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('aria-busy', 'true');
      await user.type(input, 'ki');
      expect(onSearch).toHaveBeenLastCalledWith('ki');
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.queryByRole('option', { name: 'Kiwano' })).not.toBeInTheDocument();

      rerender(<Combobox options={REMOTE} onSearch={onSearch} />);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Kiwano' })).toBeInTheDocument();
    });

    it('keeps local filtering when onSearch is absent', async () => {
      const user = userEvent.setup();
      render(<Combobox options={OPTIONS} />);
      await user.type(screen.getByRole('combobox'), 'ban');
      expect(screen.getAllByRole('option')).toHaveLength(1);
      expect(screen.getByRole('option', { name: 'Banana' })).toBeInTheDocument();
    });

    it('has no axe violations while remote searching', async () => {
      const { axe } = await import('jest-axe');
      const user = userEvent.setup();
      render(
        <Combobox
          options={OPTIONS}
          onSearch={() => undefined}
          placeholder="Search fruit"
        />
      );
      await user.type(screen.getByRole('combobox'), 'ban');
      const results = await axe(document.body, {
        rules: { region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    });
  });

  describe('maxHeight', () => {
    function listboxOf(input: HTMLElement) {
      return document.getElementById(input.getAttribute('aria-controls')!)!;
    }

    it('leaves the default cap untouched when omitted', () => {
      render(<Combobox options={OPTIONS} />);
      const input = screen.getByRole('combobox');
      expect(listboxOf(input).style.maxHeight).toBe('');
    });

    it('caps the plain listbox through an inline style', () => {
      render(<Combobox options={OPTIONS} maxHeight={120} />);
      const input = screen.getByRole('combobox');
      expect(listboxOf(input).style.maxHeight).toBe('120px');
    });

    it('caps the virtualized scrollport', async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          options={Array.from({ length: 30 }, (_, i) => ({
            value: `opt-${i}`,
            label: `Option ${i}`,
          }))}
          virtualThreshold={10}
          maxHeight={120}
        />
      );
      await user.click(screen.getByRole('combobox'));
      const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
      expect(port.style.height).toBe('120px');
    });

    it('keeps the 200px default cap on the virtualized scrollport', async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          options={Array.from({ length: 30 }, (_, i) => ({
            value: `opt-${i}`,
            label: `Option ${i}`,
          }))}
          virtualThreshold={10}
        />
      );
      await user.click(screen.getByRole('combobox'));
      const port = document.querySelector<HTMLElement>('[data-virtualized]')!;
      expect(port.style.height).toBe('200px');
    });
  });
});

describe('Combobox ref forwarding', () => {
  it('forwards ref to the combobox input in single mode', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Combobox ref={ref} options={OPTIONS} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    ref.current!.focus();
    expect(document.activeElement).toBe(ref.current);
  });

  it('forwards ref to the combobox input in multiple mode', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Combobox ref={ref} multiple options={OPTIONS} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    ref.current!.focus();
    expect(document.activeElement).toBe(ref.current);
  });
});

describe('Combobox generics', () => {
  const YEARS = [2023, 2024, 2025].map((year) => ({
    value: year,
    label: `Year ${year}`,
  }));

  it('selects number values in single mode with the label in the input', async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn<(value: number | number[]) => void>();
    render(
      <Combobox options={YEARS} onValuesChange={onValuesChange} />
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText('Year 2024'));
    expect(onValuesChange).toHaveBeenCalledWith(2024);
    expect(screen.getByRole('combobox')).toHaveValue('Year 2024');
  });

  it('toggles number values in multiple mode, rendering chips from raw values', async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn<(value: number | number[]) => void>();
    render(
      <Combobox multiple options={YEARS} onValuesChange={onValuesChange} />
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onValuesChange).toHaveBeenCalledWith([2023]);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onValuesChange).toHaveBeenCalledWith([2023, 2024]);
    expect(screen.getAllByText('Year 2023')).toHaveLength(2);
    expect(screen.getAllByText('Year 2024')).toHaveLength(2);
  });

  it('rejects string values for a number-typed Combobox at compile time', () => {
    render(
      <Combobox<number>
        options={YEARS}
        // @ts-expect-error — a string value is not assignable to the
        value="2024"
      />
    );
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});

describe('Combobox children authoring form', () => {
  it('renders compound children identically to the options form', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Combobox placeholder="Search fruit">
        <ComboboxOption value="apple">Apple</ComboboxOption>
        <ComboboxOption value="banana">Banana</ComboboxOption>
        <ComboboxOption value="cherry">Cherry</ComboboxOption>
      </Combobox>
    );
    await user.click(screen.getByRole('combobox'));
    const viaChildren = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(viaChildren.map((o) => o.textContent)).toEqual([
      'Apple',
      'Banana',
      'Cherry',
    ]);
    expect(viaChildren[0]).toHaveAttribute('aria-setsize', '3');
    expect(viaChildren[2]).toHaveAttribute('aria-posinset', '3');
    unmount();

    render(<Combobox options={OPTIONS} />);
    await user.click(screen.getByRole('combobox'));
    expect(
      within(screen.getByRole('listbox'))
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(['Apple', 'Banana', 'Cherry']);
  });

  it('composes data options ahead of compound children', async () => {
    const user = userEvent.setup();
    render(
      <Combobox options={[{ value: 'mango', label: 'Mango' }]}>
        <ComboboxOption value="apple">Apple</ComboboxOption>
      </Combobox>
    );
    await user.click(screen.getByRole('combobox'));
    expect(
      within(screen.getByRole('listbox'))
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(['Mango', 'Apple']);
  });

  it('extracts ComboboxGroup sections from children', async () => {
    const user = userEvent.setup();
    render(
      <Combobox>
        <ComboboxGroup label="Fruits">
          <ComboboxOption value="apple">Apple</ComboboxOption>
          <ComboboxOption value="banana">Banana</ComboboxOption>
        </ComboboxGroup>
        <ComboboxOption value="carrot">Carrot</ComboboxOption>
      </Combobox>
    );
    await user.click(screen.getByRole('combobox'));
    const fruits = screen.getByRole('group', { name: 'Fruits' });
    expect(within(fruits).getAllByRole('option')).toHaveLength(2);
    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Apple',
      'Banana',
      'Carrot',
    ]);
    await user.type(screen.getByRole('combobox'), 'car');
    expect(
      screen.queryByRole('group', { name: 'Fruits' })
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('selects a children-authored option through the keyboard path', async () => {
    const user = userEvent.setup();
    render(
      <Combobox>
        <ComboboxOption value="apple">Apple</ComboboxOption>
        <ComboboxOption value="banana">Banana</ComboboxOption>
      </Combobox>
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(input).toHaveValue('Banana');
  });
});

describe('Combobox disabled options', () => {
  const DISABLED_OPTIONS = [
    { value: 'apple', label: 'Apple', disabled: true },
    { value: 'banana', label: 'Banana' },
  ];

  it('renders aria-disabled rows that clicks and Enter reject', async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <Combobox options={DISABLED_OPTIONS} onValuesChange={onValuesChange} />
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    const disabledRow = screen.getByRole('option', { name: 'Apple' });
    expect(disabledRow).toHaveAttribute('aria-disabled', 'true');
    await user.click(disabledRow);
    expect(input).toHaveValue('');
    expect(onValuesChange).not.toHaveBeenCalled();
    input.focus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(input).toHaveValue('');
    expect(onValuesChange).not.toHaveBeenCalled();
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(input).toHaveValue('Banana');
    expect(onValuesChange).toHaveBeenCalledWith('banana');
  });

  it('keeps disabled rows filterable but inert in the children form too', async () => {
    const user = userEvent.setup();
    render(
      <Combobox>
        <ComboboxOption value="apple" disabled>
          Apple
        </ComboboxOption>
        <ComboboxOption value="banana">Banana</ComboboxOption>
      </Combobox>
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'app');
    const disabledRow = screen.getByRole('option', { name: 'Apple' });
    expect(disabledRow).toHaveAttribute('aria-disabled', 'true');
    await user.click(disabledRow);
    expect(input).toHaveValue('app');
  });

  it('has no axe violations with a disabled row present', async () => {
    const { axe } = await import('jest-axe');
    const user = userEvent.setup();
    render(
      <Combobox options={DISABLED_OPTIONS} placeholder="Search fruit" />
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}');
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
