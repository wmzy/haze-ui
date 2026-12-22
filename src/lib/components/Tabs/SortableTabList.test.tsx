import { useState } from 'react';

import { expect } from 'vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SortableTabList from './SortableTabList';
import { edgeScrollDelta } from './edge-scroll';
import Tab from './Tab';
import TabPanel from './TabPanel';
import Tabs from './Tabs';

type FixtureTab = { value: string; label: string };

function SortableTabsFixture({
  tabs,
  defaultValue = 'one',
  onReorder,
}: {
  tabs: FixtureTab[];
  defaultValue?: string;
  onReorder?: (nextOrder: number[]) => void;
}) {
  const [order, setOrder] = useState(tabs.map((_, index) => index));
  return (
    <Tabs value={defaultValue}>
      <SortableTabList
        onReorder={(nextOrder) => {
          setOrder(nextOrder);
          onReorder?.(nextOrder);
        }}
      >
        {order.map((index) => {
          const tab = tabs[index]!;
          return (
            <Tab key={tab.value} value={tab.value}>
              {tab.label}
            </Tab>
          );
        })}
      </SortableTabList>
      {tabs.map((tab) => (
        <TabPanel key={tab.value} value={tab.value}>
          Panel {tab.label}
        </TabPanel>
      ))}
    </Tabs>
  );
}

