# AGENTS.md — for the assistant helping someone run ai-radio

You are an AI coding assistant whose human has pointed you at this repository and asked for help
getting ai-radio going. Read [README.md](README.md) first for what the app is. This file is about
the part that needs a human decision: the model services.

**Short version: the app runs with nothing. The generative parts need up to three model services.
Never install software, download weights, start a service or open a port without asking the person
you are working for first.**

## Ground rules

1. **Anything that changes their machine is a question before it is an action.** Installing packages
   or containers, downloading model weights, starting a daemon, opening a firewall port, writing a
   systemd unit — say what will happen, where it goes, roughly how large the download is and what
   hardware it uses, then wait for a yes. "It seemed obvious" is not permission.
2. **Ask where inference should run before you plan it.** Do not assume this machine has a GPU, and
   do not assume it does not. Ask whether there is another machine on the network already serving
   ComfyUI, an OpenAI-compatible LLM server, or anything music-shaped.
3. **If they have no suitable GPU, say so plainly and let them pick** — point the app at a machine
   that does, or a hosted endpoint, or run it catalog-and-player only. All three are fine outcomes.
4. **Secrets stay out of the repository.** The desk password comes from `RADIO_PASSWORD` or a file
   named by `RADIO_PASSWORD_FILE`; never commit either. `*.env` and `DEPLOY.md` are gitignored.
5. **Do not edit `webapp/radio/assets/radio.js`.** It is a vendored, minified player bundle with no
   source. Our own additions live in `webapp/radio/player-info.js` and `player-info.css`.
6. **Python 3.9+ standard library only** — there is no requirements file and nothing to pip install
   for the app itself. `ffmpeg` is the only external binary it expects (MP3 encoding).
7. A render costs real GPU time (a 3:20 song is ~5–9 minutes on one card). Ask before queueing
   anything long; a 15-second test render is the usual smoke test.

## What is in the box

| path | what it is |
| --- | --- |
| `webapp/server.py` | the whole server — stdlib HTTP, the JSON API, the workers, the export |
| `webapp/static/` | the single-page desk: Roster, Fusion, Covers, Queue, Library, Radio |
| `webapp/radio/` | the app's copy of the player page (vendored `assets/radio.js` + `player-info.js/.css`) |
| `webapp/add_artist.py` | the "+ add band" pipeline (MusicBrainz, iTunes, the LLM caption) |
| `webapp/provision.py` | first-run provisioning: artist art, links, and the draft writeups |
| `webapp/export_radio.py` | writes the Library's player playlist + tracks into `webapp/radio/` |
| `fusion/` | the 22-artist catalog: `artists.jsonl`, `tracks.jsonl`, `pairings.jsonl`, `artist_meta.jsonl` + csv mirrors |
| `BACKENDS.md` | the exact contracts for the three model services — read this before wiring |
| `docs/` | the screenshots the README uses |

## Step 1 — run the app as it ships

It needs no models and no installs:

```sh
python3 webapp/server.py
# ai-radio fusion desk on http://127.0.0.1:8310 (music=not configured image=not configured llm=not configured)
```

Check it answers, then tell the human to open it:

```sh
curl -s http://127.0.0.1:8310/api/catalog | head -c 200   # the 22 artists
```

The Roster's first-run setup card fetches each band's cover art and their homepage / Wikipedia links
from the open web. That needs an internet connection and nothing else — it is not the inference
side, and it is fine to run when they ask for it.

Ask the human two things now rather than guessing:

- **Should this be reachable from other machines?** The default is loopback only (`RADIO_HOST`
  defaults to `127.0.0.1`). If they want the LAN, that is `RADIO_HOST=0.0.0.0`, and the app will
  warn when that is set without a password — ask whether they want one (`RADIO_PASSWORD_FILE`,
  mode 0600) before you expose it.
- **Which parts do they actually want?** Music, cover art, lyrics — or just the catalog and the
  player? With no model services everything except the generative side still works.

## Step 2 — ask about inference (before installing anything)

Put these questions to the human in one short list and wait for the answers:

1. Where should the model services run — this machine, another machine on the network, or a service
   you already use?
2. On any candidate machine: what GPU, and how much memory does it have? Is it yours to use?
3. Do you already run any of these: ComfyUI, an OpenAI-compatible chat server (vLLM, llama.cpp,
   ollama, LM Studio …), or an ACE Music / ACE-Step install? What URLs and ports?
4. Is it OK to install software there and download the model weights? Where should they live?
5. Do you want it as a background service (systemd or similar), or just a command you run by hand?

Then plan only against the answers you got.

### What the three services are

