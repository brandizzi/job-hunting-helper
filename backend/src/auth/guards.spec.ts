import {
  type ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Environment } from '../config/environment.ts';
import { AuthenticationGuard } from './authentication.guard.ts';
import { OriginGuard } from './origin.guard.ts';
import { Public } from './public.decorator.ts';

class Mixed {
  @Public()
  open() {}

  closed() {}
}

@Public()
class Open {
  inherited() {}
}

function contextOf(
  request: object,
  controller: new () => object = Mixed,
  handler: () => void = Mixed.prototype.closed,
): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('AuthenticationGuard', () => {
  const guard = new AuthenticationGuard(new Reflector());
  const anonymous = { session: {} };

  it('refuses an endpoint without a mark when nobody is logged in', () => {
    expect(() => guard.canActivate(contextOf(anonymous))).toThrow(
      UnauthorizedException,
    );
  });

  it('accepts a logged-in user', () => {
    const request = { session: { userId: 'ann' } };
    expect(guard.canActivate(contextOf(request))).toBe(true);
  });

  it('accepts anyone on public endpoints and controllers', () => {
    const { open } = Mixed.prototype;
    const { inherited } = Open.prototype;
    expect(guard.canActivate(contextOf(anonymous, Mixed, open))).toBe(true);
    expect(guard.canActivate(contextOf(anonymous, Open, inherited))).toBe(true);
  });
});

describe('OriginGuard', () => {
  const config = { get: () => 'https://jobs.example.com/' };
  const guard = new OriginGuard(
    config as unknown as ConfigService<Environment, true>,
  );

  function request(method: string, origin?: string) {
    return contextOf({ method, headers: { origin } });
  }

  it('accepts changes from the app', () => {
    expect(guard.canActivate(request('POST', 'https://jobs.example.com'))).toBe(
      true,
    );
  });

  it.each([
    'https://evil.example.com',
    'http://jobs.example.com',
    'https://jobs.example.com.evil.com',
    'null',
    undefined,
  ])('refuses changes from %s', (origin) => {
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      expect(() => guard.canActivate(request(method, origin))).toThrow(
        ForbiddenException,
      );
    }
  });

  it('accepts reading from anywhere', () => {
    expect(guard.canActivate(request('GET'))).toBe(true);
  });
});
