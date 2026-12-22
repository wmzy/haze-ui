import { useState } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SortableTagGroup from './SortableTagGroup';
import TagGroupItem from './TagGroupItem';

function applyOrder<T>(list: T[], order: number[]): T[] {
  return order.flatMap((index) => {
    const item = list[index];
    return item === undefined ? [] : [item];
  });
}

function ReorderableTagGroup() {
  const [tags, setTags] = useState(['React', 'Vue', 'Angular']);
  return (
    <SortableTagGroup onReorder={(order) => setTags(applyOrder(tags, order))}>
      {tags.map((tag) => (
        <TagGroupItem key={tag}>{tag}</TagGroupItem>
      ))}
    </SortableTagGroup>
  );
}

describe('SortableTagGroup', () => {
  const giveChipsDistinctRects = () => {
    screen.getByRole('group').querySelectorAll(':scope > span').forEach((chip, index) => {
      const left = index * 26;
      chip.getBoundingClientRect = () =>
        ({
          x: left,
          y: 0,
          top: 0,
          left,
          right: left + 20,
          bottom: 20,
          width: 20,
          height: 20,
          toJSON: () => ({}),
        });
    });
  };

  it('reorders chips through the full keyboard flow (lift → move → drop)', async () => {
    const user = userEvent.setup();
    render(<ReorderableTagGroup />);
    giveChipsDistinctRects();
    screen.getByRole('button', { name: 'React' }).focus();
    await user.keyboard(' ');
    await user.keyboard('{ArrowRight}');
    await user.keyboard('{ArrowRight}');
    await user.keyboard(' ');
    expect(screen.getAllByRole('button').map((chip) => chip.textContent)).toEqual([
      'Vue',
      'Angular',
      'React',
    ]);
  });

  it('reports the index permutation via onReorder', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    render(
      <SortableTagGroup onReorder={onReorder}>
        <TagGroupItem>React</TagGroupItem>
        <TagGroupItem>Vue</TagGroupItem>
        <TagGroupItem>Angular</TagGroupItem>
      </SortableTagGroup>,
    );
    giveChipsDistinctRects();
    screen.getByRole('button', { name: 'Vue' }).focus();
    await user.keyboard(' {ArrowLeft} ');
    expect(onReorder).toHaveBeenCalledWith([1, 0, 2]);
  });

  it('does not call onReorder when the drag is cancelled with Escape', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    render(
      <SortableTagGroup onReorder={onReorder}>
        <TagGroupItem>React</TagGroupItem>
        <TagGroupItem>Vue</TagGroupItem>
      </SortableTagGroup>,
    );
    giveChipsDistinctRects();
    screen.getByRole('button', { name: 'React' }).focus();
    await user.keyboard(' {ArrowRight}{Escape}');
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('wires chips with sortable semantics', () => {
    render(
      <SortableTagGroup>
        <TagGroupItem>React</TagGroupItem>
      </SortableTagGroup>,
    );
    const chip = screen.getByRole('button', { name: 'React' });
    expect(chip).toHaveAttribute('aria-roledescription', 'sortable');
    expect(chip).toHaveAttribute('tabindex', '0');
    expect(chip).toHaveAccessibleDescription(/press the space bar/i);
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <SortableTagGroup onReorder={() => undefined}>
        <TagGroupItem onClose={() => undefined}>React</TagGroupItem>
        <TagGroupItem>Vue</TagGroupItem>
        <TagGroupItem>Angular</TagGroupItem>
      </SortableTagGroup>,
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