describe('SortableTabList', () => {
  const plainTabs = [
    { value: 'one', label: 'Tab 1' },
    { value: 'two', label: 'Tab 2' },
    { value: 'three', label: 'Tab 3' },
  ];

  const giveTabsDistinctRects = () => {
    screen.getByRole('tablist').querySelectorAll(':scope > span').forEach((tab, index) => {
      const left = index * 120;
      tab.getBoundingClientRect = () =>
        ({
          x: left,
          y: 0,
          top: 0,
          left,
          right: left + 100,
          bottom: 32,
          width: 100,
          height: 32,
          toJSON: () => ({}),
        });
    });
  };

  it('reorders tabs through the full keyboard flow (lift → move → drop)', async () => {
    const user = userEvent.setup();
    render(<SortableTabsFixture tabs={plainTabs} />);
    giveTabsDistinctRects();
    screen.getByRole('tab', { name: 'Tab 1' }).focus();
    await user.keyboard(' ');
    await user.keyboard('{ArrowRight}');
    await user.keyboard('{ArrowRight}');
    await user.keyboard(' ');
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Tab 2',
      'Tab 3',
      'Tab 1',
    ]);
  });

  it('reports the index permutation via onReorder', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    render(
      <Tabs value="one">
        <SortableTabList onReorder={onReorder}>
          <Tab value="one">Tab 1</Tab>
          <Tab value="two">Tab 2</Tab>
          <Tab value="three">Tab 3</Tab>
        </SortableTabList>
      </Tabs>,
    );
    giveTabsDistinctRects();
    screen.getByRole('tab', { name: 'Tab 2' }).focus();
    await user.keyboard(' {ArrowLeft} ');
    expect(onReorder).toHaveBeenCalledWith([1, 0, 2]);
  });

  it('does not call onReorder when the drag is cancelled with Escape', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    render(
      <Tabs value="one">
        <SortableTabList onReorder={onReorder}>
          <Tab value="one">Tab 1</Tab>
          <Tab value="two">Tab 2</Tab>
        </SortableTabList>
      </Tabs>,
    );
    giveTabsDistinctRects();
    screen.getByRole('tab', { name: 'Tab 1' }).focus();
    await user.keyboard(' {ArrowRight}{Escape}');
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('restores focus to the dragged tab after a keyboard reorder', async () => {
    const user = userEvent.setup();
    render(<SortableTabsFixture tabs={plainTabs} />);
    giveTabsDistinctRects();
    screen.getByRole('tab', { name: 'Tab 2' }).focus();
    await user.keyboard(' {ArrowLeft} ');
    const dragged = screen.getByRole('tab', { name: 'Tab 2' });
    await waitFor(() => expect(dragged).toHaveFocus());
  });

  it('never arms the edge auto-scroll during a keyboard drag', async () => {
    const user = userEvent.setup();
    render(<SortableTabsFixture tabs={plainTabs} />);
    giveTabsDistinctRects();
    const strip = document.querySelector<HTMLElement>(
      "[data-slot='tab-list']"
    );
    if (strip === null) throw new Error('tab-list not found');
    const writes: number[] = [];
    const descriptor = Object.getOwnPropertyDescriptor(
      Element.prototype,
      'scrollLeft'
    );
    vi.spyOn(Element.prototype, 'scrollLeft', 'set').mockImplementation(
      function (this: Element, next: number) {
        writes.push(next);
        descriptor?.set?.call(this, next);
      }
    );
    screen.getByRole('tab', { name: 'Tab 1' }).focus();
    await user.keyboard(' {ArrowRight}');
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(writes).toEqual([]);
    await user.keyboard('{Escape}');
  });

  it('keeps the selection on its tab (not its index) through a completed drag', async () => {
    const user = userEvent.setup();
    render(<SortableTabsFixture tabs={plainTabs} defaultValue="one" />);
    giveTabsDistinctRects();
    screen.getByRole('tab', { name: 'Tab 2' }).focus();
    await user.keyboard(' {ArrowLeft} ');
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Tab 2',
      'Tab 1',
      'Tab 3',
    ]);
    const selected = screen.getByRole('tab', { name: 'Tab 1' });
    expect(selected).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('keeps the tablist roving model when not dragging', async () => {
    const user = userEvent.setup();
    render(<SortableTabsFixture tabs={plainTabs} />);
    screen.getByRole('tab', { name: 'Tab 1' }).focus();
    await user.keyboard('{ArrowRight}');
    const next = screen.getByRole('tab', { name: 'Tab 2' });
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute('aria-selected', 'true');
    expect(next).toHaveAttribute('tabindex', '0');
  });

  it('lifts and reorders a closable tab; Delete still closes it', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    const onClose = vi.fn();
    render(
      <Tabs value="two">
        <SortableTabList onReorder={onReorder}>
          <Tab value="one">Tab 1</Tab>
          <Tab value="two" closable onClose={onClose}>
            Tab 2
          </Tab>
          <Tab value="three">Tab 3</Tab>
        </SortableTabList>
      </Tabs>,
    );
    giveTabsDistinctRects();
    screen.getByRole('tab', { name: 'Tab 2' }).focus();
    await user.keyboard(' {ArrowRight} ');
    expect(onReorder).toHaveBeenCalledWith([0, 2, 1]);
    screen.getByRole('tab', { name: 'Tab 2' }).focus();
    await user.keyboard('{Delete}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('renders closable and status affordances inside the sortable wrappers', () => {
    render(
      <Tabs value="one">
        <SortableTabList>
          <Tab value="one" status="syncing">
            Tab 1
          </Tab>
          <Tab value="two" closable>
            Tab 2
          </Tab>
        </SortableTabList>
        <TabPanel value="one">Panel 1</TabPanel>
        <TabPanel value="two">Panel 2</TabPanel>
      </Tabs>,
    );
    const close = screen.getByRole('button', { name: 'Close' });
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toContainElement(close);
    expect(screen.getByRole('tab', { name: /Tab 1.*Syncing/ })).toContainElement(
      document.querySelector("[data-slot='tab-status-dot']"),
    );
    for (const wrapper of screen.getByRole('tablist').children) {
      expect(wrapper).toHaveAttribute('data-slot', 'sortable-tab');
    }
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <Tabs value="one">
        <SortableTabList onReorder={() => undefined}>
          <Tab value="one" status="dirty">
            Tab 1
          </Tab>
          <Tab value="two" closable onClose={() => undefined}>
            Tab 2
          </Tab>
        </SortableTabList>
        <TabPanel value="one">Panel 1</TabPanel>
        <TabPanel value="two">Panel 2</TabPanel>
      </Tabs>,
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  describe('edge auto-scroll', () => {
    const strip = { left: 0, right: 400 };

    it('scrolls right while the pointer hovers the right edge', () => {
      expect(edgeScrollDelta(strip, 400)).toBe(10);
      expect(edgeScrollDelta(strip, 360)).toBe(10);
    });

    it('scrolls left while the pointer hovers the left edge', () => {
      expect(edgeScrollDelta(strip, 0)).toBe(-10);
      expect(edgeScrollDelta(strip, 48)).toBe(-10);
    });

    it('holds still mid-strip', () => {
      expect(edgeScrollDelta(strip, 200)).toBe(0);
      expect(edgeScrollDelta(strip, 50)).toBe(0);
      expect(edgeScrollDelta(strip, 350)).toBe(0);
    });
  });
});
