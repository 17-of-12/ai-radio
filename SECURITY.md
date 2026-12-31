# Security

ai-radio is a single-user, self-hosted app. It binds to `127.0.0.1` by default and refuses a
non-loopback bind without a password unless `RADIO_ALLOW_OPEN=1` is set explicitly.

## Exposure model

- `/radio/` and its exported static files are public by default (`RADIO_PUBLIC=1`); every
  `/api/*` route except `/api/login`, `/api/me` and `POST /api/logout` (which only clears a
  cookie and is a no-op for unknown tokens) requires either the session cookie or a
  configured API bearer token, and `/api/audio/*`, `/api/covers/*`, `/api/jobs*`, and all
  inference routes are authenticated.
- Set `RADIO_PASSWORD` or `RADIO_PASSWORD_FILE` before exposing the desk. Put a TLS reverse
  proxy in front of it, set `RADIO_TRUSTED_PROXIES` to that proxy's address so the login
  throttle and `Secure` cookie flag see the real client, and either preserve the original
  `Host` header or list the public hostname in `RADIO_ALLOWED_HOSTS`.
- Loopback binds reject arbitrary `Host` headers (loopback names, the concrete `RADIO_HOST`,
  and `RADIO_ALLOWED_HOSTS` are accepted), which blocks DNS-rebinding pages from driving a
  default passwordless desk. `RADIO_TRUSTED_PROXIES` is empty by default: `X-Forwarded-For`
  is ignored unless you explicitly trust your proxy.
- State-changing POSTs require `Content-Type: application/json`, a JSON object body and a
  same-origin `Origin`/`Referer` when the browser sends one. Ambiguous body framing is
  rejected and unread request bodies force the connection closed.

## API tokens

- API clients can authenticate with `Authorization: Bearer <token>` using a token from
  `RADIO_API_TOKEN` (single, label `env`) or `RADIO_API_TOKENS_FILE` (one `label:token`
  per line; blank lines and `#` comments allowed). Both sources can be combined.
- Tokens are alternatives to the desk password and grant full `/api/*` access, including
  render, delete, publish and roster changes. They are not scoped. Treat the token file
  like the password: owned by the service account, mode `0600`, outside the checkout and
  never included in a release tree.
- A configured but unreadable, empty, malformed or duplicate-token source is a hard
  startup failure. Tokens must be at least 24 characters and contain no whitespace or
  control characters; generate them with `python3 -c 'import secrets;
  print(secrets.token_urlsafe(32))'`.
- Only SHA-256 digests are kept in memory; plaintext tokens are never logged. Tokens are
  loaded once at startup: rotate/revoke by editing the file or environment and restarting
  the service. Browser sessions are independent and are revoked by `POST /api/logout`; a
  bearer token is not revoked by logout.
- An explicit `Authorization` header is authoritative: on protected routes an invalid or
  malformed bearer token returns `401` even if a valid session cookie is also present
  (`GET /api/me` is the public probe and reports `authed: false`). Bearer tokens do not
  bypass the `Host`, CSRF `Origin`/`Referer`, framing or body-validation checks.
- `GET /api/me` works with a bearer token and returns `{"authed": true, "password_set":
  true}`; it is the cheapest way for a client to verify a token. See [API.md](API.md) for
  the complete endpoint contract.
- No rate limit is applied to invalid bearer tokens; protect the token file and use
  high-entropy tokens. Login throttling applies only to `POST /api/login`.

## Reporting

Please report security issues privately through GitHub's vulnerability reporting for the
repository if it is enabled; otherwise open a minimal issue asking for a private channel and
wait for a reply before sharing exploit details. Include the affected
version (`VERSION`), deployment mode (loopback or proxied) and reproduction steps. There is
no bug bounty.
