import type {FormInstance} from '@/lib';

import {useState} from 'react';
import {css} from '@linaria/core';
import {z} from 'zod';

import {
  Alert,
  Button,
  CodeBlock,
  Form,
  FormItem,
  InputCore,
  NumberInputCore,
  Option,
  SelectCore,
  SwitchCore,
  getValues,
  reset,
  setValue,
  useForm,
  useValue,
} from '@/lib';
import {
  FormList,
  standardSchemaFormValidator,
  zodResolver,
} from '@/lib/form';
import A11yNote from '@/views/ComponentDetail/A11yNote';
import PropsTable from '@/views/ComponentDetail/PropsTable';
import {
  fieldRow,
  intro,
  page,
  row,
  section,
} from '@/views/ComponentDetail/styles';

type ProfileValues = {
  name: string;
  email: string;
  role: string;
  newsletter: boolean;
  seats: number;
  tags: {label: string}[];
};

const INITIAL_VALUES: ProfileValues = {
  name: '',
  email: '',
  role: 'viewer',
  newsletter: true,
  seats: 5,
  tags: [{label: 'design'}, {label: 'frontend'}],
};

const RANDOM_NAMES = [
  'Ada Lovelace',
  'Grace Hopper',
  'Alan Turing',
  'Barbara Liskov',
];

const RANDOM_ROLES = ['admin', 'maintainer', 'viewer'];

function pick(list: readonly string[]): string {
  return list[Math.floor(Math.random() * list.length)]!;
}

function emailOf(name: string): string {
  return `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`;
}

const validateName = (value: string) =>
  value.trim() ? undefined : 'Name is required';

const validateEmail = (value: string) => {
  if (!value.trim()) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Enter a valid email address';
  }
  return undefined;
};

const validateSeats = (value: number) =>
  Number.isFinite(value) && value >= 1 && value <= 100
    ? undefined
    : 'Seats must be between 1 and 100';

const hint = css`
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
  margin: 0;
`;

const tagRow = css`
  display: flex;
  align-items: flex-end;
  gap: var(--haze-space-2);
`;

type SignupValues = {title: string; email: string; code: string};

const signupSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  email: z.email('Enter a valid email address'),
  code: z.string().min(3, 'Code must be at least 3 characters'),
});

const signupValidator = standardSchemaFormValidator<SignupValues>(signupSchema);

function LiveValues({form}: {form: FormInstance<ProfileValues>}) {
  const name = useValue(form, 'name');
  const seats = useValue(form, 'seats');

  return (
    <span className={hint}>
      Live subscription · name = {JSON.stringify(name)} · seats = {String(
        seats
      )}
    </span>
  );
}

function SchemaForm() {
  const form = useForm<SignupValues>({
    initialValues: {title: '', email: '', code: ''},
    validate: signupValidator,
    validateDeps: ['title', 'email', 'code'],
  });
  const [submitted, setSubmitted] = useState<SignupValues | null>(null);

  return (
    <>
      <Form
        form={form}
        onValidSubmit={(values) => setSubmitted(values)}
        onInvalidSubmit={() => setSubmitted(null)}
      >
        <div className={fieldRow}>
          <FormItem
            form={form}
            name='title'
            label='Title'
            input={InputCore}
            placeholder='Schema-validated title'
          />
        </div>
        <div className={fieldRow}>
          <FormItem
            form={form}
            name='email'
            label='Email'
            input={InputCore}
            placeholder='schema@example.com'
          />
        </div>
        <div className={fieldRow}>
          <FormItem
            form={form}
            name='code'
            label='Code'
            input={InputCore}
            placeholder='abc'
          />
        </div>
        <div className={row}>
          <Button
            onClick={(e) => {
              e.currentTarget.form?.requestSubmit();
            }}
          >
            Submit
          </Button>
        </div>
      </Form>
      {submitted ? (
        <>
          <Alert color='success'>
            Schema passed — parsed values (zod transforms applied) below.
          </Alert>
          <CodeBlock language='json'>
            {JSON.stringify(submitted, null, 2)}
          </CodeBlock>
        </>
      ) : (
        <p className={hint}>
          Submit with empty fields to see the schema errors land per FormItem.
        </p>
      )}
    </>
  );
}

