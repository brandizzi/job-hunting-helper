import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { fakeResponse, mockFetch } from '@/test-utils';
import { ApiStatus } from './api-status';

const fetchMock = mockFetch();

function renderStatus() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  render(
    <QueryClientProvider client={client}>
      <ApiStatus />
    </QueryClientProvider>,
  );
}

it('shows that it is connecting', () => {
  fetchMock.mockReturnValue(new Promise(() => {}));
  renderStatus();
  expect(screen.getByText(/connecting/i)).toBeInTheDocument();
});

it('shows that the server is running', async () => {
  fetchMock.mockResolvedValue(fakeResponse({ body: { status: 'ok' } }));
  renderStatus();
  expect(await screen.findByRole('alert')).toHaveTextContent('is running');
  expect(fetchMock).toHaveBeenCalledWith('/api/health', { method: 'GET' });
});

it('shows that the server is not available', async () => {
  fetchMock.mockResolvedValue(fakeResponse({ status: 503 }));
  renderStatus();
  expect(await screen.findByRole('alert')).toHaveTextContent('not available');
});
