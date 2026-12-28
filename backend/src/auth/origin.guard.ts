import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import type { Environment } from '../config/environment.ts';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

/**
 * Refuses requests that change something unless they come from the app's own
 * pages, against cross-site request forgery (TRD 5.3). Browsers always send
 * the `Origin` header in such requests.
 */
@Injectable()
export class OriginGuard implements CanActivate {
  private readonly appOrigin: string;

  constructor(config: ConfigService<Environment, true>) {
    this.appOrigin = new URL(config.get('APP_URL', { infer: true })).origin;
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.includes(request.method)) {
      return true;
    }
    if (request.headers.origin !== this.appOrigin) {
      throw new ForbiddenException();
    }
    return true;
  }
}