| env var | service | what it does for the song |
| --- | --- | --- |
| `MUSIC_API` | **ACE Music V1 Flash**, HTTP API | renders the song from the caption and lyrics |
| `IMAGE_API` | **FLUX.3 Image Klein**, behind a ComfyUI-compatible API | blends the two artists' cover art into the cover |
| `LLM_API` + `LLM_MODEL` | any **OpenAI-compatible** chat server | writes lyrics, track titles, cover prompts, artist captions and draft writeups |

All three are optional and independent: the desk works with none, some, or all of them, and tells
you by name when a feature is missing its backend (`music backend not configured (set MUSIC_API)`).

The exact request and response shapes, the ComfyUI node graph, the model file names, the
`enable_thinking` quirk and stub recipes for testing without a GPU are in [BACKENDS.md](BACKENDS.md).
Read it before wiring anything.

### What is reasonable to expect

- A 3:20 song renders in roughly 5–9 minutes on one GPU. The music backend is single-slot, and the
  desk serialises renders itself.
- A 1024² cover takes about a minute (16 steps, CFG 1.0).
- The LLM only has to write a few hundred words at a time and look at two images for the cover
  prompt — a 30B-class model on one GPU was plenty in the reference setup.

If no machine has a suitable GPU: say so and ask what they would like to do. Pointing `MUSIC_API` /
`IMAGE_API` / `LLM_API` at a hosted endpoint works exactly the same way; running catalog-and-player
only is a valid answer too.

## Step 3 — wire it, verify it, smoke-test it

Set the env vars for the desk's process — in the shell that starts it, or in whatever environment
file they use (ask before creating a systemd unit or a file under `/etc`):

```sh
export MUSIC_API=http://<music-host>:<port>
export IMAGE_API=http://<image-host>:<port>
export LLM_API=http://<llm-host>:<port>
export LLM_MODEL=<the model name the server expects>
```

Reach each one before queueing any work:

```sh
curl -s "$MUSIC_API/v1/models"   | head -c 200     # or whatever health path it has
curl -s "$IMAGE_API/system_stats" | head -c 200    # ComfyUI
curl -s "$LLM_API/v1/models"      | head -c 200
```

Then one small end-to-end render through the desk's own API — 15 seconds, no lyrics:

```sh
curl -s -X POST http://127.0.0.1:8310/api/jobs/music \
  -H 'Content-Type: application/json' \
  -d '{"caption":"Nerdcore hip hop over a crisp boom-bap beat, male rap lead, snare, synth bass","duration_sec":15,"seed":1,"steps":15,"a":"","b":""}'
# -> {"job_id":"20261228-..."}

curl -s http://127.0.0.1:8310/api/jobs/<job_id>     # status: queued -> rendering -> done | failed
```

A failed job carries an `error` string naming what went wrong. A done job's MP3 is at
`/api/audio/<job_id>.mp3`, the WAV at `/api/audio/<job_id>.wav`.

## Env vars

| var | default | what it does |
| --- | --- | --- |
| `PORT` | `8310` | listening port |
| `RADIO_HOST` | `127.0.0.1` | bind address. Non-loopback without a password prints a warning |
| `RADIO_PASSWORD` / `RADIO_PASSWORD_FILE` | — | optional login. Env wins; the file is fail-closed if unreadable or empty |
| `MUSIC_API` | empty | text-to-music base URL |
| `IMAGE_API` | empty | ComfyUI-compatible image base URL |
| `LLM_API` | empty | OpenAI-compatible chat base URL |
| `LLM_MODEL` | a Qwen-family default | the model name sent to `LLM_API` |
| `DATA_DIR` | `webapp/data` | jobs, audio, covers, sessions, the player playlist |
| `CATALOG_DIR` | the repo | where `fusion/` and `art/` live |
| `ARCHIVE_DIR` | `~/.local/share/ai-radio/library` | a backup copy of finished tracks (archive the files) |
| `RADIO_DIR` | `webapp/radio` | where the player's exported playlist and tracks are written |
| `RADIO_PUBLIC` | `1` | serve `/radio/` without login even when a password is set; `0` gates it too |

## Common follow-ups

- **First-run provisioning** — Roster → the setup card (or `POST /api/setup`): fetches cover art,
  homepage/Wikipedia links, and asks the LLM for the short band writeups. `GET /api/setup` reports
  coverage, `elapsed_s` and `eta_s`.
- **Add a band** — Roster → "+ add band". Looks up MusicBrainz, pulls the art, writes the caption.
- **Put a finished track in the player** — Library tab → add to player (or
  `POST /api/radio/publish {"id":"<job_id>"}`). One listener is: the Radio tab embeds `/radio/`.
- **Run the player-info self-test** — `node webapp/radio/test-player-info.js` (it is a node harness
  over the companion module; no dependencies).

## When you are done, report

- what you installed or changed (machine, paths), if anything;
- which env vars were set and where they live;
- the smoke-test result — the job id and its final status;
- the URL the human should open.

If something could not be done without their answer, say what you asked and stop there.
