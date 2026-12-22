import type { AnyExtension, Editor } from '@tiptap/core';
import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { HazeStrings } from '../LocaleProvider';

import { css } from '@linaria/core';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Fragment, useEffect, useImperativeHandle, useRef } from 'react';
import { useControl } from 'react-use-control';

import { fieldChrome, focusWithinRing } from '../../utils/field-skin';
import { NativeHiddenFields } from '../../utils/native-form';
import { proseContent } from '../../utils/prose-skin';
import { useStrings } from '../LocaleProvider';
import { Toolbar, ToolbarButton, ToolbarSeparator } from '../Toolbar';

type RichTextEditorHandle = {
  getEditor: () => Editor | null;
};

type RichTextEditorProps = {
  value?: ControlOrValue<string>;
  placeholder?: string;
  editable?: ControlOrValue<boolean>;
  toolbar?: ReactNode | false;
  extensions?: AnyExtension[];
  editorKey?: string;
  name?: string;
  ref?: Ref<RichTextEditorHandle>;
} & Omit<
  ComponentPropsWithoutRef<'div'>,
  'value' | 'placeholder' | 'contentEditable' | 'suppressContentEditableWarning' | 'children'
>;

const root = css`
  display: flex;
  flex-direction: column;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  overflow: hidden;
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &:hover {
    border-color: var(--haze-color-border-hover);
  }
`;

const toolbarArea = css`
  flex: none;
  flex-wrap: wrap;
  padding: var(--haze-space-1) var(--haze-space-2);
  border-block-end: 1px solid var(--haze-color-border);
  background: var(--haze-color-bg-muted);
`;

const contentArea = css`
  flex: 1;
  min-height: calc(var(--haze-space-16) * 2.5);
  padding: var(--haze-space-3) var(--haze-space-4);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  overflow-y: auto;

  & .tiptap {
    outline: none;
    white-space: pre-wrap;
    word-break: break-word;

    &[contenteditable='false'] {
      cursor: default;
    }
  }

  & p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    color: var(--haze-color-text-muted);
    float: left;
    height: 0;
    pointer-events: none;
  }
`;

type ToolbarItem = {
  key: ToolbarCommandName;
  label: string;
  glyph: string;
  pressed: boolean;
  disabled: boolean;
  run: () => void;
};

type RichTextEditorStrings = Readonly<HazeStrings['richTextEditor']>;

type ToolbarGroup = 'marks' | 'headings' | 'lists' | 'blocks' | 'link';

type ToolbarGlyph = string | ((strings: RichTextEditorStrings) => string);

type ToolbarCommand = {
  group: ToolbarGroup;
  label: keyof HazeStrings['richTextEditor'];
  glyph: ToolbarGlyph;
  isActive: (editor: Editor) => boolean;
  can: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
};

const TOOLBAR_COMMANDS = {
  bold: {
    group: 'marks',
    label: 'bold',
    glyph: 'B',
    isActive: (editor) => editor.isActive('bold'),
    can: (editor) => editor.can().chain().focus().toggleBold().run(),
    run: (editor) => {
      editor.chain().focus().toggleBold().run();
    },
  },
  italic: {
    group: 'marks',
    label: 'italic',
    glyph: 'I',
    isActive: (editor) => editor.isActive('italic'),
    can: (editor) => editor.can().chain().focus().toggleItalic().run(),
    run: (editor) => {
      editor.chain().focus().toggleItalic().run();
    },
  },
  strike: {
    group: 'marks',
    label: 'strikethrough',
    glyph: 'S',
    isActive: (editor) => editor.isActive('strike'),
    can: (editor) => editor.can().chain().focus().toggleStrike().run(),
    run: (editor) => {
      editor.chain().focus().toggleStrike().run();
    },
  },
  heading2: {
    group: 'headings',
    label: 'heading2',
    glyph: 'H2',
    isActive: (editor) => editor.isActive('heading', { level: 2 }),
    can: (editor) =>
      editor.can().chain().focus().toggleHeading({ level: 2 }).run(),
    run: (editor) => {
      editor.chain().focus().toggleHeading({ level: 2 }).run();
    },
  },
  heading3: {
    group: 'headings',
    label: 'heading3',
    glyph: 'H3',
    isActive: (editor) => editor.isActive('heading', { level: 3 }),
    can: (editor) =>
      editor.can().chain().focus().toggleHeading({ level: 3 }).run(),
    run: (editor) => {
      editor.chain().focus().toggleHeading({ level: 3 }).run();
    },
  },
  bulletList: {
    group: 'lists',
    label: 'bulletList',
    glyph: (strings) => strings.bulletListGlyph,
    isActive: (editor) => editor.isActive('bulletList'),
    can: (editor) => editor.can().chain().focus().toggleBulletList().run(),
    run: (editor) => {
      editor.chain().focus().toggleBulletList().run();
    },
  },
  orderedList: {
    group: 'lists',
    label: 'orderedList',
    glyph: (strings) => strings.orderedListGlyph,
    isActive: (editor) => editor.isActive('orderedList'),
    can: (editor) => editor.can().chain().focus().toggleOrderedList().run(),
    run: (editor) => {
      editor.chain().focus().toggleOrderedList().run();
    },
  },
  blockquote: {
    group: 'blocks',
    label: 'blockquote',
    glyph: (strings) => strings.blockquoteGlyph,
    isActive: (editor) => editor.isActive('blockquote'),
    can: (editor) => editor.can().chain().focus().toggleBlockquote().run(),
    run: (editor) => {
      editor.chain().focus().toggleBlockquote().run();
    },
  },
  codeBlock: {
    group: 'blocks',
    label: 'codeBlock',
    glyph: (strings) => strings.codeBlockGlyph,
    isActive: (editor) => editor.isActive('codeBlock'),
    can: (editor) => editor.can().chain().focus().toggleCodeBlock().run(),
    run: (editor) => {
      editor.chain().focus().toggleCodeBlock().run();
    },
  },
  link: {
    group: 'link',
    label: 'link',
    glyph: (strings) => strings.linkGlyph,
    isActive: (editor) => editor.isActive('link'),
    can: (editor) =>
      editor
        .can()
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: 'https://' })
        .run(),
    run: (editor) => {
      if (editor.isActive('link')) {
        editor.chain().focus().unsetLink().run();
        return;
      }
      const attrs: Record<string, unknown> = editor.getAttributes('link');
      const current = attrs.href;
      const href = typeof current === 'string' && current ? current : 'https://';
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    },
  },
} as const satisfies Record<string, ToolbarCommand>;

