import { act, render } from '@testing-library/react';

import { describe, it } from 'vitest';

import VirtualList from './VirtualList';


const ITEM_HEIGHT = 40;
const VIEWPORT = 400;
const COUNT = 5000;

type BenchItem = { id: string; label: string };

function makeItems(count: number): BenchItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `item-${index}`,
    label: `row ${index}`,
  }));
}

const items = makeItems(COUNT);

const maxScroll = COUNT * ITEM_HEIGHT - VIEWPORT;

function renderItem(item: BenchItem) {
  return <div>{item.label}</div>;
}

function mountList() {
  return render(
    <VirtualList
      items={items}
      height={VIEWPORT}
      itemHeight={ITEM_HEIGHT}
      renderItem={renderItem}
    />
  );
}

describe('VirtualList benchmarks', () => {
  it('renders 5000 items', async ({ bench }) => {
    await bench('mount + unmount 5000 items (windowed)', () => {
      const view = mountList();
      view.unmount();
    }).run();
  });

  it('moves the window on scroll', async ({ bench }) => {
    const view = mountList();
    const port = view.container.firstChild as HTMLElement;
    const cursor = { offset: 0 };

    await bench('scroll event → window rerender', () => {
      cursor.offset = (cursor.offset + 3333) % maxScroll;
      const top = cursor.offset;
      act(() => {
        port.scrollTop = top;
        port.dispatchEvent(new Event('scroll'));
      });
    }).run();

    view.unmount();
  });
});
