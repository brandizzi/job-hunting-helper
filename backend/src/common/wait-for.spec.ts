import { waitFor } from './wait-for.ts';

describe('waitFor', () => {
  it('waits until the callback is called', async () => {
    let isDone = false;
    await waitFor((done) => {
      setImmediate(() => {
        isDone = true;
        done();
      });
    });
    expect(isDone).toBe(true);
  });

  it('throws the error given to the callback', async () => {
    const error = new Error('failed');
    await expect(waitFor((done) => done(error))).rejects.toBe(error);
  });

  it('throws an error thrown before the callback is called', async () => {
    const error = new Error('failed');
    await expect(
      waitFor(() => {
        throw error;
      }),
    ).rejects.toBe(error);
  });
});
