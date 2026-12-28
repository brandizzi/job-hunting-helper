import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Prints the OpenAPI description of the API, from which the frontend's types
// are generated: see `npm run generate:api`. The build adds the details of the
// DTOs, with the plugin set in nest-cli.json.

// Required to load the app, but not used: nothing is started or connected.
process.env.DATABASE_URL = 'postgres://localhost/unused';
process.env.APP_URL = 'http://localhost';
process.env.SESSION_SECRET = 'unused'.padEnd(32, '-');

const { AppModule } = await import('./app.module.ts');
const app = await NestFactory.create(AppModule, {
  preview: true,
  // Warnings would be mixed with the description in the standard output.
  logger: ['error'],
});
const settings = new DocumentBuilder().setTitle('Job Hunting Helper').build();
console.log(JSON.stringify(SwaggerModule.createDocument(app, settings)));
await app.close();
