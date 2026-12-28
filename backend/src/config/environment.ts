import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
  ValidateBy,
  validateSync,
} from 'class-validator';
import { isAppUrl } from './is-app-url.ts';

export class Environment {
  @IsUrl({ protocols: ['postgres', 'postgresql'], require_tld: false })
  DATABASE_URL!: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3001;

  /** The address users open, such as https://jobs.example.com. */
  @ValidateBy({
    name: 'isAppUrl',
    validator: {
      validate: isAppUrl,
      defaultMessage: () =>
        'APP_URL must be an address without a path, using https except on localhost',
    },
  })
  APP_URL!: string;

  /** Signs the session cookies. */
  @IsString()
  @MinLength(32)
  SESSION_SECRET!: string;

  /** No proxy is trusted unless this is set. */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  TRUST_PROXY?: string;
}

/** Stops the app from starting with missing or invalid configuration. */
export function validateEnvironment(
  variables: Record<string, unknown>,
): Environment {
  const environment = plainToInstance(Environment, variables, {
    enableImplicitConversion: true,
    exposeDefaultValues: true,
  });
  const errors = validateSync(environment);
  if (errors.length > 0) {
    // Only the reasons are reported: values may be secrets.
    const reasons = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    throw new Error(`Invalid configuration: ${reasons.join('; ')}`);
  }
  return environment;
}
