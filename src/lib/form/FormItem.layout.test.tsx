import type {FormItemClassNames} from './FormItem';

import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {Form, createForm} from 'react-f0rm';

import {InputCore} from '../components/Input';

import {FormItem} from '.';
import {
  controlColumn,
  item,
  itemHorizontal,
  itemInline,
  labelColumn,
  labelText
} from './form-item-styles';

type Values = {name: string; email: string};

type LayoutExtra = {
  layout?: 'vertical' | 'horizontal' | 'inline';
  labelWidth?: number | string;
  labelAlign?: 'left' | 'right';
  classNames?: FormItemClassNames;
};

function renderItem(extra: LayoutExtra = {}) {
  const form = createForm<Values>({initialValues: {name: '', email: ''}});
  const utils = render(
    <Form form={form} onSubmit={() => undefined}>
      <FormItem
        form={form}
        name='email'
        label='Email'
        input={InputCore}
        data-testid='email-input'
        validate={(v: string) =>
          v.includes('@') ? undefined : 'must be an email'
        }
        {...extra}
      />
      <button type='submit'>Submit</button>
    </Form>
  );
  const input = screen.getByTestId('email-input');
  const label = screen.getByText('Email');
  return {
    input,
    label,
    root: label.parentElement!,
    unmount: utils.unmount
  };
}

describe('FormItem layout', () => {
  it('default layout renders the historical vertical DOM', () => {
    const {root, input, label} = renderItem();

    expect(root).toHaveClass(item);
    expect(root).not.toHaveClass(itemHorizontal);
    expect(root).not.toHaveClass(itemInline);
    expect(root.children).toHaveLength(2);
    expect(root.children[0]).toBe(label);
    expect(root.children[1]).toBe(input);
    expect(input.parentElement).toBe(root);
    expect(label).toHaveClass(labelText);
    expect(label).not.toHaveClass(labelColumn);
    expect(label).toHaveAttribute('for', input.id);
  });

  it('horizontal layout: label column + control column, error under the control', async () => {
    const user = userEvent.setup();
    const {root, input, label} = renderItem({layout: 'horizontal'});

    expect(root).toHaveClass(itemHorizontal);
    expect(root).not.toHaveClass(item);
    expect(root.children).toHaveLength(2);
    expect(root.children[0]).toBe(label);
    const column = root.children[1] as HTMLElement;
    expect(column).toHaveClass(controlColumn);
    expect(input.parentElement).toBe(column);
    expect(label).toHaveClass(labelColumn);
    expect(label).toHaveAttribute('for', input.id);

    await user.click(screen.getByRole('button', {name: 'Submit'}));
    const alert = screen.getByRole('alert');
    expect(alert.tagName).toBe('SPAN');
    expect(alert.parentElement).toBe(column);
    expect(root.children).toHaveLength(2);
    expect(input).toHaveAttribute('aria-describedby', alert.id);
  });

  it('inline layout keeps the flat child order: label, control, error', async () => {
    const user = userEvent.setup();
    const {root, input, label} = renderItem({layout: 'inline'});

    expect(root).toHaveClass(itemInline);
    expect(root).not.toHaveClass(item);
    expect(input.parentElement).toBe(root);

    await user.click(screen.getByRole('button', {name: 'Submit'}));
    const alert = screen.getByRole('alert');
    expect(root.children).toHaveLength(3);
    expect(root.children[0]).toBe(label);
    expect(root.children[1]).toBe(input);
    expect(root.children[2]).toBe(alert);
    expect(input).toHaveAttribute('aria-describedby', alert.id);
    expect(label).toHaveAttribute('for', input.id);
  });

  it('labelWidth number is applied as px', () => {
    const {label} = renderItem({layout: 'horizontal', labelWidth: 80});
    expect(label.style.width).toBe('80px');
  });

  it('labelWidth string is applied verbatim', () => {
    const {label} = renderItem({layout: 'horizontal', labelWidth: '12em'});
    expect(label.style.width).toBe('12em');
  });

  it('labelWidth omitted leaves the label width auto', () => {
    const {label} = renderItem({layout: 'horizontal'});
    expect(label.style.width).toBe('');
  });

  it('labelAlign defaults to right and accepts left', () => {
    const {label, unmount} = renderItem({layout: 'horizontal'});
    expect(label.style.textAlign).toBe('right');
    unmount();

    const {label: leftAligned} = renderItem({
      layout: 'horizontal',
      labelAlign: 'left'
    });
    expect(leftAligned.style.textAlign).toBe('left');
  });

  it('vertical layout ignores labelWidth and labelAlign', () => {
    const {label} = renderItem({labelWidth: 80, labelAlign: 'left'});
    expect(label.style.width).toBe('');
    expect(label.style.textAlign).toBe('');
    expect(label).not.toHaveClass(labelColumn);
  });

  it('keeps the a11y contract identical across all three layouts', async () => {
    const user = userEvent.setup();
    for (const layout of ['vertical', 'horizontal', 'inline'] as const) {
      const {input, unmount} = renderItem({layout});

      await user.click(screen.getByRole('button', {name: 'Submit'}));

      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent('must be an email');
      expect(screen.getByText('Email')).toHaveAttribute('for', input.id);
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('aria-describedby', alert.id);
      unmount();
    }
  });
});

describe('FormItem classNames slots', () => {
  it('applies root/label/control slot classes in the vertical layout', () => {
    const {root, label, input} = renderItem({
      classNames: {
        root: 'slot-root',
        label: 'slot-label',
        control: 'slot-control'
      }
    });

    expect(root).toHaveAttribute('data-slot', 'form-item');
    expect(root).toHaveClass('slot-root');
    expect(label).toHaveAttribute('data-slot', 'label');
    expect(label).toHaveClass('slot-label');
    expect(input).toHaveClass('slot-control');
  });

  it('applies the controlColumn and error slot classes in the horizontal layout', async () => {
    const user = userEvent.setup();
    const {root, unmount} = renderItem({
      layout: 'horizontal',
      classNames: {controlColumn: 'slot-col', error: 'slot-error'}
    });

    const column = root.children[1] as HTMLElement;
    expect(column).toHaveAttribute('data-slot', 'control-column');
    expect(column).toHaveClass('slot-col');

    await user.click(screen.getByRole('button', {name: 'Submit'}));
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('data-slot', 'error');
    expect(alert).toHaveClass('slot-error');
    unmount();
  });

  it('merges classNames.control with asProps.className on the as channel', () => {
    const form = createForm<Values>({initialValues: {name: '', email: ''}});
    render(
      <Form form={form} onSubmit={() => undefined}>
        <FormItem
          form={form}
          name='email'
          as={InputCore}
          asProps={{className: 'from-as-props'}}
          classNames={{control: 'slot-control'}}
        />
      </Form>
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('from-as-props');
    expect(input).toHaveClass('slot-control');
  });
});
