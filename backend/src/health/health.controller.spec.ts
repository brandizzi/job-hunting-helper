import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { HealthController } from './health.controller.ts';
import { HealthService } from './health.service.ts';

async function createController(query: () => Promise<unknown>) {
  const module = await Test.createTestingModule({
    controllers: [HealthController],
    providers: [HealthService, { provide: DataSource, useValue: { query } }],
  }).compile();
  return module.get(HealthController);
}

describe('HealthController', () => {
  it('reports ok when the database answers', async () => {
    const controller = await createController(async () => [{}]);

    await expect(controller.check()).resolves.toEqual({ status: 'ok' });
  });

  it('reports unavailable when the database does not answer', async () => {
    const controller = await createController(async () => {
      throw new Error('connection refused');
    });

    await expect(controller.check()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
