# Working on ai-radio

Start with the [walkthrough](README.md). Use [API.md](API.md) for the authenticated HTTP API
(including bearer tokens and copy-pasteable agent examples), [BACKENDS.md](BACKENDS.md) for
the model APIs and [CHANGELOG.md](CHANGELOG.md) / [SECURITY.md](SECURITY.md) for release and
hardening notes.

## Helping someone run the app

Find out what they want to do before planning a model install.

| Goal | What they need |
| --- | --- |
| Browse the catalog, edit prompts or play local MP3s | Python 3.9+ and its standard library |
| Render a song | A running [music service](BACKENDS.md#the-contract) |
| Export MP3s to the player | `ffmpeg` with `libmp3lame` |
| Generate covers | A compatible ComfyUI server and artwork for both artists |
| Draft lyrics and titles with a model | A chat server. Without one, the app uses templates and text from the track. |
| Add an artist | Internet access and a chat server to write the catalog entry |

Ask only for missing details. Find out where inference should run and whether compatible
services already exist. Get their base URLs. For a new install, confirm which machine and
GPU you can use, available memory, where weights should live and whether the user wants
a manual launch or a background service. If the hardware falls short, offer the editor
and player on their own or a compatible service on another machine.

The reference server configs, model download scripts and systemd units for all three
services live in [backends/](backends/README.md) — start there instead of working out an
install from scratch. With no GPU, `python3 backends/stubs/serve.py` runs all three
contracts as stubs and prints the environment lines to start the app.

### Before changing a machine

- Get permission before installing software, downloading weights, writing configuration,
  starting services or opening ports. Describe the host, paths, download size and hardware
  involved. Check before starting a long render.
- Keep the app on `127.0.0.1` unless the user wants network access. Discuss the bind address
  and password before exposing it. For a password file, use `RADIO_PASSWORD_FILE` and mode
  `0600`. A nonempty `RADIO_PASSWORD` takes precedence. An unreadable or empty password file
  stops startup when the app needs to read it.
- **The player skips login by default.** To protect `/radio/` too, configure a password and set
  `RADIO_PUBLIC=0`. A separately hosted copy needs its own access controls.
- **Default exposure rule: bandwidth is free, inference is not.** When planning what to
  expose, leave anything that only serves bytes openable without a password — the exported
  station (`/radio/`), its playlist and track files, cover images, the catalog and read-only
  listings — because that costs only bandwidth the owner has to spare. Put the password in
  front of everything that spends GPU time or changes state: music, cover and lyrics/title
  generation, roster setup, adding artists, and publish/order/delete calls. On a
  non-loopback bind, never leave an inference route reachable without auth. The preferred
  posture is the app default: `/radio/` plays without login, the desk and every `/api/*`
  route except `/api/me` answer 401 without the session cookie or a configured API bearer
  token. API clients use `Authorization: Bearer` from `RADIO_API_TOKEN` or a `0600`
  `RADIO_API_TOKENS_FILE`; see [API.md](API.md). Tokens are full-access desk credentials;
  never print them or commit them.
- **Pre-rendered demos are free.** Anything already rendered — demo audio, cover images,
  an exported station copy, sample jobs — costs nothing to hand out. Publish and serve it
  openly (README, demo sites, sample exports) without auth or approval friction; only a
  fresh render costs GPU time.
- Keep credentials (the password and API bearer tokens) out of the checkout, command
  output and handoff notes. The app prints backend URLs at startup. Check what data will leave the machine before using a remote model.
- On an existing install, check for queued or active work before a restart. Queued jobs resume.
  A render in progress is marked failed. An interrupted Roster setup can resume automatically.

## Check the editor first

After approval, run this from the repository root. A fresh checkout needs no pip install.

```sh
python3 webapp/server.py
```

Open <http://127.0.0.1:8310>. The startup banner lists the configured URLs. It doesn't test them.
In a second terminal, try the README pairing. These examples assume the default address and
no password. If login is enabled, use the signed-in browser for the equivalent checks.

```sh
APP=http://127.0.0.1:8310
curl -fsS "$APP/api/catalog" |
  python3 -c 'import json, sys; print(len(json.load(sys.stdin)["artists"]), "catalog entries")'

curl -fsS "$APP/api/fusion/suggest" \
  -H 'Content-Type: application/json' \
  -d '{"a":"The Stupendium","b":"The Cog is Dead","lead":"a"}'
```

The release has 22 catalog entries. Look for a nonempty `draft` mentioning banjo and accordion.
Neither check contacts a model. To test local playback, open
[the standalone player](http://127.0.0.1:8310/radio/?local) and choose a local MP3.

For artist links and art, use **Roster → start** when requested. This contacts public metadata
and artwork services and can update catalog files.

| Roster action | Request |
| --- | --- |
| Start or resume | `POST /api/setup/start` with `{}`. A running setup returns HTTP 409. |
| Check progress | `GET /api/setup` returns `coverage`, `art_attempted`, `elapsed_s`, `eta_s` and `errors`. |
| Stop | `POST /api/setup/stop` with `{}` |

An artist can count as attempted even if no cover was found. Check `has_art` in
`GET /api/catalog` for both artists before testing covers.

## Test suite

Run from the repo root (dev tree or release tree):

```sh
python3 webapp/tests/run_all.py
```

Stdlib-only, no GPU, no external network: it starts a throwaway desk server
on 127.0.0.1 pointed at the stub backends (`backends/stubs/serve.py`), with
every writable dir under a /tmp scratch dir that it deletes afterwards. The
python3 suites cover the contract tests (auth, catalog, fusion draft, render
round-trip, radio publish/export, headers/Host/framing/CSRF), unit checks,
cover isolation, job-store recovery and music wedge-detector recovery
(`test_music_recovery.py`, in-process fake backend on loopback); the node half
runs the player harness (`webapp/radio/test-player-info.js`), the reorder
validator, the queue-view suite and the desk script-load safety net
(`test_desk_scripts.js`). All suites
must pass; any failure exits non-zero.

## Check the requested services

Use [the service settings](BACKENDS.md#service-settings) for the app process. Set only the
URLs the user wants, then start or restart the app with those values. Check each service's
documented health route if it has one. A model list alone can't verify a render.

`python3 backends/check.py` checks whatever `MUSIC_API`, `IMAGE_API` and `LLM_API` are
set (add `--render` for one real short render of each — ask first, it costs GPU time),
and `python3 backends/smoke.py` drives a 15-second music job through the desk's own API.
The manual checks below do the same things step by step.

- **Chat.** In **Fusion**, load the README pair and click **write lyrics**. In the response to
  `POST /api/fusion/lyrics`, `source: "llm"` confirms a model response. A `draft` is the
  fallback. Check its `error` field. A `starter` uses stored lyrics.
- **Covers.** For an approved test in **Covers**, choose two artists with art. Check the job's
  `status` and PNG. For a cover attached to a song, check `cover_status` and `cover_error`
  separately from the audio result.
- **Music.** For an approved short test, use the command below. It submits one 15-second
  instrumental. Leaving out both artist names skips the cover request. If chat is configured,
  the app may still request a title.

```sh
APP=http://127.0.0.1:8310
JOB_ID=$(
  curl -fsS "$APP/api/jobs/music" \
    -H 'Content-Type: application/json' \
    -d '{"caption":"Instrumental with a dry snare and synth bass","duration_sec":15,"seed":1,"steps":15}' |
    python3 -c 'import json, sys; print(json.load(sys.stdin)["job_id"])'
) && printf 'Job %s\n' "$JOB_ID"
```

Check the same job again until it finishes. Running the submission command again creates
another job.

```sh
curl -fsS "$APP/api/jobs/$JOB_ID"
```

A job moves from `queued` to `rendering` and then `done` or `failed`. Read `error` on failure.
For music, `done` means the WAV is ready at `/api/audio/{job_id}.wav`. The app finishes the
title and MP3 separately. Check `/api/audio/{job_id}.mp3` if MP3 export matters.

## Check the player

Use **Library → add to player** on a track the user wants published. Check **Radio** after
export.

- `POST /api/radio/publish` with `{"id":"<job_id>"}` toggles membership. After a timeout, check `ids` in
  `GET /api/radio/playlist` before retrying. A second successful request undoes the first.
- `exporting: false` means the worker is idle. Verify the track is in `playlist.js` and the
  MP3 exists in `tracks/`. Check the server log if an export didn't appear.

For a static station, copy the player directory (`RADIO_DIR`, default `webapp/radio/`).
The export includes captions, lyrics and artist links. Review them before publishing.

## Editing the project

| Area | Files |
| --- | --- |
| HTTP routes, workers, jobs and MP3 tags | [server.py](webapp/server.py) |
| Editor, Library and embedded player controls | [static/](webapp/static/) |
| Roster and catalog data | [provision.py](webapp/provision.py), [add_artist.py](webapp/add_artist.py), [write_about.py](webapp/write_about.py), [fusion/](fusion/) |
| Player metadata and static export | [radio_info.py](webapp/radio_info.py), [export_radio.py](webapp/export_radio.py) |
| Player controls and styling | [player-info.js](webapp/radio/player-info.js), [player-info.css](webapp/radio/player-info.css) |
| Reference backend configs and scripts | [backends/](backends/README.md) |

Keep the Python app compatible with Python 3.9 and the standard library. The desk hosts the
player inline in `#radio-root` (no iframe) and updates it live through
`window.FUSION_PLAYER.setPlaylist()`. `webapp/radio/assets/radio.js` is a minified third-party
bundle that carries one marked AI-radio integration patch (gated on `window.RADIO_INLINE` /
`RADIO_BASE` so standalone `/radio/` is unchanged) — do not edit it beyond that block. Desk
player CSS is generated by `python3 webapp/scope_player_css.py` into `static/radio-inline.css`.
The editable player code lives alongside the page. Run its dependency-free test with Node from
the repository root.

```sh
node webapp/radio/test-player-info.js
```

Check `git status` before handing off. Roster setup and export can change tracked files,
including `fusion/artist_meta.jsonl` and `webapp/radio/playlist.js`. Keep local data out of
unrelated commits. The [README](README.md) lists the app settings.

Report the URL to open, what changed on each host, where settings live, which checks passed
and any unresolved issue. Include job IDs and final states for renders you actually ran.
