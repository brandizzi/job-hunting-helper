import { render, screen } from '@testing-library/react';
import { Footer } from './footer';

it('links to the source code of the running version', () => {
  render(<Footer sourceUrl="https://example.com/my-fork" />);

  expect(screen.getByRole('link', { name: 'Source code' })).toHaveAttribute(
    'href',
    'https://example.com/my-fork',
  );
});
