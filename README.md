# ai-radio

We asked a local music model to leave room between rap lines for a banjo and an accordion
to answer. To hear how that went, play **I Am The Engine** (track 4) on
[17 of 12 Radio](https://17of12.tech/radio/).

**Release 0.1.5** is the current tagged public snapshot — see [CHANGELOG.md](CHANGELOG.md) and [SECURITY.md](SECURITY.md).

**ai-radio** is the web app we built to make songs like that on our own hardware. Pick two artists
and choose who leads. The app uses their catalog entries to draft a description of how they might
sound together. You can edit every word before sending it to the music model along with your
lyrics. The app doesn't sample the artists' recordings.

[![The Radio tab: the visualizer, playlist with durations and queue summary, and transport controls](docs/radio.png)](https://17of12.tech/radio/)

Our station runs a slightly modified version of the player.
[See the editor and player that ship with ai-radio.](https://17-of-12.github.io/ai-radio/)

## Try the same pairing

**Python 3.9+** and its standard library are enough to try the editor and player. To turn a
prompt into audio, you'll [connect a music model](#make-a-track).

```sh
git clone https://github.com/17-of-12/ai-radio.git
cd ai-radio
python3 webapp/server.py
```

Open <http://127.0.0.1:8310>. You can skip the **Roster** setup for now.

1. Go to **Fusion** and choose **Free**.
2. Put **The Stupendium** in A and **The Cog is Dead** in B. Click **Load pair**.
3. Read the **Caption**. That's the prompt for the music model. With the **A** card as lead
   (`LEADS`), it puts the rapper up front over a snare, synth and bass.
4. Click the **B** card (or the swap button between the cards). Now the banjo and accordion
   carry the melody. Pick the version you like and edit the caption in plain English.

The [catalog](fusion/artists.jsonl) has 22 entries, mostly nerdcore and steampunk. Under
**Pairings**, **Compatible** suggests artists with similar sounds and **Contrast** pairs The
Stupendium with Steam Powered Giraffe. You can hear that pairing on track 3, **Ghosts Inside
the Machine**.

Your playlist starts empty. To try the player right away, open it in
[local mode](http://127.0.0.1:8310/radio/?local) and choose a few MP3s from your device.

<details>
<summary>See the Fusion screen with a larger catalog</summary>

![The Fusion tab: two artist cards with Johnny Hollow leading Unwoman, the caption and lyrics editors, and the render bar with duration presets and Advanced options](docs/fusion.png)

</details>

## Make a track

We use **ACE Music V1 Flash** for audio. It works without a chat or image model. You'll need
to supply the weights and run a compatible HTTP server on this machine or another one on your
network. Install `ffmpeg` for MP3 export.

Check the [music API contract](BACKENDS.md#the-contract) before you set up the server.
The app calls `POST /v1/tasks/run` and expects a base64-encoded WAV in the JSON response.

Server configs, model download scripts, service files and a verify script for the audio, image and chat services are in [backends/](backends/README.md). To try the whole flow without a GPU, run the stub servers (`python3 backends/stubs/serve.py`) and start the app with the three URLs it prints.

Once the service is running, stop the app with Ctrl+C. Restart it with `MUSIC_API` set to
your server's base URL. Replace `http://music-box:8000` with yours.

```sh
MUSIC_API=http://music-box:8000 python3 webapp/server.py
```

Back in **Fusion**, load your pair and give the rapper a few lines of your own. Leave the lyrics
blank for an instrumental. Select **15s** and click **Render** — progress and the finished
player appear in place on the Fusion tab, and the job also shows up in **Queue**. A full 3:20
track takes 5–9 minutes on our setup. **Queue** is the operational lane — active renders,
recent failures and the last five completions, with search and an **All history** view;
finished music lives in **Library** and cover history in **Covers**. Queued renders can be
deleted from Queue before they start, and the Render button stays disabled while a Fusion render is
in flight.

ACE Music sings what's on the page. If you want the chorus three times, write it out three times.

### Optional models

**Lyrics and titles.** Set `LLM_API` to the base URL of an OpenAI-compatible chat server and
`LLM_MODEL` to the model name. This also enables **+ add band** in **Roster**. Without a chat
model, **write lyrics** uses a simple template.

**Cover art.** Set `IMAGE_API` to a ComfyUI server running the FLUX.3 Image Klein workflow.
Click **start** in **Roster** to fetch artist links and artwork from MusicBrainz, the Cover Art
Archive and iTunes. Once both artists have artwork, the image model can combine the two covers
while the song renders.

[BACKENDS.md](BACKENDS.md) lists the model files, request formats and ComfyUI workflow, along
with ways to test without a GPU. If you're using a coding assistant, point it at [AGENTS.md](AGENTS.md). For scripted or
agent access, read [API.md](API.md) for bearer-token auth, endpoint contracts and
copy-pasteable examples.

## Share your station

In **Library**, click **add to player** on a finished track, then open **Radio**. Listeners can
read the lyrics, follow links to the artists who inspired the track, and download the MP3 with
its tags and any cover art. Open a track's **info dialog** and click **Copy link** to share a
direct link (built from the page's own origin/player path) that opens the radio and starts that
track; if the browser blocks autoplay, the player selects the track and shows its visible
"Press Play to enable audio" prompt (the Play control stays ready).

To put the station on a website, copy the contents of [`webapp/radio/`](webapp/radio/) to
your static host once the export finishes. That's the whole player, including the Three.js
visualizer, playlist and music. The Python app and model servers can stay on your network.
The captions and lyrics go into both `radio-info.json` and the MP3 tags, so check them before
publishing.

The player also ships a web app manifest (`manifest.webmanifest` with 192/512 icons), so
listeners can install it from a Chromium or iOS browser ("Add to Home Screen"). There is
deliberately no service worker and no offline cache: every load fetches the live playlist
and assets, so deploys never leave anyone stuck on a stale cached build. Serve
`.webmanifest` as `application/manifest+json` if your static host does not already (the
built-in desk server does). Installability needs HTTPS, and with `RADIO_PUBLIC=0` the
installed app has no login form — keep `/radio/` public if you want listeners to install
it.

**Upgrading a running install:** keep your live state outside the code checkout or back it up
before replacing it — `DATA_DIR` (jobs, covers, playlist order), `CATALOG_DIR` (`fusion/` and
`art/`, which the desk's Add-a-band and metadata backfill write to), `ARCHIVE_DIR`, and the
exported tracks/covers under `RADIO_DIR`. A GitHub release snapshot is a fresh single commit,
not a continuation of your local history, so do not `git pull` over a live install and never
overwrite `fusion/` or `art/` with the example catalog from the repo. Copy only the code and
keep the data directories intact.

<details>
<summary>Server settings and file locations</summary>

Set these environment variables before starting `webapp/server.py`. All three service URLs
default to empty. The default `LLM_MODEL` is `qwen4-35b-a3b`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `RADIO_HOST` | `127.0.0.1` | Listen on this machine only by default. |
| `PORT` | `8310` | Web app port. |
| `RADIO_PASSWORD_FILE` | Unset | Read the app password from a file. |
| `RADIO_PASSWORD` | Unset | Set the password directly. Takes precedence over the file. |
| `RADIO_API_TOKEN` | Unset | Single bearer token for API clients (label `env`); only matters when a password gate is active. See [API.md](API.md). |
| `RADIO_API_TOKENS_FILE` | Unset | Path to a `label:token` lines file for multiple API clients (mode `0600`); merged with `RADIO_API_TOKEN`; read at startup. |
| `RADIO_PUBLIC` | `1` | Serve `/radio/` without a login, even when the app has a password. Set to `0` to apply the same login to the player. |
| `RADIO_TRUSTED_PROXIES` | empty | Comma-separated proxy IPs/CIDRs whose `X-Forwarded-For` is trusted for the login throttle and `Secure` cookie flag. Leave empty for direct/loopback use; set it to your reverse proxy's address when a proxy forwards client requests (the client is taken as the rightmost untrusted hop). |
| `RADIO_ALLOWED_HOSTS` | empty | Extra public hostnames accepted in the `Host` header (comma-separated, e.g. `radio.example.org`). Loopback names and a specific `RADIO_HOST` are always allowed; wildcard binds are not. A reverse proxy should preserve the original `Host` header or list the host it forwards here. |
| `RADIO_ALLOW_OPEN` | Unset | Refuses to bind a non-loopback address with no password unless this is set to `1`. |
| `MAX_MUSIC_QUEUE` / `MAX_IMAGE_QUEUE` | `25` / `100` | Maximum active (queued + rendering) jobs per backend; extra submissions get HTTP 429. |
| `MAX_CONCURRENT_REQUESTS` | `64` | Concurrent request handler cap (503 when saturated); request headers/body reads have 15 s deadlines. |
| `MUSIC_BUSY_TIMEOUT_MS` | `30000` | Music worker — top-level `busy_timeout_ms` sent on `POST /v1/tasks/run` to shorten inference-lock waits (`0` omits the field). Clamped to 0–300000. |
| `MUSIC_RECOVERY_CMD` | Unset | Music worker — optional restart command (argv, no shell) run when the backend answers a parsed `server_busy` 503; empty disables auto-restart. Must restart the backend synchronously (e.g. `systemctl restart <unit>`, not `--no-block`); see [BACKENDS.md](BACKENDS.md). |
| `MUSIC_RECOVERY_COOLDOWN_S` | `600` | Music worker — minimum seconds between recovery attempts (reserved when an attempt starts, so a failed attempt counts too). Clamped to 0–86400. |
| `MUSIC_RECOVERY_TIMEOUT_S` | `90` | Music worker — timeout for the recovery command itself; on timeout its whole process group is killed. Clamped to 1–3600. |
| `MUSIC_RECOVERY_WAIT_S` | `120` | Music worker — how long to poll `GET {MUSIC_API}/health` for `status: ok` after the command succeeds. Clamped to 0–3600. |
| `DATA_DIR` | `webapp/data` | Jobs, audio, covers and playlist order. |
| `CATALOG_DIR` | Repository root | Parent directory of `fusion/` and `art/`. |
| `ARCHIVE_DIR` | `~/.local/share/ai-radio/library` | Backup copies of tracks, kept even after you delete a job. |
| `RADIO_DIR` | `webapp/radio` | Player files and exported tracks. |

</details>

### Hardening defaults

- Session cookie is `HttpOnly`, `SameSite=Lax`, server-expired after 7 days (changing
  `RADIO_PASSWORD` invalidates every session) and marked `Secure` when a trusted reverse
  proxy reports HTTPS.
- Scripted and agent clients can use `Authorization: Bearer <token>` from
  `RADIO_API_TOKEN` or `RADIO_API_TOKENS_FILE` instead of a login cookie. On protected
  routes a malformed or invalid bearer header returns 401 and does not fall back to a
  cookie (`GET /api/me` reports `authed: false`); tokens have full desk access, are stored
  only as SHA-256 digests in memory and require a restart to rotate. See [API.md](API.md).
- State-changing `POST` routes require a JSON object body (`Content-Type:
  application/json`) and reject cross-origin `Origin`/`Referer` requests; malformed field
  types return a 400 JSON error instead of dropping the connection.
- CSP is `script-src 'self'` with no inline scripts/handlers; the desk sends
  `X-Frame-Options: SAMEORIGIN`, while the public `/radio/` player is allowed to be
  cross-origin framed (`frame-ancestors *`) for embeds. Responses also carry nosniff,
  referrer, permissions, cross-domain-policy, CORP and HSTS headers.
- Login throttling is per real client IP (rightmost untrusted `X-Forwarded-For` hop, only
  when the peer is in `RADIO_TRUSTED_PROXIES`) with atomic attempt reservation; the outbound
  artist-metadata fetches only follow HTTPS redirects within their known API domains and
  restrict MusicBrainz URL relations to the matching service domains.
- `Host` must name a loopback host, the concrete `RADIO_HOST`, or an entry in
  `RADIO_ALLOWED_HOSTS` (DNS-rebinding guard); ambiguous HTTP body framing
  (`Transfer-Encoding`/duplicate `Content-Length`) and bodies on GET/HEAD are refused, and
  unread bodies force `Connection: close`. Unknown-token `POST /api/logout` is a cheap no-op
  that only clears the cookie; the session store write is serialized and 0600.

## License

ai-radio is source-available under [MIT + No Capture 1.1](LICENSE). See [NOTICE.md](NOTICE.md)
for third-party licenses and artwork sources.
