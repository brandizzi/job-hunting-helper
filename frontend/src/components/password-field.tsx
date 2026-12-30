'use client';

import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import { TextField, type TextFieldProps } from './text-field';

/** A password input with a button to show what was typed. */
export function PasswordField(props: TextFieldProps) {
  const [isShown, setIsShown] = useState(false);
  const action = isShown ? 'Hide' : 'Show';

  return (
    <TextField
      {...props}
      type={isShown ? 'text' : 'password'}
      // While the password is shown, the browser treats it as ordinary text:
      // some send that to a spelling service, and phones capitalize it.
      spellCheck={false}
      autoCapitalize="none"
      button={
        <Button
          variant="outline-secondary"
          aria-label={`${action} ${props.label.toLowerCase()}`}
          onClick={() => setIsShown(!isShown)}
        >
          {action}
        </Button>
      }
    />
  );
}