type ToolbarCommandName = keyof typeof TOOLBAR_COMMANDS;

const COMMAND_NAMES = Object.keys(TOOLBAR_COMMANDS) as ToolbarCommandName[];

const TOOLBAR_GROUPS = [
  ...new Set(COMMAND_NAMES.map((name) => TOOLBAR_COMMANDS[name].group)),
].map((group) =>
  COMMAND_NAMES.filter((name) => TOOLBAR_COMMANDS[name].group === group)
);

type ToolbarCommandState = {
  active: boolean;
  enabled: boolean;
};

type ToolbarState = Record<ToolbarCommandName, ToolbarCommandState>;

function selectToolbarState(editor: Editor): ToolbarState {
  return Object.fromEntries(
    COMMAND_NAMES.map((name) => {
      const { isActive, can } = TOOLBAR_COMMANDS[name];
      return [name, { active: isActive(editor), enabled: can(editor) }] as const;
    })
  ) as ToolbarState;
}

function buildToolbarItems(
  editor: Editor | null,
  state: ToolbarState | null,
  editable: boolean,
  strings: RichTextEditorStrings
): ToolbarItem[][] {
  const off = !editor || !state || !editable;
  const toItem = (name: ToolbarCommandName): ToolbarItem => {
    const command = TOOLBAR_COMMANDS[name];
    return {
      key: name,
      label: strings[command.label],
      glyph:
        typeof command.glyph === 'function'
          ? command.glyph(strings)
          : command.glyph,
      pressed: state?.[name].active ?? false,
      disabled: off || !state[name].enabled,
      run: () => {
        if (editor) command.run(editor);
      },
    };
  };
  return TOOLBAR_GROUPS.map((names) => names.map(toItem));
}

export default function RichTextEditor({
  value: valueControl,
  placeholder,
  editable: editableControl,
  toolbar,
  extensions,
  editorKey,
  name,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ref,
  ...rest
}: RichTextEditorProps) {
  const [value, setValue] = useControl(valueControl, '');
  const [editable] = useControl(editableControl, true);
  const strings = useStrings('richTextEditor');
  const pendingPublishedRef = useRef<readonly string[]>([]);

  const editor = useEditor(
    {
      immediatelyRender: false,
      content: value,
      editable,
      extensions: [
        StarterKit.configure({
          link: {
            openOnClick: false,
            autolink: true,
          },
        }),
        Placeholder.configure({ placeholder: placeholder ?? '' }),
        ...(extensions ?? []),
      ],
      editorProps: {
        attributes: {
          'aria-label': ariaLabel ?? strings.label,
          ...(ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy } : {}),
        },
      },
      onUpdate: ({ editor }) => {
        const html = editor.getHTML();
        pendingPublishedRef.current = [...pendingPublishedRef.current, html];
        setValue(html);
      },
    },
    [editorKey]
  );

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const pending = pendingPublishedRef.current;
    const echoIndex = pending.indexOf(value);
    if (echoIndex !== -1) {
      pendingPublishedRef.current = pending.slice(echoIndex + 1);
      return;
    }
    if (value === editor.getHTML()) return;
    pendingPublishedRef.current = [];
    if (value === '' && editor.isEmpty) return;
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    editor.setEditable(editable);
  }, [editor, editable]);

  useImperativeHandle(
    ref,
    () => ({ getEditor: () => editor }),
    [editor]
  );

  const toolbarState = useEditorState({
    editor,
    selector: ({ editor: e }) => (e ? selectToolbarState(e) : null),
  });

  const toolbarGroups = buildToolbarItems(editor, toolbarState, editable, strings);

  return (
    <div data-slot='rich-text-editor' x-class={[fieldChrome, focusWithinRing, root, className]} {...rest}>
      {toolbar !== false &&
        (toolbar === undefined ? (
          <Toolbar
            aria-label={strings.toolbarLabel}
            data-slot='rich-text-toolbar'
            className={toolbarArea}
          >
            {toolbarGroups.map((group, groupIndex) => (
              <Fragment key={group[0]?.key ?? `group-${groupIndex}`}>
                {groupIndex > 0 && <ToolbarSeparator />}
                {group.map((item) => (
                  <ToolbarButton
                    key={item.key}
                    size='sm'
                    square
                    aria-label={item.label}
                    aria-pressed={item.pressed}
                    disabled={item.disabled}
                    data-slot='rich-text-toolbar-button'
                    onClick={item.run}
                  >
                    {item.glyph}
                  </ToolbarButton>
                ))}
              </Fragment>
            ))}
          </Toolbar>
        ) : (
          <div data-slot='rich-text-toolbar' x-class={[toolbarArea]}>
            {toolbar}
          </div>
        ))}
      <EditorContent
        editor={editor}
        data-slot='rich-text-content'
        x-class={[contentArea, proseContent]}
      />
      <NativeHiddenFields name={name} values={[value]} />
    </div>
  );
}

export type { RichTextEditorProps, RichTextEditorHandle };
