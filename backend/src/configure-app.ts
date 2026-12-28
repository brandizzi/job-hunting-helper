import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import connectPgSimple from 'connect-pg-simple';
import session from 'express-session';
import { DataSource } from 'typeorm';
import type { PostgresDriver } from 'typeorm/driver/postgres/PostgresDriver.js';
import { sessionOptions } from './auth/session-options.ts';
import { ErrorFilter } from './common/error.filter.ts';
import { InvalidFieldsException } from './common/http-errors.ts';
import type { Environment } from './config/environment.ts';

/** Settings shared by the running app and the integration tests. */
export function configureApp(app: NestExpressApplication): void {
  const config = app.get<ConfigService<Environment, true>>(ConfigService);

  app.setGlobalPrefix('api');
  app.disable('x-powered-by');
  app.set('trust proxy', config.get('TRUST_PROXY', { infer: true }) ?? false);
  // Job descriptions can be larger than the default limit of 100 KB.
  app.useBodyParser('json', { limit: '1mb' });
  app.use(session(sessionOptionsFor(app, config)));
  app.useGlobalFilters(new ErrorFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => new InvalidFieldsException(errors),
    }),
  );
  app.enableShutdownHooks();
}

function sessionOptionsFor(
  app: NestExpressApplication,
  config: ConfigService<Environment, true>,
): session.SessionOptions {
  const PostgresStore = connectPgSimple(session);
  // The store shares TypeORM's connections instead of opening its own.
  const driver = app.get(DataSource).driver as PostgresDriver;
  const environment = {
    APP_URL: config.get('APP_URL', { infer: true }),
    SESSION_SECRET: config.get('SESSION_SECRET', { infer: true }),
  };
  return sessionOptions(
    environment,
    new PostgresStore({ pool: driver.master }),
  );
}
