'use client';

import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import { TextField } from './text-field';

interface CopyFieldProps {
  id: string;
  label: string;
  value: string;
}

/** A text that cannot be changed, with a button to copy it. */
export function CopyField({ id, label, value }: CopyFieldProps) {
  const [result, setResult] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult('Copied');
    } catch {
      // The browser refused, or the app is not used over HTTPS.
      setResult('Could not copy it. Select the text and copy it yourself.');
    }
  }

  return (
    <>
      <TextField
        id={id}
        label={label}
        value={value}
        readOnly
        onFocus={(event) => event.target.select()}
        button={
          <Button variant="outline-secondary" onClick={copy}>
            Copy
          </Button>
        }
      />
      <p role="status">{result}</p>
    </>
  );
}
