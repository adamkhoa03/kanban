import { http, HttpResponse } from 'msw';

import { DEMO_LOGIN, DEMO_USER } from '../data';

const base64url = (value: object) =>
  btoa(JSON.stringify(value))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

// Unsigned but well-formed, so the client's expiry checks are satisfied
function sessionFor(user: typeof DEMO_USER) {
  const expiresIn = 60 * 60 * 24 * 365;
  const expiresAt = Math.floor(Date.now() / 1000) + expiresIn;
  const accessToken = [
    base64url({ alg: 'HS256', typ: 'JWT' }),
    base64url({
      sub: user.id,
      aud: user.aud,
      role: user.role,
      email: user.email,
      exp: expiresAt,
    }),
    'c2lnbmF0dXJl',
  ].join('.');

  return {
    access_token: accessToken,
    token_type: 'bearer',
    expires_in: expiresIn,
    expires_at: expiresAt,
    refresh_token: 'mock-refresh-token',
    user,
  };
}

export const authHandlers = [
  http.post('*/auth/v1/token', async ({ request }) => {
    const grant = new URL(request.url).searchParams.get('grant_type');

    if (grant === 'refresh_token') {
      return HttpResponse.json(sessionFor(DEMO_USER));
    }

    if (grant === 'password') {
      const body = (await request.json()) as {
        email: string;
        password: string;
      };
      const ok =
        body.email === DEMO_LOGIN.email &&
        body.password === DEMO_LOGIN.password;
      if (ok) return HttpResponse.json(sessionFor(DEMO_USER));
      return HttpResponse.json(
        {
          code: 400,
          error_code: 'invalid_credentials',
          msg: 'Invalid login credentials',
        },
        { status: 400 },
      );
    }

    return HttpResponse.json(
      {
        code: 400,
        error_code: 'unsupported_grant_type',
        msg: `Unsupported grant type "${grant}"`,
      },
      { status: 400 },
    );
  }),

  http.get('*/auth/v1/user', () => HttpResponse.json(DEMO_USER)),

  http.post('*/auth/v1/logout', () => new HttpResponse(null, { status: 204 })),
];
