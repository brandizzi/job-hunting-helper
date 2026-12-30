import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CopyField } from './copy-field';

function renderField() {
  // Also replaces the clipboard, which jsdom does not have.
  const user = userEvent.setup();
  render(<CopyField id="link" label="Link" value="https://example.com" />);
  return () => user.click(screen.getByRole('button', { name: 'Copy' }));
}

it('copies the text', async () => {
  const copy = renderField();
  await copy();
  expect(await navigator.clipboard.readText()).toBe('https://example.com');
  expect(screen.getByRole('status')).toHaveTextContent('Copied');
});

it('tells when the browser refuses to copy', async () => {
  const copy = renderField();
  jest
    .spyOn(navigator.clipboard, 'writeText')
    .mockRejectedValue(new Error('Not allowed'));
  await copy();
  expect(screen.getByRole('status')).toHaveTextContent('Could not copy');
});
