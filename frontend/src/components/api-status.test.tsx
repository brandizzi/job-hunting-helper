import { render, screen } from '@testing-library/react';
import { useGetHealthQuery } from '@/store/api';
import { ApiStatus } from './api-status';

jest.mock('@/store/api', () => ({ useGetHealthQuery: jest.fn() }));
const mockQuery = jest.mocked(useGetHealthQuery) as jest.Mock;

it('shows that it is connecting', () => {
  mockQuery.mockReturnValue({ isLoading: true, isError: false });
  render(<ApiStatus />);
  expect(screen.getByText(/connecting/i)).toBeInTheDocument();
});

it('shows that the server is running', () => {
  mockQuery.mockReturnValue({ isLoading: false, isError: false });
  render(<ApiStatus />);
  expect(screen.getByRole('alert')).toHaveTextContent('is running');
});

it('shows that the server is not available', () => {
  mockQuery.mockReturnValue({ isLoading: false, isError: true });
  render(<ApiStatus />);
  expect(screen.getByRole('alert')).toHaveTextContent('not available');
});
