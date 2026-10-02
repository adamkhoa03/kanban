import { afterEach, describe, expect, it } from 'vitest';

import { DEMO_LOGIN, DEMO_USER } from '@/mocks/data';

import { authApi } from './auth.api';

describe('authApi', () => {
  afterEach(() => authApi.signOut());

  it('signs in the demo user and keeps the session', async () => {
    const session = await authApi.signInWithPassword(DEMO_LOGIN);
    expect(session?.user.email).toBe(DEMO_USER.email);

    const current = await authApi.getSession();
    expect(current?.user.id).toBe(DEMO_USER.id);
  });

  it('reports wrong credentials as an ApiError', async () => {
    await expect(
      authApi.signInWithPassword({ ...DEMO_LOGIN, password: 'wrong' }),
    ).rejects.toMatchObject({ name: 'ApiError', code: 'invalid_credentials' });
    expect(await authApi.getSession()).toBeNull();
  });
});
