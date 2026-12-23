import type { ReactElement } from 'react';

import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { useForm } from 'react-f0rm';

import Accordion from './components/Accordion/Accordion';
import AccordionItem from './components/Accordion/AccordionItem';
import Banner from './components/Banner/Banner';
import Button from './components/Button/Button';
import ButtonLink from './components/Button/ButtonLink';
import ChatMessage from './components/ChatMessage/ChatMessage';
import Checkbox from './components/Checkbox/Checkbox';
import Combobox from './components/Combobox/Combobox';
import Datepicker from './components/Datepicker/Datepicker';
import Dialog from './components/Dialog/Dialog';
import FormItem from './form/FormItem';
import Input from './components/Input/Input';
import InputCore from './components/Input/InputCore';
import MarkdownRenderer from './components/MarkdownRenderer/MarkdownRenderer';
import Option from './components/Select/Option';
import Popover from './components/Popover/Popover';
import SelectCore from './components/Select/SelectCore';
import Step from './components/Stepper/Step';
import Stepper from './components/Stepper/Stepper';
import StreamingText from './components/StreamingText/StreamingText';
import Switch from './components/Switch/Switch';
import Table from './components/Table/Table';
import TableBody from './components/Table/TableBody';
import TableCell from './components/Table/TableCell';
import TableHead from './components/Table/TableHead';
import TableRow from './components/Table/TableRow';
import Tab from './components/Tabs/Tab';
import TabList from './components/Tabs/TabList';
import TabPanel from './components/Tabs/TabPanel';
import Tabs from './components/Tabs/Tabs';
import Tooltip from './components/Tooltip/Tooltip';
import Tree from './components/Tree/Tree';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

function TabsFixture() {
  return (
    <Tabs value="one">
      <TabList>
        <Tab value="one">Tab 1</Tab>
        <Tab value="two">Tab 2</Tab>
      </TabList>
      <TabPanel value="one">Panel 1</TabPanel>
      <TabPanel value="two">Panel 2</TabPanel>
    </Tabs>
  );
}

function TableFixture() {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell as="th">Name</TableCell>
          <TableCell as="th">Age</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>Alice</TableCell>
          <TableCell>30</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function FormItemFixture() {
  const form = useForm({ initialValues: { email: 'a@b.c' } });
  return (
    <FormItem form={form} name="email" label="Email">
      {({ id, errorId, invalid, value, onChange }) => (
        <InputCore
          id={id}
          value={value}
          onChange={onChange}
          aria-invalid={invalid}
          aria-describedby={errorId}
        />
      )}
    </FormItem>
  );
}

const TREE_DATA = [
  {
    key: 'docs',
    title: 'Docs',
    children: [{ key: 'guide', title: 'Guide' }],
  },
];

const COMBOBOX_OPTIONS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
];

const noop = () => undefined;

const CASES: [name: string, element: ReactElement][] = [
  ['Button', <Button>Save changes</Button>],
  ['ButtonLink', <ButtonLink href="https://example.com">Read docs</ButtonLink>],
  ['Input', <Input placeholder="Enter text" />],
  ['InputCore', <InputCore value="" onChange={noop} placeholder="Bare input" />],
  [
    'SelectCore',
    (
      <SelectCore value="" onChange={noop} aria-label="fruit">
        <Option value="apple">Apple</Option>
      </SelectCore>
    ),
  ],
  ['Checkbox', <Checkbox aria-label="agree" label="Remember me" />],
  ['Switch', <Switch aria-label="toggle" />],
  ['Tabs', <TabsFixture />],
  [
    'Accordion',
    (
      <Accordion>
        <AccordionItem title="Section 1">Content 1</AccordionItem>
      </Accordion>
    ),
  ],
  ['Dialog (closed)', <Dialog title="Confirm">Are you sure?</Dialog>],
  ['Popover (closed)', <Popover content="Popover body">Trigger</Popover>],
  [
    'Tooltip (closed)',
    (
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    ),
  ],
  ['Datepicker (closed)', <Datepicker />],
  [
    'Combobox',
    <Combobox options={COMBOBOX_OPTIONS} placeholder="Search fruit" />,
  ],
  ['Tree', <Tree treeData={TREE_DATA} />],
  ['Table', <TableFixture />],
  [
    'Stepper',
    (
      <Stepper activeStep={1}>
        <Step title="Cart" />
        <Step title="Pay" />
      </Stepper>
    ),
  ],
  [
    'ChatMessage',
    <ChatMessage role="user" name="Alice">Hello there</ChatMessage>,
  ],
  [
    'MarkdownRenderer',
    <MarkdownRenderer content={'# Title\n\nSome **bold** text'} />,
  ],
  ['StreamingText', <StreamingText text="Hello world" speed={3_600_000} />],
  ['Banner', <Banner>Scheduled maintenance</Banner>],
  ['FormItem', <FormItemFixture />],
];

