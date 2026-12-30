# Security

ai-radio is a single-user, self-hosted app. It binds to `127.0.0.1` by default and refuses a
non-loopback bind without a password unless `RADIO_ALLOW_OPEN=1` is set explicitly.

## Exposure model

- `/radio/` and its exported static files are public by default (`RADIO_PUBLIC=1`); every
  `/api/*` route except `/api/login`, `/api/me` and `POST /api/logout` (which only clears a
  cookie and is a no-op for unknown tokens) requires the session cookie, and
  `/api/audio/*`, `/api/covers/*`, `/api/jobs*`, and all inference routes are authenticated.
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

## Reporting

Please report security issues privately through GitHub's vulnerability reporting for the
repository if it is enabled; otherwise open a minimal issue asking for a private channel and
wait for a reply before sharing exploit details. Include the affected
version (`VERSION`), deployment mode (loopback or proxied) and reproduction steps. There is
no bug bounty.
