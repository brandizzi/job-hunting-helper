import type { ComponentProps } from 'react';
import Form from 'react-bootstrap/Form';

interface TextFieldProps extends ComponentProps<typeof Form.Control> {
  id: string;
  label: string;
  /** Shown next to the field. */
  error?: string;
}

/** A labelled input. Accepts what `register` of React Hook Form returns. */
export function TextField({ id, label, error, ...input }: TextFieldProps) {
  const errorId = `${id}-error`;
  const hasError = error !== undefined;
  return (
    <Form.Group className="mb-3" controlId={id}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        {...input}
        isInvalid={hasError}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
      />
      <Form.Control.Feedback type="invalid" id={errorId}>
        {error}
      </Form.Control.Feedback>
    </Form.Group>
  );
}
