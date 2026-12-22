import type { MockInstance } from 'vitest';

import type { VirtualListHandle } from './VirtualList';

import { createRef } from 'react';
import { render, screen, act } from '@testing-library/react';

import VirtualList from './VirtualList';


type ObserveCallback = (entries: ResizeObserverEntry[]) => void;

const observers: MockResizeObserver[] = [];

class MockResizeObserver {
  observed = new Set<Element>();

  constructor(private callback: ObserveCallback) {
    observers.push(this);
  }

  report(target: Element) {
    this.callback([{ target } as ResizeObserverEntry]);
  }

  observe(target: Element) {
    if (this.observed.has(target)) return;
    this.observed.add(target);
    this.report(target);
  }

  unobserve(target: Element) {
    this.observed.delete(target);
  }

  disconnect() {
    this.observed.clear();
  }
}

class SilentResizeObserver {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
}

let rowHeightFor: (index: number) => number = () => 40;
let rowWidthFor: (index: number) => number = () => 40;
let headerHeightFor: (key: string) => number = () => 20;
let headerWidthFor: (key: string) => number = () => 20;
let rectSpy: MockInstance;

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal('ResizeObserver', MockResizeObserver);
  rectSpy = vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: HTMLElement) {
      const { index, groupKey } = this.dataset;
      if (index !== undefined) {
        return {
          height: rowHeightFor(Number(index)),
          width: rowWidthFor(Number(index)),
        } as DOMRect;
      }
      if (groupKey !== undefined) {
        return {
          height: headerHeightFor(groupKey),
          width: headerWidthFor(groupKey),
        } as DOMRect;
      }
      return { height: 0, width: 0 } as DOMRect;
    });
});

afterEach(() => {
  rectSpy.mockRestore();
  vi.unstubAllGlobals();
  rowHeightFor = () => 40;
  rowWidthFor = () => 40;
  headerHeightFor = () => 20;
  headerWidthFor = () => 20;
});

function getScrollport(container: HTMLElement) {
  return container.firstChild as HTMLElement;
}

function getViewport(container: HTMLElement) {
  return (container.firstChild as HTMLElement).firstChild as HTMLElement;
}

function scrollToList(el: HTMLElement, scrollTop: number) {
  act(() => {
    el.scrollTop = scrollTop;
    el.dispatchEvent(new Event('scroll'));
  });
}

function scrollAlong(el: HTMLElement, scrollLeft: number) {
  act(() => {
    el.scrollLeft = scrollLeft;
    el.dispatchEvent(new Event('scroll'));
  });
}

function rowIndexes(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>('[data-index]')].map(
    (el) => Number(el.dataset.index),
  );
}

function fireResize(el: Element) {
  act(() => {
    for (const observer of observers) {
      if (observer.observed.has(el)) observer.report(el);
    }
  });
}