type CodeValues = {code: string};

function ResolverFieldForm() {
  const form = useForm<CodeValues>({initialValues: {code: ''}});
  return (
    <Form form={form} onValidSubmit={() => undefined}>
      <div className={fieldRow}>
        <FormItem
          form={form}
          name='code'
          label='Invite code (zodResolver)'
          validate={zodResolver(z.string().min(3, 'Code must be at least 3 characters'))}
          input={InputCore}
          placeholder='abc'
        />
      </div>
      <div className={row}>
        <Button
          onClick={(e) => {
            e.currentTarget.form?.requestSubmit();
          }}
        >
          Submit
        </Button>
      </div>
    </Form>
  );
}

type LayoutValues = {name: string; email: string; seats: number};

const layoutStack = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-3);
  max-width: 480px;
  margin-bottom: var(--haze-space-4);
`;

function HorizontalForm() {
  const form = useForm<LayoutValues>({
    initialValues: {name: '', email: '', seats: 1},
  });
  return (
    <Form form={form} onValidSubmit={() => undefined}>
      <div className={layoutStack}>
        <FormItem
          form={form}
          name='name'
          label='Name'
          layout='horizontal'
          labelWidth={80}
          input={InputCore}
          placeholder='Ada Lovelace'
          validate={validateName}
        />
        <FormItem
          form={form}
          name='email'
          label='Email'
          layout='horizontal'
          labelWidth={80}
          input={InputCore}
          placeholder='ada@example.com'
          validate={validateEmail}
        />
        <FormItem
          form={form}
          name='seats'
          label='Seats'
          layout='horizontal'
          labelWidth={80}
          input={NumberInputCore}
          validate={validateSeats}
        />
      </div>
      <div className={row}>
        <Button
          onClick={(e) => {
            e.currentTarget.form?.requestSubmit();
          }}
        >
          Submit
        </Button>
      </div>
    </Form>
  );
}

type InlineValues = {keyword: string; seats: number};

function InlineForm() {
  const form = useForm<InlineValues>({initialValues: {keyword: '', seats: 1}});
  return (
    <Form form={form} onValidSubmit={() => undefined}>
      <div className={row}>
        <FormItem
          form={form}
          name='keyword'
          label='Keyword'
          layout='inline'
          input={InputCore}
          placeholder='search'
          style={{width: 'calc(var(--haze-space-10) * 4)'}}
        />
        <FormItem
          form={form}
          name='seats'
          label='Seats'
          layout='inline'
          input={NumberInputCore}
        />
        <Button
          onClick={(e) => {
            e.currentTarget.form?.requestSubmit();
          }}
        >
          Submit
        </Button>
      </div>
    </Form>
  );
}

type PasswordValues = {password: string; confirm: string};

const passwordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    error: 'Passwords do not match',
  });

function PasswordForm() {
  const form = useForm<PasswordValues>({
    initialValues: {password: '', confirm: ''},
    validate: standardSchemaFormValidator<PasswordValues>(passwordSchema),
    validateDeps: ['password', 'confirm'],
  });
  return (
    <Form form={form} onValidSubmit={() => undefined}>
      <div className={layoutStack}>
        <FormItem
          form={form}
          name='password'
          label='Password'
          layout='horizontal'
          labelWidth={80}
          input={InputCore}
          type='password'
          placeholder='at least 8 characters'
        />
        <FormItem
          form={form}
          name='confirm'
          label='Confirm'
          layout='horizontal'
          labelWidth={80}
          input={InputCore}
          type='password'
          placeholder='repeat the password'
        />
      </div>
      <div className={row}>
        <Button
          onClick={(e) => {
            e.currentTarget.form?.requestSubmit();
          }}
        >
          Submit
        </Button>
      </div>
    </Form>
  );
}

export default function FormDemo() {
  const form = useForm<ProfileValues>({
    initialValues: INITIAL_VALUES,
  });
  const [submitted, setSubmitted] = useState<ProfileValues | null>(null);

  const randomFill = () => {
    const name = pick(RANDOM_NAMES);
    setValue(form, 'name', name);
    setValue(form, 'email', emailOf(name));
    setValue(form, 'role', pick(RANDOM_ROLES));
    setValue(form, 'seats', 1 + Math.floor(Math.random() * 100));
    setSubmitted(null);
  };

  const resetForm = () => {
    reset(form, INITIAL_VALUES);
    setSubmitted(null);
  };

  return (
    <div className={page}>
      <h1>Form</h1>
      <p className={intro}>
        Bind react-f0rm form state to haze-ui controlled cores through{' '}
        react-f0rm&apos;s own headless <code>useField</code> hook — the same
        binding layer its built-in <code>Field</code>/<code>Checkbox</code>/
        <code>Select</code> use — with haze-ui&apos;s <code>FormItem</code>{' '}
        as the view: <code>FormItem</code> wraps the hook&apos;s state in
        label, error and aria wiring, and any <code>XxxCore</code> receives
        the plain <code>{'{value, onChange}'}</code> pair.
      </p>

      <div className={section}>
        <h2>Controlled form</h2>
        <div className={row}>
          <Button variant='outline' onClick={randomFill}>
            Random fill (setValue)
          </Button>
          <Button variant='ghost' onClick={resetForm}>
            Reset
          </Button>
          <LiveValues form={form} />
        </div>
        <Form
          form={form}
          onValidSubmit={(values: ProfileValues) => setSubmitted(values)}
          onInvalidSubmit={() => setSubmitted(null)}
        >
          <div className={fieldRow}>
            <FormItem
              form={form}
              name='name'
              label='Name'
              validate={validateName}
              input={InputCore}
              placeholder='Ada Lovelace'
            />
          </div>
          <div className={fieldRow}>
            <FormItem
              form={form}
              name='email'
              label='Email'
              validate={validateEmail}
            >
              {({id, errorId, invalid, value, onChange}) => (
                <InputCore
                  id={id}
                  value={value}
                  onChange={onChange}
                  placeholder='ada@example.com'
                  aria-invalid={invalid}
                  aria-describedby={invalid ? errorId : undefined}
                />
              )}
            </FormItem>
          </div>
          <div className={fieldRow}>
            <FormItem form={form} name='role' label='Role' input={SelectCore}>
              <Option value='admin'>Admin</Option>
              <Option value='maintainer'>Maintainer</Option>
              <Option value='viewer'>Viewer</Option>
            </FormItem>
          </div>
          <div className={fieldRow}>
            <FormItem form={form} name='seats' label='Seats' validate={validateSeats}>
              {({id, errorId, invalid, value, onChange}) => (
                <NumberInputCore
                  id={id}
                  value={value}
                  onChange={onChange}
                  min={1}
                  max={100}
                  step={1}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? errorId : undefined}
                />
              )}
            </FormItem>
          </div>
          <div className={fieldRow}>
            <FormItem form={form} name='newsletter' label='Subscribe to newsletter'>
              {({id, value, onChange}) => (
                <SwitchCore id={id} checked={value} onChange={onChange} />
              )}
            </FormItem>
          </div>
          <div className={fieldRow}>
            <FormList form={form} name='tags'>
              {({fields, append, remove}) => (
                <>
                  {fields.map((field) => (
                    <div key={field.id} className={tagRow}>
                      <FormItem
                        form={form}
                        name={['tags', field.index, 'label']}
                        label={`Tag ${field.index + 1}`}
                        input={InputCore}
                        placeholder='tag'
                      />
                      <Button
                        variant='ghost'
                        onClick={() => remove(field.index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button variant='outline' onClick={() => append({label: ''})}>
                    Add tag
                  </Button>
                </>
              )}
            </FormList>
          </div>
          <div className={row}>
            <Button
              onClick={(e) => {
                e.currentTarget.form?.requestSubmit();
              }}
            >
              Submit
            </Button>
            <Button variant='ghost' onClick={() => setSubmitted(getValues(form))}>
              Read values (getValues)
            </Button>
          </div>
        </Form>
        {submitted ? (
          <>
            <Alert color='success'>
              Submitted — getValues() returned the values below.
            </Alert>
            <CodeBlock language='json'>
              {JSON.stringify(submitted, null, 2)}
            </CodeBlock>
          </>
        ) : (
          <p className={hint}>
            Fill the form and submit (or press &quot;Read values&quot;) to see
            the current form values.
          </p>
        )}
      </div>

      <div className={section}>
        <h2>Schema validation — zod × react-f0rm resolvers</h2>
        <p className={intro}>
          haze-ui re-exports react-f0rm&apos;s Standard Schema adapters from{' '}
          <code>@/lib/form</code>: <code>standardSchemaFormValidator</code>{' '}
          validates the whole values object (zod v3.24+/v4, valibot, arktype —
          anything implementing <code>~standard</code>), landing each issue on
          its field&apos;s FormItem; <code>zodResolver</code> adapts a single
          schema to FormItem&apos;s <code>validate</code>. Pair the form-level
          validator with <code>validateDeps</code> so edits re-run the schema
          and clear the previous round&apos;s errors.
        </p>
        <SchemaForm />
        <h3>Field-level — zodResolver</h3>
        <p className={intro}>
          A single schema, no form-level validator: submit shows the issue,
          typing a valid value clears it (reValidateMode{' '}
          <code>onChange</code> after a failed submit).
        </p>
        <ResolverFieldForm />
      </div>

      <div className={section}>
        <h2>Item layout — horizontal · inline</h2>
        <p className={intro}>
          FormItem defaults to the vertical stack (label above control —
          the historical rendering). <code>layout=&apos;horizontal&apos;</code>{' '}
          pairs a fixed label column with the control:{' '}
          <code>labelWidth</code> (number → px, string verbatim; default{' '}
          auto) and <code>labelAlign</code> (default{' '}
          <code>&apos;right&apos;</code>, the AntD convention) shape the
          label column, and the error message slots under the{' '}
          <em>control</em> column so sibling rows keep their controls
          aligned. <code>layout=&apos;inline&apos;</code> flows label +
          control + error on one row and carries a trailing{' '}
          <code>margin-inline-end</code>, so consecutive inline items
          space themselves. The label/aria wiring is identical in all
          three layouts.
        </p>
        <h3>Horizontal</h3>
        <HorizontalForm />
        <h3>Inline</h3>
        <InlineForm />
      </div>

      <div className={section}>
        <h2>Cross-field validation — password match</h2>
        <p className={intro}>
          One schema owns both fields: the object-level <code>refine</code>{' '}
          compares <code>password</code> and <code>confirm</code> and lands
          its issue on the <code>confirm</code> path. react-f0rm&apos;s
          equivalent of AntD&apos;s <code>dependencies</code> is{' '}
          <code>validateDeps</code> — list the participating fields and any
          user edit re-runs the whole form validator, clearing the previous
          round&apos;s stale error on the <em>other</em> field (fix the
          password after a mismatch and the confirm error disappears — no
          manual <code>trigger</code>, no <code>dependencies</code> prop).
          Keep these FormItems validate-free: a field-level validator
          short-circuits the form-level round.
        </p>
        <PasswordForm />
      </div>

      <div className={section}>
        <h2>API</h2>
        <h3>useField (react-f0rm) — the binding layer</h3>
        <PropsTable
          props={[
            {
              name: 'form',
              type: 'Form<TValues>',
              description: 'Form instance from useForm()/createForm()',
            },
            {
              name: 'name',
              type: 'FieldPath<TValues> | (string | number)[]',
              description: 'Field path; value type is inferred from it',
            },
            {
              name: 'returns',
              type: '{value, onChange, onBlur, error, errors, invalid, ...}',
              description:
                'Headless binding — the same channel react-f0rm\'s Field/Checkbox/Select use; pass value/onChange to any haze-ui core',
            },
          ]}
        />
        <h3>FormItem props</h3>
        <PropsTable
          props={[
            { name: 'form', type: 'Form<TValues>', description: 'Form instance' },
            {
              name: 'name',
              type: 'FieldPath<TValues> | (string | number)[]',
              description: 'Field path to bind',
            },
            {
              name: 'label',
              type: 'ReactNode',
              description: 'Label rendered with htmlFor pointing at the field id',
            },
            {
              name: 'layout',
              type: "'vertical' | 'horizontal' | 'inline'",
              description:
                "Item layout (default 'vertical'): horizontal pairs a fixed label column with the control, error under the control column; inline flows label + control + error on one row",
            },
            {
              name: 'labelWidth',
              type: 'number | string',
              description:
                "Horizontal label column width — number as px, string verbatim (e.g. '8em'); default auto",
            },
            {
              name: 'labelAlign',
              type: "'left' | 'right'",
              description:
                "Horizontal label text alignment (default 'right', the AntD convention)",
            },
            {
              name: 'validate',
              type: '(value, meta) => string | FieldError | (string | FieldError)[] | undefined | Promise<...>',
              description:
                'Field-level validator (sync or async); runs per mode/on submit, meta carries {form, path, signal}',
            },
            {
              name: 'children',
              type: '(binding: {id, errorId, invalid, errors, value, onChange}) => ReactNode',
              description:
                'Render any haze-ui core; spread id/aria attributes and pass value/onChange to the core',
            },
          ]}
        />
        <h3>FormList props</h3>
        <PropsTable
          props={[
            {
              name: 'form',
              type: 'Form<TValues> (optional)',
              description:
                'Form instance; omitted, falls back to the nearest <FormProvider value={form}>',
            },
            {
              name: 'name',
              type: "FieldPath<TValues> | (string | number)[]",
              description: 'Array field path, e.g. tags',
            },
            {
              name: 'keyName',
              type: "string (default 'id')",
              description:
                'Property the stable row key is exposed under on each fields entry',
            },
            {
              name: 'rules',
              type: '{required, minLength, maxLength}',
              description:
                'Rules validated against the whole array (required fails on empty)',
            },
            {
              name: 'shouldUnregister',
              type: 'boolean',
              description:
                'Drop the array branch on unmount; defaults to the form-level flag',
            },
            {
              name: 'children',
              type: '(binding: {fields, append, prepend, insert, remove, swap, move, replace, update}) => ReactNode',
              description:
                'Render-prop rows — key each row by field.id; array ops materialize in-row edits first',
            },
          ]}
        />
        <h3>Resolvers (re-exported from react-f0rm/resolvers)</h3>
        <PropsTable
          props={[
            {
              name: 'standardSchemaFormValidator',
              type: '(schema) => FormValidateFn',
              description:
                'Form-level Standard Schema adapter for useForm({validate}); pair with validateDeps',
            },
            {
              name: 'standardSchemaResolver / zodResolver',
              type: '(schema) => Validator',
              description:
                "Field-level adapters — slot straight into FormItem's validate",
            },
            {
              name: 'hasStandardProps',
              type: '(schema) => boolean',
              description: 'Runtime probe for the ~standard props',
            },
          ]}
        />
      </div>

      <div className={section}>
        <h2>Accessibility</h2>
        <A11yNote>
          <ul>
            <li>
              FormItem renders a <strong>&lt;label htmlFor&gt;</strong> bound
              to the field id
            </li>
            <li>
              <strong>aria-invalid</strong> is set while the field has errors;
              <strong> aria-describedby</strong> points at the error message
            </li>
            <li>
              Errors render in a <strong>role=&quot;alert&quot;</strong>{' '}
              element announced by screen readers
            </li>
            <li>
              Validation is submit-driven in this integration — field
              validators run on submit (react-f0rm <strong>mode</strong>)
            </li>
          </ul>
        </A11yNote>
      </div>
    </div>
  );
}
