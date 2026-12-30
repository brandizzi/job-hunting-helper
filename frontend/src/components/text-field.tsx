import type { ComponentProps } from 'react';
import Form from 'react-bootstrap/Form';

interface TextFieldProps extends ComponentProps<typeof Form.Control> {
  id: string;
  label: string;
  /** Shown below the field. */
  help?: string;
  /** Shown next to the field. */
  error?: string;
}

/** A labelled input. Accepts what `register` of React Hook Form returns. */
export function TextField({
  id,
  label,
  help,
  error,
  ...input
}: TextFieldProps) {
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const hasError = error !== undefined;
  // Screen readers ignore the IDs of what is not shown.
  const description = `${errorId} ${helpId}`;
  return (
    <Form.Group className="mb-3" controlId={id}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        {...input}
        isInvalid={hasError}
        aria-invalid={hasError}
        aria-describedby={description}
      />
      {hasError && (
        <Form.Control.Feedback type="invalid" id={errorId}>
          {error}
        </Form.Control.Feedback>
      )}
      {help && <Form.Text id={helpId}>{help}</Form.Text>}
    </Form.Group>
  );
}
