import type { SortingState } from '@tanstack/react-table';

import type { DataTableColumnDef } from './DataTable';

import { act, render } from '@testing-library/react';
import { useControl } from 'react-use-control';

import { describe, it } from 'vitest';

import DataTable from './DataTable';


type BenchRow = {
  id: string;
  name: string;
  age: number;
  city: string;
};

function makeRows(count: number): BenchRow[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `row-${index}`,
    name: `user-${String(index).padStart(4, '0')}`,
    age: 20 + (index % 50),
    city: `city-${index % 97}`,
  }));
}

const rows = makeRows(1000);

const columns: DataTableColumnDef<BenchRow>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'age', header: 'Age' },
  { accessorKey: 'city', header: 'City' },
];

const sortingSetterRef: {
  current?: (next: SortingState) => void;
} = {};

const ascending: SortingState = [{ id: 'name', desc: false }];
const descending: SortingState = [{ id: 'name', desc: true }];

describe('DataTable benchmarks', () => {
  const heavy = { time: 2000, iterations: 15, warmupTime: 400, warmupIterations: 3 };

  it('renders 1000 rows', async ({ bench }) => {
    await bench('mount + unmount 1000 rows', () => {
      const view = render(<DataTable columns={columns} data={rows} />);
      view.unmount();
    }).run(heavy);
  });

  it('rerenders 1000 rows on sorting flips', async ({ bench }) => {
    function SortingHarness() {
      const [, setSorting, sortingControl] = useControl<SortingState>(
        undefined,
        []
      );
      sortingSetterRef.current = setSorting;
      return (
        <DataTable
          columns={columns}
          data={rows}
          sortable
          sorting={sortingControl}
        />
      );
    }

    const view = render(<SortingHarness />);
    const flip = { desc: false };

    await bench('sorting flip rerender (asc ⇄ desc)', () => {
      flip.desc = !flip.desc;
      const sorting = flip.desc ? descending : ascending;
      act(() => {
        sortingSetterRef.current?.(sorting);
      });
    }).run(heavy);

    view.unmount();
  });
});
