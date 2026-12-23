import type { DataTableColumnDef } from './DataTable';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import DataTable from './DataTable';

type Person = { id: string; name: string; age: number };

const people: Person[] = [
  { id: 'u1', name: 'Charlie', age: 35 },
  { id: 'u2', name: 'Alice', age: 28 },
  { id: 'u3', name: 'Bob', age: 42 },
];

const columns: DataTableColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'age', header: 'Age' },
];

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition');
});

describe('DataTable view transitions', () => {
  it('wraps sorting in startViewTransition and names rows', async () => {
    const user = userEvent.setup();
    const spy = vi.fn((update: () => void) => {
      update();
      return {
        ready: Promise.resolve(),
        finished: Promise.resolve(),
      } as unknown as ViewTransition;
    });
    document.startViewTransition = spy;

    render(
      <DataTable
        columns={columns}
        data={people}
        getRowId={(row) => row.id}
        sortable
        viewTransition
      />
    );

    const names = () =>
      screen
        .getAllByRole('row')
        .filter((row) => !row.querySelector('th'))
        .map((row) => row.querySelector('td')?.textContent);
    expect(names()).toEqual(['Charlie', 'Alice', 'Bob']);

    await user.click(screen.getByRole('button', { name: 'Name' }));

    expect(spy).toHaveBeenCalledTimes(1);
    expect(names()).toEqual(['Alice', 'Bob', 'Charlie']);
    expect(
      screen
        .getAllByRole('row')
        .find((row) => !row.querySelector('th'))?.style.viewTransitionName
    ).toMatch(/^haze-dt-/);
  });

  it('does not start a transition unless enabled', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    document.startViewTransition = spy;

    render(<DataTable columns={columns} data={people} sortable />);
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(spy).not.toHaveBeenCalled();
  });

  it('falls back to a direct sort when the engine lacks startViewTransition', async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={people} sortable viewTransition />);
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending'
    );
  });

  it('skips startViewTransition under prefers-reduced-motion', async () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    });
    try {
      const spy = vi.fn();
      document.startViewTransition = spy;

      const user = userEvent.setup();
      render(
        <DataTable columns={columns} data={people} sortable viewTransition />
      );
      await act(async () => {
        await user.click(screen.getByRole('button', { name: 'Name' }));
      });
      expect(spy).not.toHaveBeenCalled();
      expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
        'aria-sort',
        'ascending'
      );
    } finally {
      Reflect.deleteProperty(window, 'matchMedia');
    }
  });
});
