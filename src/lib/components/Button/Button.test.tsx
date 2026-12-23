import type { SyntheticEvent } from 'react';

import { expect } from 'vitest';
import {render, screen, cleanup} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Button from './Button';
import ButtonLink from './ButtonLink';
import {buttonVariants, buttonSizes} from './index';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('has type="button" by default', () => {
    render(<Button>OK</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('supports type="submit" and triggers native form submission', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SyntheticEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Save</Button>
      </form>
    );
    const submit = screen.getByRole('button', { name: 'Save' });
    expect(submit).toHaveAttribute('type', 'submit');
    await user.click(submit);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('supports type="reset" inside a form', async () => {
    const user = userEvent.setup();
    render(
      <form>
        <input aria-label="name" defaultValue="old" />
        <Button type="reset">Reset</Button>
      </form>
    );
    const input = screen.getByLabelText('name');
    await user.clear(input);
    await user.type(input, 'new');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(input).toHaveValue('old');
  });

  it('does not forward type to polymorphic non-button elements', () => {
    render(<Button as="a" href="/docs" type="submit">Docs</Button>);
    expect(screen.getByRole('link', { name: 'Docs' })).not.toHaveAttribute('type');
  });

  it('applies className', () => {
    render(<Button className="custom">OK</Button>);
    expect(screen.getByRole('button')).toHaveClass('custom');
  });

  it('forwards native button props', () => {
    render(<Button disabled aria-label="submit">OK</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-label', 'submit');
  });

  it('calls onClick handler', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>OK</Button>);
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not fire onClick when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>OK</Button>);
    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders square button', () => {
    render(<Button square>X</Button>);
    expect(screen.getByRole('button', { name: 'X' })).toBeInTheDocument();
  });

  describe('as polymorphism', () => {
    it("as='a' renders a real anchor: href lands on <a>, no type attr", () => {
      render(<Button as='a' href='/docs'>Docs</Button>);
      const link = screen.getByRole('link', { name: 'Docs' });
      expect(link.tagName).toBe('A');
      expect(link).toHaveAttribute('href', '/docs');
      expect(link).not.toHaveAttribute('type');
      expect(link.className).toContain('solid');
    });

    it("as='a' busy state: aria-disabled instead of disabled, spinner rendered", () => {
      render(<Button as='a' href='/run' loading aria-label='Run'>Run</Button>);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-busy', 'true');
      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).not.toHaveAttribute('disabled');
    });

    it('as with a component: wiring (href passthrough + skin) reaches the inner element', () => {
      function RouterLink({ to, children, ...rest }: { to: string; children: React.ReactNode } & Record<string, unknown>) {
        return <a href={to} {...rest}>{children}</a>;
      }
      render(<Button as={RouterLink} to='/routed'>Go</Button>);
      const link = screen.getByRole('link', { name: 'Go' });
      expect(link).toHaveAttribute('href', '/routed');
      expect(link).toHaveAttribute('data-slot', 'button-link');
    });
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <>
        <Button>Save changes</Button>
        <Button square disabled aria-label="Close panel">X</Button>
      </>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  describe('loading', () => {
    it('locks the control: disabled + aria-busy while the label keeps the accessible name', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Button loading onClick={onClick}>Save</Button>);
      const btn = screen.getByRole('button', { name: 'Save' });
      expect(btn).toBeDisabled();
      expect(btn).toHaveAttribute('aria-busy', 'true');
      expect(btn).toHaveAttribute('data-loading');
      await user.click(btn);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('busy does not re-enable an explicitly disabled button', () => {
      render(<Button loading disabled>Save</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('renders a spinner indicator by default, aria-hidden (aria-busy announces the phase)', () => {
      render(<Button loading>Save</Button>);
      const indicator = screen.getByRole('button', { name: 'Save' })
        .querySelector("[data-slot='indicator']");
      expect(indicator).not.toBeNull();
      expect(indicator).toHaveAttribute('aria-hidden', 'true');
      expect(indicator!.querySelector("[data-slot='spinner']")).not.toBeNull();
    });

    it('object form: custom icon is aria-hidden, custom text replaces the label ink', () => {
      render(
        <Button loading={{ icon: <svg data-testid='busy-icon' />, text: 'Saving…' }}>
          Save
        </Button>
      );
      const btn = screen.getByRole('button', { name: 'Saving…' });
      expect(screen.getByTestId('busy-icon')).toBeInTheDocument();
      expect(btn.querySelector("[data-slot='indicator']")).toHaveAttribute('aria-hidden', 'true');
      expect(screen.queryByText('Save')).not.toBeInTheDocument();
    });

    it('clears busy state when loading flips back to false', () => {
      const { rerender } = render(<Button loading>Save</Button>);
      rerender(<Button>Save</Button>);
      const btn = screen.getByRole('button');
      expect(btn).not.toBeDisabled();
      expect(btn).not.toHaveAttribute('aria-busy');
      expect(btn.querySelector("[data-slot='indicator']")).toBeNull();
    });

    it('idle DOM stays flat — no label wrapper outside the busy phase', () => {
      render(<Button>Save</Button>);
      const btn = screen.getByRole('button', { name: 'Save' });
      expect(btn.querySelector("[data-slot='label']")).toBeNull();
      expect(btn.innerHTML).toBe('Save');
    });

    it('busy wraps the label span and unwraps it when the phase lifts', () => {
      const { rerender } = render(<Button loading>Save</Button>);
      const btn = screen.getByRole('button');
      expect(btn.querySelector("[data-slot='label']")).not.toBeNull();
      rerender(<Button>Save</Button>);
      expect(btn.querySelector("[data-slot='label']")).toBeNull();
      expect(btn.querySelector("[data-slot='indicator']")).toBeNull();
      expect(btn.innerHTML).toBe('Save');
    });
  });
});

describe('ButtonLink', () => {
  it('renders a real anchor carrying href — button skin, link semantics', () => {
    render(<ButtonLink href='/page/2'>Next page</ButtonLink>);
    const link = screen.getByRole('link', { name: 'Next page' });
    expect(link).toHaveAttribute('href', '/page/2');
    expect(link.tagName).toBe('A');
  });

  it('wears Button’s full skin — every Button class plus the anchor reset', () => {
    const combos: {
      variant: 'solid' | 'outline' | 'ghost';
      size: 'sm' | 'md' | 'lg';
      square?: boolean;
    }[] = [
      {variant: 'solid', size: 'md'},
      {variant: 'outline', size: 'sm'},
      {variant: 'ghost', size: 'lg'},
      {variant: 'outline', size: 'md', square: true}
    ];

    for (const {variant, size, square} of combos) {
      const {unmount: unmountButton} = render(
        <Button variant={variant} size={size} square={square}>
          B
        </Button>
      );
      const buttonClasses = new Set(
        screen.getByRole('button').classList
      );
      unmountButton();

      render(
        <ButtonLink variant={variant} size={size} square={square} href='/x'>
          L
        </ButtonLink>
      );
      const linkEl = screen.getByRole('link');
      for (const cls of buttonClasses) {
        expect(linkEl.classList).toContain(cls);
      }
      cleanup();
    }
  });

  it('forwards native anchor attrs and className', () => {
    render(
      <ButtonLink
        href='https://example.com'
        target='_blank'
        rel='noopener noreferrer'
        download
        className='custom'
      >
        Docs
      </ButtonLink>
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('download');
    expect(link).toHaveClass('custom');
  });

  it('supports the router `as` composition shape: injected href/onClick', async () => {
    const user = userEvent.setup();
    const seen: string[] = [];

    function RouterLink({to, children}: {to: string; children: React.ReactNode}) {
      return (
        <ButtonLink
          href={to}
          data-testid='router-link'
          onClick={(event) => {
            event.preventDefault();
            seen.push(to);
          }}
        >
          {children}
        </ButtonLink>
      );
    }

    render(<RouterLink to='/articles?offset=10'>Next</RouterLink>);
    const link = screen.getByTestId('router-link');
    expect(link).toHaveAttribute('href', '/articles?offset=10');

    await user.click(link);
    expect(seen).toEqual(['/articles?offset=10']);
  });

  it('forwards the ref to the anchor', () => {
    const ref = {current: null as HTMLAnchorElement | null};
    render(<ButtonLink ref={ref} href='/x'>X</ButtonLink>);
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
    expect(ref.current?.tagName).toBe('A');
  });

  it('renders the anchor-disabled state through aria-disabled', () => {
    render(
      <ButtonLink href='/prev' aria-disabled tabIndex={-1}>
        ← Previous
      </ButtonLink>
    );
    const link = screen.getByRole('link', { name: '← Previous' });
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <>
        <ButtonLink href='/next'>Next page</ButtonLink>
        <ButtonLink href='/prev' variant='outline' aria-disabled tabIndex={-1}>
          ← Previous
        </ButtonLink>
      </>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  describe('loading', () => {
    it('busy anchor reports aria-busy and forces aria-disabled (anchors have no disabled attr)', () => {
      render(
        <ButtonLink href='/long-task' loading tabIndex={-1}>
          Export
        </ButtonLink>
      );
      const link = screen.getByRole('link', { name: 'Export' });
      expect(link).toHaveAttribute('aria-busy', 'true');
      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).toHaveAttribute('data-loading');
      expect(link.querySelector("[data-slot='spinner']")).not.toBeNull();
    });

    it('explicit aria-disabled stays put when busy lifts', () => {
      const { rerender } = render(
        <ButtonLink href='/x' loading aria-disabled tabIndex={-1}>X</ButtonLink>
      );
      rerender(<ButtonLink href='/x' aria-disabled>X</ButtonLink>);
      const link = screen.getByRole('link');
      expect(link).not.toHaveAttribute('aria-busy');
      expect(link).toHaveAttribute('aria-disabled', 'true');
    });
  });

  describe('deprecation notice', () => {
    const importFresh = async () => {
      vi.resetModules();
      const { default: FreshButtonLink } = await import('./ButtonLink');
      const warn = vi
        .spyOn(console, 'warn')
        .mockImplementation(() => undefined);
      return { FreshButtonLink, warn };
    };

    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllEnvs();
    });

    it('warns once per page load across renders, naming the replacement', async () => {
      const { FreshButtonLink, warn } = await importFresh();
      const { rerender } = render(
        <FreshButtonLink href='/x'>First</FreshButtonLink>
      );
      rerender(
        <FreshButtonLink href='/x' variant='outline'>
          Second
        </FreshButtonLink>
      );

      expect(screen.getByRole('link', { name: 'Second' })).toBeInTheDocument();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(
        "[haze-ui] ButtonLink is deprecated — use <Button as='a'> instead; the alias is removed in the next major."
      );
    });

    it('stays silent in a production build', async () => {
      vi.stubEnv('NODE_ENV', 'production');
      const { FreshButtonLink, warn } = await importFresh();
      const { rerender } = render(
        <FreshButtonLink href='/x'>First</FreshButtonLink>
      );
      rerender(<FreshButtonLink href='/x'>Second</FreshButtonLink>);

      expect(screen.getByRole('link', { name: 'Second' })).toBeInTheDocument();
      expect(warn).not.toHaveBeenCalled();
    });
  });
});

describe('buttonVariants / buttonSizes exports', () => {
  it('exposes the variant skin classes for composition', () => {
    expect(Object.keys(buttonVariants)).toEqual(['solid', 'outline', 'ghost']);
    for (const cls of Object.values(buttonVariants)) {
      expect(cls).toBeTruthy();
    }
  });

  it('exposes the size skin classes for composition', () => {
    expect(Object.keys(buttonSizes)).toEqual(['sm', 'md', 'lg']);
    for (const cls of Object.values(buttonSizes)) {
      expect(cls).toBeTruthy();
    }
  });

  it('are the exact classes Button wears', () => {
    render(<Button variant="outline" size="lg">Skin</Button>);
    const button = screen.getByRole('button', { name: 'Skin' });
    expect(button).toHaveClass(buttonVariants.outline);
    expect(button).toHaveClass(buttonSizes.lg);
  });
});
