import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { previewLoginEnabled } from '../src/server/env.js';

const providerIds = (authOptions) => authOptions.providers.map(
  (provider) => provider.options?.id || provider.id,
);

const loadProviderIds = async () => {
  vi.resetModules();
  const { authOptions } = await import('../src/server/auth.js');
  return providerIds(authOptions);
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('identity-only preview sign-in', () => {
  it('fails closed unless the flag and a genuine non-production environment agree', () => {
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'production' })).toBe(false);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true' })).toBe(false);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'staging' })).toBe(false);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'production', VERCEL_ENV: 'production' })).toBe(false);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'production', VERCEL_ENV: 'custom-production' })).toBe(false);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'development', VERCEL_ENV: '' })).toBe(false);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'false', NODE_ENV: 'development' })).toBe(false);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'development' })).toBe(true);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'test' })).toBe(true);
    expect(previewLoginEnabled({ AUTH_DEV_LOGIN: 'true', NODE_ENV: 'production', VERCEL_ENV: 'preview' })).toBe(true);
  });

  it('omits the dev provider in production and retains it in an exact preview', async () => {
    vi.stubEnv('AUTH_DEV_LOGIN', 'true');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(await loadProviderIds()).not.toContain('dev');

    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(await loadProviderIds()).toContain('dev');
  });

  it('uses the same predicate in the backend status response', () => {
    const source = readFileSync(join(process.cwd(), 'src/app/api/backend/status/route.js'), 'utf8');
    expect(source).toContain('dev: previewLoginEnabled()');
    expect(source).not.toContain("dev: process.env.AUTH_DEV_LOGIN === 'true'");
  });
});
