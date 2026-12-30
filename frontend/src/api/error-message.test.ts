import { ApiError } from './client';
import { errorMessage } from './error-message';

it('repeats what the backend says about the request', () => {
  const error = new ApiError(400, { code: 'any', message: 'Wrong password' });
  expect(errorMessage(error)).toBe('Wrong password');
});

it.each([
  new ApiError(502, { code: 'unknown', message: 'Status 502' }),
  new TypeError('Failed to fetch'),
])('hides technical details: %s', (error) => {
  expect(errorMessage(error)).toMatch('server is not available');
});
