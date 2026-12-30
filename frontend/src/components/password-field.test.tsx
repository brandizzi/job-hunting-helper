import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PasswordField } from './password-field';

it('hides the password at first, and shows it when asked', async () => {
  const user = userEvent.setup();
  render(<PasswordField id="password" label="Password" />);
  const field = screen.getByLabelText('Password');
  await user.type(field, 'my password');
  expect(field).toHaveAttribute('type', 'password');

  await user.click(screen.getByRole('button', { name: 'Show password' }));
  expect(field).toHaveAttribute('type', 'text');
  expect(field).toHaveAttribute('spellcheck', 'false');
  expect(field).toHaveValue('my password');

  await user.click(screen.getByRole('button', { name: 'Hide password' }));
  expect(field).toHaveAttribute('type', 'password');
  expect(field).toHaveValue('my password');
});

it('does not submit the form', async () => {
  const submit = jest.fn();
  render(
    <form onSubmit={submit}>
      <PasswordField id="password" label="Password" />
    </form>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(submit).not.toHaveBeenCalled();
});