describe('SSR hydration (jsdom)', () => {
  it.each(CASES)('%s hydrates without mismatch', async (_name, element) => {
    const html = renderToString(element);

    const reference = document.createElement('div');
    reference.innerHTML = html;
    const serverText = reference.textContent;

    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    const messages: string[] = [];
    const errorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation((...args: unknown[]) => {
        messages.push(`error: ${args.join(' ')}`);
      });
    const warnSpy = vi
      .spyOn(console, 'warn')
      .mockImplementation((...args: unknown[]) => {
        messages.push(`warn: ${args.join(' ')}`);
      });
    const recoverable: string[] = [];
    const onRecoverableError = (
      err: unknown,
      info: { componentStack?: string } = {}
    ) => {
      recoverable.push(
        `${String(err)}${info.componentStack ?? ''}`
      );
    };

    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, element, { onRecoverableError });
        await Promise.resolve();
      });
      await act(async () => {
        await Promise.resolve();
      });

      expect(messages).toEqual([]);
      expect(recoverable).toEqual([]);
      const visible = container.cloneNode(true) as HTMLElement;
      for (const region of visible.querySelectorAll(
        "[data-slot='live-region']",
      )) {
        region.remove();
      }
      for (const hidden of visible.querySelectorAll<HTMLElement>('[style]')) {
        if (hidden.style.display === 'none') hidden.remove();
      }
      expect(visible.textContent).toBe(serverText);
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
      if (root) {
        await act(async () => {
          root!.unmount();
          await Promise.resolve();
        });
      }
    }

    // React 19 keeps Activity boundary comment anchors after unmount; only
    // real host nodes must be gone.
    expect(
      Array.from(container.childNodes).filter(
        (node) => node.nodeType !== Node.COMMENT_NODE
      )
    ).toHaveLength(0);
    container.remove();
  });
});


class ToggleEventPolyfill extends Event {
  newState: string;
  constructor(type: string, init: { newState: string }) {
    super(type);
    this.newState = init.newState;
  }
}

const showPopoverMock = vi.fn(function (this: HTMLElement) {
  if (!this.hasAttribute('popover')) {
    throw new DOMException(
      'Not supported on elements that are not popovers',
      'NotSupportedError'
    );
  }
  this.setAttribute('data-popover-open', '');
  this.dispatchEvent(new ToggleEventPolyfill('toggle', { newState: 'open' }));
});

const hidePopoverMock = vi.fn(function (this: HTMLElement) {
  if (!this.hasAttribute('data-popover-open')) return;
  this.removeAttribute('data-popover-open');
  this.dispatchEvent(
    new ToggleEventPolyfill('toggle', { newState: 'closed' })
  );
});

type PopoverProtoPatch = {
  popover?: unknown;
  showPopover?: () => void;
  hidePopover?: () => void;
};

function installNativePopover() {
  Object.defineProperty(HTMLElement.prototype, 'popover', {
    configurable: true,
    value: 'manual',
  });
  HTMLElement.prototype.showPopover = showPopoverMock;
  HTMLElement.prototype.hidePopover = hidePopoverMock;
}

function removeNativePopover() {
  const proto = HTMLElement.prototype as PopoverProtoPatch;
  delete proto.popover;
  delete proto.showPopover;
  delete proto.hidePopover;
}

describe('SSR hydration — floating panels', () => {
  afterEach(() => {
    showPopoverMock.mockClear();
    hidePopoverMock.mockClear();
  });

  it('ships the panel as popover=auto in server HTML', () => {
    const html = renderToString(
      <Popover content="Popover body">Trigger</Popover>
    );
    const reference = document.createElement('div');
    reference.innerHTML = html;
    const panel = reference.querySelector("[data-slot='content']");
    expect(panel).toHaveAttribute('popover', 'auto');
  });

  it('removes the attribute after hydration when the engine lacks the API', async () => {
    const html = renderToString(
      <Popover content="Popover body">Trigger</Popover>
    );
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    const panel = () => {
      const trigger = container.querySelector('[role="button"]')!;
      return document.getElementById(trigger.getAttribute('aria-controls')!)!;
    };
    expect(panel()).toHaveAttribute('popover', 'auto');

    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(
          container,
          <Popover content="Popover body">Trigger</Popover>
        );
        await Promise.resolve();
      });
      await act(async () => {
        await Promise.resolve();
      });
      expect(panel()).not.toHaveAttribute('popover');
    } finally {
      if (root) {
        await act(async () => {
          root!.unmount();
          await Promise.resolve();
        });
      }
      container.remove();
    }
  });

  it('hydrates into a working native-tier pair without mismatches', async () => {
    const html = renderToString(
      <Popover content="Popover body">Trigger</Popover>
    );

    installNativePopover();
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    const messages: string[] = [];
    const errorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation((...args: unknown[]) => {
        messages.push(`error: ${args.join(' ')}`);
      });
    const warnSpy = vi
      .spyOn(console, 'warn')
      .mockImplementation((...args: unknown[]) => {
        messages.push(`warn: ${args.join(' ')}`);
      });
    const recoverable: string[] = [];
    const onRecoverableError = (
      err: unknown,
      info: { componentStack?: string } = {}
    ) => {
      recoverable.push(`${String(err)}${info.componentStack ?? ''}`);
    };

    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(
          container,
          <Popover content="Popover body">Trigger</Popover>,
          { onRecoverableError }
        );
        await Promise.resolve();
      });
      await act(async () => {
        await Promise.resolve();
      });

      expect(messages).toEqual([]);
      expect(recoverable).toEqual([]);

      const trigger = container.querySelector<HTMLElement>('[role="button"]')!;
      const panel = document.getElementById(
        trigger.getAttribute('aria-controls')!
      )!;
      expect(panel).toHaveAttribute('popover', 'auto');

      await act(async () => {
        trigger.click();
        await Promise.resolve();
      });
      expect(showPopoverMock).toHaveBeenCalledTimes(1);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
      removeNativePopover();
      if (root) {
        await act(async () => {
          root!.unmount();
          await Promise.resolve();
        });
      }
      container.remove();
    }
  });
});
