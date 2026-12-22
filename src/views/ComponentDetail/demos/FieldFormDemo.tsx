import type { ComponentType } from 'react';

import { useState } from 'react';

import { Button, Form, FormItem, useForm } from '@/lib';

import { fieldRow } from '../styles';

import { hintStyle } from './shared';

type FieldFormDemoProps = {
  name: string;
  label: string;
  input: ComponentType<{ value: string; onChange: (value: string) => void }>;
};

export default function FieldFormDemo({
  name,
  label,
  input,
}: FieldFormDemoProps) {
  const form = useForm({ initialValues: { [name]: '' } });
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <Form
      form={form}
      onValidSubmit={(values) => setSubmitted(values[name] ?? '')}
    >
      <div className={fieldRow}>
        <FormItem form={form} name={name} label={label} input={input} mode='onBlur' />
      </div>
      <div className={fieldRow}>
        <Button onClick={(e) => e.currentTarget.form?.requestSubmit()}>
          Submit
        </Button>
        {submitted !== null && (
          <span style={hintStyle}>
            Submitted: {submitted || '(empty)'}
          </span>
        )}
      </div>
    </Form>
  );
}