describe('VirtualList', () => {
  const items = Array.from({ length: 100 }, (_, i) => `Item ${i}`);
  const renderItem = (item: string) => <div>{item}</div>;

  it('renders visible items', () => {
    render(
      <VirtualList
        items={items}
        height={200}
        itemHeight={40}
        renderItem={renderItem}
      />,
    );
    expect(screen.getByText('Item 0')).toBeInTheDocument();
  });

  it('applies className', () => {
    const { container } = render(
      <VirtualList
        items={items}
        height={200}
        itemHeight={40}
        renderItem={renderItem}
        className="custom"
      />,
    );
    expect(container.firstChild).toHaveClass('custom');
  });

  it('renders empty list', () => {
    const { container } = render(
      <VirtualList
        items={[]}
        height={200}
        itemHeight={40}
        renderItem={renderItem}
      />,
    );
    expect(container.querySelector('[style*="height"]')).toBeInTheDocument();
  });

  it('applies container height', () => {
    const { container } = render(
      <VirtualList
        items={items}
        height={300}
        itemHeight={40}
        renderItem={renderItem}
      />,
    );
    const el = container.firstChild as HTMLElement;
    expect(el.style.height).toBe('300px');
  });

  it('renders exactly the fixed-height window without overscan', () => {
    const { container } = render(
      <VirtualList
        items={items}
        height={200}
        itemHeight={40}
        overscan={0}
        renderItem={renderItem}
      />,
    );
    const port = getScrollport(container);
    expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);

    scrollToList(port, 400);
    expect(rowIndexes(container)).toEqual([10, 11, 12, 13, 14]);
  });

  it('extends the window by overscan on both boundaries', () => {
    const { container } = render(
      <VirtualList
        items={items}
        height={200}
        itemHeight={40}
        overscan={2}
        renderItem={renderItem}
      />,
    );
    const port = getScrollport(container);
    expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4, 5, 6]);

    scrollToList(port, 400);
    expect(rowIndexes(container)).toEqual([8, 9, 10, 11, 12, 13, 14, 15, 16]);
  });

  it('positions fixed rows at index * itemHeight', () => {
    const { container } = render(
      <VirtualList
        items={items}
        height={200}
        itemHeight={40}
        overscan={0}
        renderItem={renderItem}
      />,
    );
    const port = getScrollport(container);
    scrollToList(port, 400);
    const row = port.querySelector<HTMLElement>('[data-index="10"]');
    expect(row).not.toBeNull();
    expect(row!.style.top).toBe('400px');
    expect(row!.style.height).toBe('40px');
    expect(getViewport(container).style.height).toBe('4000px');
  });

  it('forwards native props to the scroll container', () => {
    render(
      <VirtualList
        items={items}
        height={200}
        itemHeight={40}
        renderItem={renderItem}
        data-testid="scrollport"
        aria-label="Long list"
      />,
    );
    expect(screen.getByRole('generic', { name: 'Long list' })).toHaveAttribute(
      'data-testid',
      'scrollport',
    );
  });

  it('explicit vertical orientation renders the default vertical DOM', () => {
    const { container } = render(
      <VirtualList
        orientation="vertical"
        items={items}
        height={200}
        itemHeight={40}
        overscan={0}
        renderItem={renderItem}
      />,
    );
    const port = getScrollport(container);
    expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);
    const row = getViewport(container).querySelector<HTMLElement>(
      '[data-index="0"]',
    );
    expect(row!.style.top).toBe('0px');
    expect(row!.style.height).toBe('40px');
    expect(getViewport(container).style.height).toBe('4000px');
    expect(port.scrollLeft).toBe(0);
  });

  describe('dynamic heights', () => {
    const dynamicItems = Array.from({ length: 10 }, (_, i) => `D${i}`);
    const cycling = (i: number) => 30 + (i % 3) * 30;

    it('falls back to estimatedItemHeight before measurement', () => {
      vi.stubGlobal('ResizeObserver', SilentResizeObserver);
      const { container } = render(
        <VirtualList
          items={dynamicItems}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      expect(getViewport(container).style.height).toBe('400px');
      const row = getViewport(container).querySelector<HTMLElement>(
        '[data-index="0"]',
      );
      expect(row!.style.height).toBe('');
    });

    it('measures rows via ResizeObserver and lays out by prefix sums', () => {
      rowHeightFor = cycling;
      const { container } = render(
        <VirtualList
          items={dynamicItems}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          renderItem={renderItem}
        />,
      );
      expect(getViewport(container).style.height).toBe('570px');

      const viewport = getViewport(container);
      const row1 = viewport.querySelector<HTMLElement>('[data-index="1"]');
      expect(row1!.style.height).toBe('60px');
      const row3 = viewport.querySelector<HTMLElement>('[data-index="3"]');
      expect(row3!.style.top).toBe('180px');
    });

    it('updates layout when a measured row resizes', () => {
      rowHeightFor = (i) => (i === 0 ? 30 : 40);
      const { container } = render(
        <VirtualList
          items={dynamicItems}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      expect(getViewport(container).style.height).toBe('390px');

      rowHeightFor = (i) => (i === 0 ? 100 : 40);
      const row0 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="0"]',
      );
      fireResize(row0!);
      expect(getViewport(container).style.height).toBe('460px');
      expect(row0!.style.height).toBe('100px');
    });

    it('keeps measurements by index and truncates when items shrink', () => {
      rowHeightFor = cycling;
      const { container, rerender } = render(
        <VirtualList
          items={dynamicItems}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          renderItem={renderItem}
        />,
      );
      expect(getViewport(container).style.height).toBe('570px');

      rerender(
        <VirtualList
          items={dynamicItems.slice(0, 5)}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      expect(getViewport(container).style.height).toBe('270px');
    });
  });

  describe('scrollToIndex', () => {
    function setupScrollHeight(port: HTMLElement, value: number) {
      Object.defineProperty(port, 'scrollHeight', {
        value,
        configurable: true,
      });
    }

    it('aligns to start, center, and end in fixed mode', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          items={items}
          height={200}
          itemHeight={40}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      setupScrollHeight(port, 4000);

      act(() => ref.current!.scrollToIndex(50, 'start'));
      expect(port.scrollTop).toBe(2000);

      act(() => ref.current!.scrollToIndex(50, 'center'));
      expect(port.scrollTop).toBe(1920);

      act(() => ref.current!.scrollToIndex(50, 'end'));
      expect(port.scrollTop).toBe(1840);
    });

    it('auto align no-ops for visible rows and clamps to the scroll range', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          items={items}
          height={200}
          itemHeight={40}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      setupScrollHeight(port, 4000);

      scrollToList(port, 2000);
      act(() => ref.current!.scrollToIndex(51));
      expect(port.scrollTop).toBe(2000);

      act(() => ref.current!.scrollToIndex(99, 'start'));
      expect(port.scrollTop).toBe(3800);

      act(() => ref.current!.scrollToIndex(0));
      expect(port.scrollTop).toBe(0);
    });

    it('scrolls by measured prefix sums in dynamic mode', () => {
      rowHeightFor = (i) => 30 + (i % 3) * 30;
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          items={Array.from({ length: 10 }, (_, i) => `D${i}`)}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      setupScrollHeight(port, 570);

      act(() => ref.current!.scrollToIndex(5, 'start'));
      expect(port.scrollTop).toBe(270);
    });
  });

  describe('groups', () => {
    const groups = [
      { startIndex: 0, key: 'a', render: () => 'Group A' },
      { startIndex: 10, key: 'b', render: () => 'Group B' },
      { startIndex: 50, key: 'c', render: () => 'Group C' },
    ];

    function headerOf(container: HTMLElement, key: string) {
      return container.querySelector<HTMLElement>(
        `[data-group-key="${key}"]`,
      );
    }

    it('pins headers to the viewport top while their group is in view', () => {
      const { container } = render(
        <VirtualList
          items={items}
          height={200}
          itemHeight={40}
          groups={groups}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);

      expect(headerOf(container, 'a')!.style.top).toBe('0px');
      expect(headerOf(container, 'b')).toBeNull();
      expect(screen.getByText('Group A')).toBeInTheDocument();

      scrollToList(port, 460);
      expect(headerOf(container, 'a')).toBeNull();
      expect(headerOf(container, 'b')!.style.top).toBe('460px');

      scrollToList(port, 1990);
      expect(headerOf(container, 'b')!.style.top).toBe('1980px');
      expect(headerOf(container, 'c')!.style.top).toBe('2000px');
    });

    it('computes group offsets from measured prefix sums in dynamic mode', () => {
      rowHeightFor = (i) => 30 + (i % 3) * 30;
      const { container } = render(
        <VirtualList
          items={Array.from({ length: 10 }, (_, i) => `D${i}`)}
          height={300}
          itemHeight={40}
          estimatedItemHeight={40}
          groups={[{ startIndex: 3, key: 'x', render: () => 'Group X' }]}
          renderItem={renderItem}
        />,
      );
      expect(headerOf(container, 'x')!.style.top).toBe('180px');
    });

    it('re-measures header heights when they resize', () => {
      const { container } = render(
        <VirtualList
          items={items}
          height={200}
          itemHeight={40}
          groups={groups}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);

      headerHeightFor = (key) => (key === 'b' ? 80 : 20);
      scrollToList(port, 400);
      const headerB = headerOf(container, 'b')!;
      fireResize(headerB);
      expect(headerB.style.top).toBe('400px');

      scrollToList(port, 1990);
      expect(headerOf(container, 'b')!.style.top).toBe('1920px');
    });
  });

  describe('reverse', () => {
    let scrollHeightSpy: MockInstance;

    beforeEach(() => {
      scrollHeightSpy = vi
        .spyOn(Element.prototype, 'scrollHeight', 'get')
        .mockReturnValue(4000);
    });

    afterEach(() => {
      scrollHeightSpy.mockRestore();
    });

    it('parks at the bottom on mount and anchors index 0 there', () => {
      const { container } = render(
        <VirtualList
          reverse
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      expect(port.scrollTop).toBe(3800);
      expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);

      const row0 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="0"]',
      );
      expect(row0!.style.bottom).toBe('0px');
      expect(row0!.style.top).toBe('');
      expect(getViewport(container).style.height).toBe('4000px');
    });

    it('measures the visible window from the bottom edge', () => {
      const { container } = render(
        <VirtualList
          reverse
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 3400);
      expect(rowIndexes(container)).toEqual([10, 11, 12, 13, 14]);

      const row10 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="10"]',
      );
      expect(row10!.style.bottom).toBe('400px');
    });

    it('mirrors scrollToIndex alignments (index 0 at the bottom)', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          reverse
          items={items}
          height={200}
          itemHeight={40}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);

      act(() => ref.current!.scrollToIndex(50, 'start'));
      expect(port.scrollTop).toBe(1800);

      act(() => ref.current!.scrollToIndex(50, 'center'));
      expect(port.scrollTop).toBe(1880);

      act(() => ref.current!.scrollToIndex(50, 'end'));
      expect(port.scrollTop).toBe(1960);

      act(() => ref.current!.scrollToIndex(0, 'start'));
      expect(port.scrollTop).toBe(3800);

      act(() => ref.current!.scrollToIndex(99, 'start'));
      expect(port.scrollTop).toBe(0);
    });

    it('auto alignment no-ops for rows already visible', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          reverse
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 3400);
      act(() => ref.current!.scrollToIndex(12));
      expect(port.scrollTop).toBe(3400);
    });

    it('follows prepends while parked at the bottom', () => {
      scrollHeightSpy.mockReturnValue(4000);
      const { container, rerender } = render(
        <VirtualList
          reverse
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      expect(port.scrollTop).toBe(3800);

      scrollHeightSpy.mockReturnValue(4040);
      rerender(
        <VirtualList
          reverse
          items={['Item new', ...items]}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      expect(port.scrollTop).toBe(3840);
      expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);
      expect(screen.getByText('Item new')).toBeInTheDocument();
    });

    it('keeps the reading position when content grows while scrolled up', () => {
      scrollHeightSpy.mockReturnValue(4000);
      const { container, rerender } = render(
        <VirtualList
          reverse
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 2400);

      scrollHeightSpy.mockReturnValue(4040);
      rerender(
        <VirtualList
          reverse
          items={['Item new', ...items]}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      expect(port.scrollTop).toBe(2400);
    });

    it('pins group headers to the viewport bottom edge', () => {
      const groups = [
        { startIndex: 0, key: 'a', render: () => 'Group A' },
        { startIndex: 10, key: 'b', render: () => 'Group B' },
      ];
      const { container } = render(
        <VirtualList
          reverse
          items={items}
          height={200}
          itemHeight={40}
          groups={groups}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);

      const headerA = container.querySelector<HTMLElement>(
        '[data-group-key="a"]',
      );
      expect(headerA!.style.bottom).toBe('0px');

      scrollToList(port, 3800 - 460);
      expect(container.querySelector('[data-group-key="a"]')).toBeNull();
      const headerB = container.querySelector<HTMLElement>(
        '[data-group-key="b"]',
      );
      expect(headerB!.style.bottom).toBe('460px');
    });
  });

  describe('orientation: horizontal', () => {
    let clientWidthSpy: MockInstance;
    let scrollWidthSpy: MockInstance;

    beforeEach(() => {
      clientWidthSpy = vi
        .spyOn(Element.prototype, 'clientWidth', 'get')
        .mockReturnValue(200);
      scrollWidthSpy = vi
        .spyOn(Element.prototype, 'scrollWidth', 'get')
        .mockReturnValue(4000);
    });

    afterEach(() => {
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
    });

    it('renders the visible window along the x axis', () => {
      const { container } = render(
        <VirtualList
          orientation="horizontal"
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      expect(port.style.height).toBe('200px');
      expect(getViewport(container).style.width).toBe('4000px');
      expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);

      scrollAlong(port, 400);
      expect(rowIndexes(container)).toEqual([10, 11, 12, 13, 14]);
    });

    it('positions items by logical inline-start offsets', () => {
      const { container } = render(
        <VirtualList
          orientation="horizontal"
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      scrollAlong(port, 400);
      const item10 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="10"]',
      );
      expect(item10!.style.insetInlineStart).toBe('400px');
      expect(item10!.style.width).toBe('40px');
      expect(item10!.style.height).toBe('100%');
    });

    it('applies the width prop to the port', () => {
      const { container } = render(
        <VirtualList
          orientation="horizontal"
          items={items}
          height={200}
          width={600}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      expect(port.style.width).toBe('600px');
    });

    it('measures dynamic widths via ResizeObserver', () => {
      rowWidthFor = (i) => 30 + (i % 3) * 30;
      const { container } = render(
        <VirtualList
          orientation="horizontal"
          items={Array.from({ length: 10 }, (_, i) => `D${i}`)}
          height={200}
          width={200}
          itemHeight={40}
          estimatedItemHeight={40}
          renderItem={renderItem}
        />,
      );
      expect(getViewport(container).style.width).toBe('570px');
      const viewport = getViewport(container);
      const item1 = viewport.querySelector<HTMLElement>('[data-index="1"]');
      expect(item1!.style.width).toBe('60px');
      const item3 = viewport.querySelector<HTMLElement>('[data-index="3"]');
      expect(item3!.style.insetInlineStart).toBe('180px');
    });

    it('aligns scrollToIndex along the x axis with auto and clamping', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          orientation="horizontal"
          items={items}
          height={200}
          itemHeight={40}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);

      act(() => ref.current!.scrollToIndex(50, 'start'));
      expect(port.scrollLeft).toBe(2000);

      act(() => ref.current!.scrollToIndex(50, 'center'));
      expect(port.scrollLeft).toBe(1920);

      act(() => ref.current!.scrollToIndex(50, 'end'));
      expect(port.scrollLeft).toBe(1840);

      scrollAlong(port, 2000);
      act(() => ref.current!.scrollToIndex(51));
      expect(port.scrollLeft).toBe(2000);

      act(() => ref.current!.scrollToIndex(99, 'start'));
      expect(port.scrollLeft).toBe(3800);

      act(() => ref.current!.scrollToIndex(0));
      expect(port.scrollLeft).toBe(0);
    });

    it('pins group headers to the inline-start edge', () => {
      const groups = [
        { startIndex: 0, key: 'a', render: () => 'Group A' },
        { startIndex: 10, key: 'b', render: () => 'Group B' },
        { startIndex: 50, key: 'c', render: () => 'Group C' },
      ];
      const { container } = render(
        <VirtualList
          orientation="horizontal"
          items={items}
          height={200}
          itemHeight={40}
          groups={groups}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);

      const headerOf = (key: string) =>
        container.querySelector<HTMLElement>(`[data-group-key="${key}"]`);

      expect(headerOf('a')!.style.insetInlineStart).toBe('0px');
      expect(headerOf('b')).toBeNull();

      scrollAlong(port, 460);
      expect(headerOf('a')).toBeNull();
      expect(headerOf('b')!.style.insetInlineStart).toBe('460px');

      scrollAlong(port, 1990);
      expect(headerOf('b')!.style.insetInlineStart).toBe('1980px');
      expect(headerOf('c')!.style.insetInlineStart).toBe('2000px');
    });

    it('keeps logical scroll semantics in RTL', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <div dir="rtl">
          <VirtualList
            ref={ref}
            orientation="horizontal"
            items={items}
            height={200}
            itemHeight={40}
            overscan={0}
            renderItem={renderItem}
          />
        </div>,
      );
      const port = (container.firstChild as HTMLElement)
        .firstChild as HTMLElement;

      scrollAlong(port, -400);
      expect(rowIndexes(container)).toEqual([10, 11, 12, 13, 14]);
      const item10 = container.querySelector<HTMLElement>('[data-index="10"]');
      expect(item10!.style.insetInlineStart).toBe('400px');

      scrollAlong(port, 0);
      const item0 = container.querySelector<HTMLElement>('[data-index="0"]');
      expect(item0!.style.insetInlineStart).toBe('0px');

      act(() => ref.current!.scrollToIndex(50, 'start'));
      expect(port.scrollLeft).toBe(-2000);
    });

    it('mirrors reverse along the x axis (parked at the inline end)', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          reverse
          orientation="horizontal"
          items={items}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      expect(port.scrollLeft).toBe(3800);
      expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);

      const item0 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="0"]',
      );
      expect(item0!.style.insetInlineEnd).toBe('0px');
      expect(item0!.style.insetInlineStart).toBe('');
      expect(getViewport(container).style.width).toBe('4000px');

      act(() => ref.current!.scrollToIndex(50, 'start'));
      expect(port.scrollLeft).toBe(1800);

      act(() => ref.current!.scrollToIndex(0, 'start'));
      expect(port.scrollLeft).toBe(3800);
    });

    it('logs a dev error and ignores columns in horizontal orientation', () => {
      const errorSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);
      try {
        const { container } = render(
          <VirtualList
            orientation="horizontal"
            columns={4}
            items={items}
            height={200}
            itemHeight={40}
            overscan={0}
            renderItem={renderItem}
          />,
        );
        expect(errorSpy).toHaveBeenCalledWith(
          expect.stringContaining('columns'),
        );
        expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);
      } finally {
        errorSpy.mockRestore();
      }
    });
  });

  describe('grid mode (columns)', () => {
    let clientWidthSpy: MockInstance;

    beforeEach(() => {
      clientWidthSpy = vi
        .spyOn(Element.prototype, 'clientWidth', 'get')
        .mockReturnValue(300);
    });

    afterEach(() => {
      clientWidthSpy.mockRestore();
    });

    const cells = Array.from({ length: 100 }, (_, i) => `Cell ${i}`);

    function cellIndexes(container: HTMLElement) {
      return [...container.querySelectorAll<HTMLElement>('[data-cell]')].map(
        (el) => Number(el.dataset.cell),
      );
    }

    it('renders the row × column window and sizes the spacer', () => {
      const { container } = render(
        <VirtualList
          items={cells}
          columns={8}
          columnWidth={100}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      expect(rowIndexes(container)).toEqual([0, 1, 2, 3, 4]);
      expect(cellIndexes(container)).toEqual([
        0, 1, 2, 8, 9, 10, 16, 17, 18, 24, 25, 26, 32, 33, 34,
      ]);
      const spacer = getViewport(container);
      expect(spacer.style.height).toBe('520px');
      expect(spacer.style.width).toBe('800px');
    });

    it('windows rows on vertical scroll', () => {
      const { container } = render(
        <VirtualList
          items={cells}
          columns={8}
          columnWidth={100}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 400);
      expect(rowIndexes(container)).toEqual([10, 11, 12]);
      expect(cellIndexes(container).slice(0, 3)).toEqual([80, 81, 82]);
      const row10 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="10"]',
      );
      expect(row10!.style.top).toBe('400px');
    });

    it('windows columns on horizontal scroll', () => {
      const { container } = render(
        <VirtualList
          items={cells}
          columns={8}
          columnWidth={100}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      scrollAlong(port, 200);
      expect(cellIndexes(container).slice(0, 3)).toEqual([2, 3, 4]);
      const inner = port.querySelector<HTMLElement>('[data-index="0"] > div');
      expect(inner!.style.marginInlineStart).toBe('200px');
    });

    it('renders the partial last row and sizes by row count', () => {
      const { container } = render(
        <VirtualList
          items={cells.slice(0, 10)}
          columns={4}
          columnWidth={100}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      expect(rowIndexes(container)).toEqual([0, 1, 2]);
      const row2 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="2"]',
      );
      const row2Cells = [...row2!.querySelectorAll<HTMLElement>('[data-cell]')];
      expect(row2Cells.map((el) => Number(el.dataset.cell))).toEqual([8, 9]);
      const spacer = getViewport(container);
      expect(spacer.style.height).toBe('120px');
      expect(spacer.style.width).toBe('400px');
    });

    it('measures dynamic row heights (the row is the measured unit)', () => {
      rowHeightFor = (i) => 30 + (i % 3) * 30;
      const { container } = render(
        <VirtualList
          items={cells.slice(0, 12)}
          columns={4}
          columnWidth={100}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          renderItem={renderItem}
        />,
      );
      expect(getViewport(container).style.height).toBe('180px');
      const row1 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="1"]',
      );
      expect(row1!.style.height).toBe('60px');
      const row2 = getViewport(container).querySelector<HTMLElement>(
        '[data-index="2"]',
      );
      expect(row2!.style.top).toBe('90px');
    });

    it('maps scrollToIndex onto the row and column axes', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <VirtualList
          ref={ref}
          items={cells}
          columns={8}
          columnWidth={100}
          height={200}
          itemHeight={40}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      Object.defineProperty(port, 'scrollHeight', {
        value: 520,
        configurable: true,
      });
      Object.defineProperty(port, 'scrollWidth', {
        value: 800,
        configurable: true,
      });

      act(() => ref.current!.scrollToIndex(40, 'start'));
      expect(port.scrollTop).toBe(200);
      expect(port.scrollLeft).toBe(0);

      act(() => ref.current!.scrollToIndex(45));
      expect(port.scrollTop).toBe(200);
      expect(port.scrollLeft).toBe(300);
      expect(cellIndexes(container).slice(0, 3)).toEqual([43, 44, 45]);
      expect(
        container.querySelector<HTMLElement>('[data-cell="45"]'),
      ).not.toBeNull();

      act(() => ref.current!.scrollToIndex(90, 'start'));
      expect(port.scrollTop).toBe(320);
    });

    it('keeps column scroll logical in RTL', () => {
      const ref = createRef<VirtualListHandle>();
      const { container } = render(
        <div dir="rtl">
          <VirtualList
            ref={ref}
            items={cells}
            columns={8}
            columnWidth={100}
            height={200}
            itemHeight={40}
            overscan={0}
            renderItem={renderItem}
          />
        </div>,
      );
      const port = (container.firstChild as HTMLElement)
        .firstChild as HTMLElement;
      Object.defineProperty(port, 'scrollWidth', {
        value: 800,
        configurable: true,
      });

      scrollAlong(port, -200);
      expect(cellIndexes(container).slice(0, 3)).toEqual([2, 3, 4]);

      act(() => ref.current!.scrollToIndex(45));
      expect(port.scrollLeft).toBe(-300);
    });

    it('aligns group headers to rows in grid mode', () => {
      const groups = [
        { startIndex: 0, key: 'a', render: () => 'Group A' },
        { startIndex: 40, key: 'b', render: () => 'Group B' },
      ];
      const { container } = render(
        <VirtualList
          items={cells}
          columns={8}
          columnWidth={100}
          height={200}
          itemHeight={40}
          groups={groups}
          overscan={0}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      expect(
        container.querySelector<HTMLElement>('[data-group-key="a"]')!.style
          .top,
      ).toBe('0px');
      expect(container.querySelector('[data-group-key="b"]')).toBeNull();

      scrollToList(port, 200);
      expect(container.querySelector('[data-group-key="a"]')).toBeNull();
      expect(
        container.querySelector<HTMLElement>('[data-group-key="b"]')!.style
          .top,
      ).toBe('200px');
    });
  });

  describe('end reached (onEndReached)', () => {
    let scrollHeightSpy: MockInstance;
    let scrollWidthSpy: MockInstance;

    beforeEach(() => {
      scrollHeightSpy = vi
        .spyOn(Element.prototype, 'scrollHeight', 'get')
        .mockReturnValue(4000);
      scrollWidthSpy = vi
        .spyOn(Element.prototype, 'scrollWidth', 'get')
        .mockReturnValue(4000);
    });

    afterEach(() => {
      scrollHeightSpy.mockRestore();
      scrollWidthSpy.mockRestore();
    });

    it('fires once when scrolled into the threshold zone (boundary-exact)', () => {
      const onEndReached = vi.fn();
      const { container } = render(
        <VirtualList
          items={items}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 3399);
      expect(onEndReached).not.toHaveBeenCalled();
      scrollToList(port, 3400);
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollToList(port, 3500);
      scrollToList(port, 3450);
      expect(onEndReached).toHaveBeenCalledTimes(1);
    });

    it('re-arms after scrolling back out of the zone', () => {
      const onEndReached = vi.fn();
      const { container } = render(
        <VirtualList
          items={items}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 3400);
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollToList(port, 0);
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollToList(port, 3400);
      expect(onEndReached).toHaveBeenCalledTimes(2);
    });

    it('honors a custom endReachedThreshold', () => {
      const onEndReached = vi.fn();
      const { container } = render(
        <VirtualList
          items={items}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
          endReachedThreshold={600}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 2999);
      expect(onEndReached).not.toHaveBeenCalled();
      scrollToList(port, 3000);
      expect(onEndReached).toHaveBeenCalledTimes(1);
    });

    it('fires on mount for short content and chains when growth stays in-zone', () => {
      scrollHeightSpy.mockReturnValue(300);
      const onEndReached = vi.fn();
      const { rerender } = render(
        <VirtualList
          items={items.slice(0, 5)}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollHeightSpy.mockReturnValue(500);
      rerender(
        <VirtualList
          items={items.slice(0, 10)}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      expect(onEndReached).toHaveBeenCalledTimes(2);
    });

    it('does not re-fire on growth that leaves the zone until scrolled again', () => {
      const onEndReached = vi.fn();
      const { container, rerender } = render(
        <VirtualList
          items={items}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 3400);
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollHeightSpy.mockReturnValue(5000);
      rerender(
        <VirtualList
          items={[...items, 'Extra 1', 'Extra 2']}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollToList(port, 4400);
      expect(onEndReached).toHaveBeenCalledTimes(2);
    });

    it('works along the horizontal axis', () => {
      const onEndReached = vi.fn();
      const { container } = render(
        <VirtualList
          orientation="horizontal"
          items={items}
          height={200}
          width={400}
          itemHeight={80}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      const port = getScrollport(container);
      scrollAlong(port, 3399);
      expect(onEndReached).not.toHaveBeenCalled();
      scrollAlong(port, 3400);
      expect(onEndReached).toHaveBeenCalledTimes(1);
    });

    it('mirrors the end edge to the scroll start in reverse mode', () => {
      const onEndReached = vi.fn();
      const { container } = render(
        <VirtualList
          reverse
          items={items}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
          onEndReached={onEndReached}
        />,
      );
      const port = getScrollport(container);
      expect(port.scrollTop).toBe(3600);
      expect(onEndReached).not.toHaveBeenCalled();
      scrollToList(port, 200);
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollToList(port, 150);
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollToList(port, 3600);
      expect(onEndReached).toHaveBeenCalledTimes(1);
      scrollToList(port, 100);
      expect(onEndReached).toHaveBeenCalledTimes(2);
    });

    it('is silent without a handler', () => {
      const { container } = render(
        <VirtualList
          items={items}
          height={400}
          itemHeight={40}
          renderItem={renderItem}
        />,
      );
      const port = getScrollport(container);
      scrollToList(port, 3400);
      expect(screen.getByText('Item 85')).toBeInTheDocument();
      expect(() => {
        scrollToList(port, 0);
        scrollToList(port, 3400);
      }).not.toThrow();
    });
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <>
        <VirtualList
          items={items}
          height={200}
          itemHeight={40}
          renderItem={renderItem}
        />
        <VirtualList
          reverse
          items={items.slice(0, 10)}
          height={200}
          itemHeight={40}
          renderItem={renderItem}
        />
        <VirtualList
          items={items.slice(0, 10)}
          height={200}
          itemHeight={40}
          estimatedItemHeight={40}
          groups={[
            { startIndex: 0, key: 'a', render: () => <h4>Group A</h4> },
            { startIndex: 5, key: 'b', render: () => <h4>Group B</h4> },
          ]}
          renderItem={renderItem}
        />
        <VirtualList
          orientation="horizontal"
          items={items.slice(0, 10)}
          height={200}
          itemHeight={80}
          overscan={0}
          renderItem={renderItem}
        />
        <VirtualList
          items={items.slice(0, 24)}
          columns={4}
          columnWidth={100}
          height={200}
          itemHeight={60}
          overscan={0}
          renderItem={renderItem}
        />
      </>,
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
