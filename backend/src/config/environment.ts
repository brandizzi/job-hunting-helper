import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  validateSync,
} from 'class-validator';

export class Environment {
  @IsUrl({ protocols: ['postgres', 'postgresql'], require_tld: false })
  DATABASE_URL!: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3001;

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
