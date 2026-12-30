import type { ComponentProps, ReactNode } from 'react';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';

export interface TextFieldProps extends ComponentProps<typeof Form.Control> {
  id: string;
  label: string;
  /** Shown below the field. */
  help?: string;
  /** Shown next to the field. */
  error?: string;
  /** Joined to the end of the input. */
  button?: ReactNode;
}

/** A labelled input. Accepts what `register` of React Hook Form returns. */
export function TextField({
  id,
  label,
  help,
  error,
  button,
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
      <InputGroup hasValidation={hasError}>
        <Form.Control
          {...input}
          isInvalid={hasError}
          aria-invalid={hasError}
          aria-describedby={description}
        />
        {button}
        {hasError && (
          <Form.Control.Feedback type="invalid" id={errorId}>
            {error}
          </Form.Control.Feedback>
        )}
      </InputGroup>
      {help && <Form.Text id={helpId}>{help}</Form.Text>}
    </Form.Group>
  );
}
