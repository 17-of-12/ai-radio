# Connecting models to ai-radio

For a first song, start with [music](#music). Add [cover art](#cover-art) or
[chat](#chat) when you need them. If you're working on the app without a GPU, you can
[test the requests with stub responses](#testing-without-a-gpu).

The [Python app](webapp/server.py) calls services you run separately. This repository
includes the clients and the ComfyUI graph. You supply the model files and servers.
The reference server configs, model sources, download scripts and systemd units are in
[backends/](backends/README.md); `python3 backends/check.py` checks a running service
against the contracts below. Any service that implements them works.

## Service settings

Set these variables in the environment that starts `webapp/server.py`. Use base URLs
without a trailing slash. The client adds the paths shown below.

| Variable | Default | What to supply |
| --- | --- | --- |
| `MUSIC_API` | Unset | A service that accepts `POST /v1/tasks/run` and returns a WAV in JSON |
| `IMAGE_API` | Unset | A ComfyUI server with the nodes and model files used by the [cover workflow](#the-node-graph) |
| `LLM_API` | Unset | A chat server that accepts `POST /v1/chat/completions` |
| `LLM_MODEL` | `qwen4-35b-a3b` | The model ID your chat server expects |

For example, if the music service is listening on port 8000 of this machine, run this
from the repository root.

```sh
MUSIC_API=http://127.0.0.1:8000 python3 webapp/server.py
```

The editor listens on port 8310 by default. The [README](README.md)
lists the app's own port, password and storage settings.

**Choosing a server.** The clients don't send API keys or authorization headers. Use
trusted endpoints. If a service requires authentication, account for it in your deployment.
The app logs the configured URLs at startup, so keep credentials out of them.

## Music

We use ACE Music V1 Flash, served in the reference deployment by
[audio.cpp](https://github.com/0xShug0/audio.cpp) (`audiocpp_server`). The server config,
the q8_0 weights download script and a systemd unit are in
[backends/ace-music/](backends/ace-music/). If you have a different server or are writing
an adapter, the request below is the one to implement.

### The contract

There are two requests in a render. Only the first returns a job ID.

| Caller | Destination | What comes back |
| --- | --- | --- |
| Browser or script | `POST /api/jobs/music` on ai-radio | `{"job_id":"…"}` as soon as the app queues the job |
| ai-radio worker | `POST /v1/tasks/run` on `MUSIC_API` | HTTP 200 with the finished audio in `audio` |

For example, the [15-second test](AGENTS.md#check-the-requested-services) sends this
JSON to **ai-radio**.

```json
{
  "caption": "Instrumental with a dry snare and synth bass",
  "duration_sec": 15,
  "seed": 1,
  "steps": 15
}
```

The worker sends this JSON to **the music server**.

```json
{
  "model": "ace-music-flash",
  "request": {
    "text": "Instrumental with a dry snare and synth bass",
    "options": {
      "duration_sec": 15.0,
      "seed": 1,
      "num_inference_steps": 15
    }
  }
}
```

| App field | Field inside `request` | Rules |
| --- | --- | --- |
| `caption` | `text` | Required. The app trims surrounding whitespace. |
| `lyrics` | `options.lyrics` | Optional string. An empty field is omitted for an instrumental. |
| `duration_sec` | `options.duration_sec` | 15–600 seconds, default 200 |
| `seed` | `options.seed` | Integer, default 42 |
| `steps` | `options.num_inference_steps` | 1–60, default 15 |

The app keeps the artist names, lead selection and label with the job. It sends only the
fields shown above to the music service. The optional lyrics go in `options.lyrics`,
separate from `text`.

Return HTTP 200 and `Content-Type: application/json`. Replace the placeholder with the
base64 encoding of the complete WAV file, including its header.

```json
{"audio": "<base64 WAV>"}
```

Keep the request open until the render finishes. An asynchronous server needs an adapter
that waits for its result and returns the audio. A successful response with only a task ID
will fail with `no audio field in response`.

### What happens while you wait

- One music job runs at a time. A 200-second song takes about 5–9 minutes on our setup.
  The HTTP client uses a 3,600-second socket timeout.
- The worker checks the host and port before rendering. Two consecutive failed checks
  during a render, about 20 seconds apart, cause it to close the connection. Specify the
  port explicitly for HTTPS, since the TCP check defaults to port 80. Those checks stand
  down while a wedge recovery below is restarting the backend — the port is legitimately
  down across a restart — and resume for the single retry, so a genuinely dead backend
  during the retry still aborts the render and is reported as going offline.
- A single-slot backend that is already busy answers `POST /v1/tasks/run` with HTTP 503
  and a JSON `error.type` of `server_busy`. Two message shapes are recognized: a wedged
  holder —
  `model '<id>' is busy: current inference has run <N> ms (busy_timeout_ms=<M>); the
  previous request has likely wedged and cannot be cancelled` — and a lock wait that
  timed out — `model '<id>' is busy: timed out after <M> ms waiting for the inference
  lock`. Because the desk renders one job at a time, this 503 means the lock is held by
  an inference the desk never started (an orphan from a previous process or another
  client), so the job fails as today unless auto-recovery is configured: set
  `MUSIC_RECOVERY_CMD` (see CODING_STANDARDS.md) to a command that restarts the dedicated
  music backend. On a classified `server_busy` 503 the desk runs that command once,
  waits for `/health` to report `ok`, and retries the same job once. The command must be
  a **synchronous** restart: it must exit only once the backend process has been restarted
  again (for example `systemctl restart <unit>`, not `systemctl --no-block restart
  <unit>`). It runs in its own session with its output discarded — only the command name
  and exit code are logged, never the full command line or its output — and on timeout
  (`MUSIC_RECOVERY_TIMEOUT_S`) the whole process group is killed so no grandchild of the
  restart survives the attempt. The cooldown (`MUSIC_RECOVERY_COOLDOWN_S`) is reserved
  when an attempt starts, so a failed attempt counts against it too: a restart that keeps
  failing cannot hammer the backend, and the job fails through the normal path instead.
  The backend must be dedicated to this desk — recovery restarts it regardless of other
  clients — and recovery triggers only on the parsed 503, never on render age, so a
  legitimate in-flight long render is never interrupted.
  `MUSIC_BUSY_TIMEOUT_MS` (default 30000) shortens the desk's own lock wait so it fails
  fast instead of queueing behind another client's inference.
- Poll `GET /api/jobs/{job_id}` on **ai-radio**. A failed job has an `error` field.
  On success the worker writes `DATA_DIR/audio/{job_id}.wav` and sets `status` to `done`.
  Titling, MP3 encoding and archiving finish separately. The MP3 encoder uses `ffmpeg`
  with `libmp3lame`.
- Supplying both `a` and `b` on the app request also starts a cover attempt. A missing
  image service can produce `cover_status: "failed"` on a successful song. For an
  audio-only test, omit both names.

### Writing prompts for ACE Music

For the reference model, keep the caption and lyrics within 4,096 characters combined.
That budget belongs to the model. The app checks that the caption is present but doesn't
enforce the combined limit.

For a catalog entry, aim for one paragraph of 200–450 characters. Name the style, voice
or instrumental lead, a few instruments, how the energy changes and one detail about the
mix. Describe the sound without naming an artist or song. A tempo feel works well here.

> Brisk cabaret waltz with a low, conversational baritone. A plucked cello keeps time
> while a wheezy accordion answers each line. The chorus opens up into close harmonies
> and a stomping bass drum. Keep the room small enough to hear the keys click.

Put section cues such as `[Chorus - Full Band, Stacked Harmonies]` in the lyrics field.
Write each repeated chorus in full. The app's lyric prompt asks for original lines of
roughly four to eight syllables. Empty or tag-only lyrics are treated as instrumental by
the reference model.

<details>
<summary>Comparing a render with the ACE Music CLI</summary>

The reference tooling combines the two text fields internally before planning the song.
The HTTP client sends the fields separately. Don't paste the headings into the caption.

```text
# Caption
{description}

# Lyric
{lyrics}
```

Use `acemusic examples` for sample inputs, `acemusic run` to see the plan and
`acemusic show ID --json` to inspect a run. `acemusic retake` regenerates the ending
from a timestamp. The Python app doesn't invoke these commands.

</details>

## Cover art

The reference workflow uses FLUX.3 Image Klein in ComfyUI. It takes two JPEGs and
produces a 1024 × 1024 PNG. Both artists need files in `CATALOG_DIR/art/`. Check
`has_art` on each entry in `GET /api/catalog`. Use **Roster → start** to fetch missing art.
The three model files and their Hugging Face sources are listed in
[backends/comfyui/README.md](backends/comfyui/README.md), with a resumable download
script and a systemd unit.

**Use a plain HTTP base URL at the server root** for `IMAGE_API`, for example
`http://127.0.0.1:8188`. The upload code opens an HTTP connection directly to
`/upload/image`. It ignores a URL path prefix and doesn't negotiate TLS.

### Requests in order

| Step | Request | Expected response |
| --- | --- | --- |
| 1. Upload each JPEG | `POST /upload/image` as multipart form data with `image`, `type=input` and `overwrite=true` | HTTP 200 and `{"name":"first.jpg"}` for the first file. Use the returned names in nodes 4 and 5. |
| 2. Submit the graph | `POST /prompt` with the graph as the value of `prompt` | HTTP 200 and `{"prompt_id":"p1"}` |
| 3. Wait for the image | `GET /history/p1` every three seconds, for up to 900 seconds | An object keyed by the prompt ID, as shown below |
| 4. Download the first image | `GET /view?filename=cover.png&type=output` | HTTP 200 and the PNG bytes |

The history parser looks for `status_str` equal to `success` with `status_completed`
absent or null. A value of `true` in that second field can leave the app polling until
timeout. A `status_str` of `error` fails the job immediately.

```json
{
  "p1": {
    "status": {"status_str": "success"},
    "outputs": {
      "11": {"images": [{"filename": "cover.png"}]}
    }
  }
}
```

The client uses the first filename it finds in a nonempty `images` list. It doesn't pass
a subfolder to `/view`.

### The node graph

The filenames below are literal values in `comfy_graph()` in [server.py](webapp/server.py).
Check that your server recognizes all three before submitting a job.

| Loader | File |
| --- | --- |
| `UNETLoader` | `flux3-image-klein-int8-convrot.safetensors` |
| `CLIPLoader` with type `flux3` | `qwen3vl_4b_int8_convrot.safetensors` |
| `VAELoader` | `flux2-vae.safetensors` |

The graph uses Euler with the simple scheduler, CFG 1.0 and denoise 1.0. The default
seed is 42 and the default step count is 16. The reference setup took about 48 seconds
per cover.

<details>
<summary>Expand the complete graph sent as the value of prompt</summary>

The example uses the upload names `first.jpg` and `second.jpg`. Replace those, the
prompt in node 6, and the seed and steps in node 9 for your own job.

```json
{
  "1": {
    "class_type": "UNETLoader",
    "inputs": {
      "unet_name": "flux3-image-klein-int8-convrot.safetensors",
      "weight_dtype": "default"
    }
  },
  "2": {
    "class_type": "CLIPLoader",
    "inputs": {"clip_name": "qwen3vl_4b_int8_convrot.safetensors", "type": "flux3"}
  },
  "3": {
    "class_type": "VAELoader",
    "inputs": {"vae_name": "flux2-vae.safetensors"}
  },
  "4": {"class_type": "LoadImage", "inputs": {"image": "first.jpg"}},
  "5": {"class_type": "LoadImage", "inputs": {"image": "second.jpg"}},
  "6": {
    "class_type": "CLIPTextEncode",
    "inputs": {
      "text": "Combine <ref_image_0> and <ref_image_1> in one painted scene. No text.",
      "clip": ["2", 0]
    }
  },
  "12": {
    "class_type": "ConditioningZeroOut",
    "inputs": {"conditioning": ["6", 0]}
  },
  "7": {
    "class_type": "ReferenceMultiLatent",
    "inputs": {
      "positive": ["6", 0],
      "negative": ["12", 0],
      "vae": ["3", 0],
      "resolution": "resize",
      "resolution.megapixels": 1.0,
      "images": {"image0": ["4", 0], "image1": ["5", 0]}
    }
  },
  "8": {
    "class_type": "EmptyFlux2LatentImage",
    "inputs": {"width": 1024, "height": 1024, "batch_size": 1}
  },
  "9": {
    "class_type": "KSampler",
    "inputs": {
      "model": ["1", 0],
      "positive": ["7", 0],
      "negative": ["7", 1],
      "latent_image": ["8", 0],
      "seed": 42,
      "steps": 16,
      "cfg": 1.0,
      "sampler_name": "euler",
      "scheduler": "simple",
      "denoise": 1.0
    }
  },
  "10": {
    "class_type": "VAEDecode",
    "inputs": {"samples": ["9", 0], "vae": ["3", 0]}
  },
  "11": {
    "class_type": "SaveImage",
    "inputs": {"filename_prefix": "ai-radio-cover", "images": ["10", 0]}
  }
}
```

In node 7, `resolution.megapixels` is a literal key next to `resolution`.
The `images` input is an object keyed by `image0` and `image1`. Node 12 zeros the
negative conditioning.

</details>

### Where the cover prompt comes from

For an automatic cover, the app can send both JPEGs and style notes to a vision-capable
chat server. The first image is `<ref_image_0>` and the second is `<ref_image_1>`. If
chat is unavailable or rejects images, the built-in prompt asks for a single painted
scene without lettering or a watermark. If the job already has a `cover_prompt`, the app
uses it directly.

A standalone cover from **Covers** uses `POST /api/jobs/cover` with `a_slug`, `b_slug`
and an optional `prompt`. Those jobs run through one image worker. Automatic song covers
and retries use separate threads, so the image server can receive overlapping requests.

## Chat

Set `LLM_API` to the server root, omitting `/v1`. Set `LLM_MODEL` to a model the server
actually serves. All five tasks use `POST /v1/chat/completions`. Only the cover prompt
requires vision. The reference deployment served Qwen4-35B-A3B
(https://huggingface.co/Qwen/Qwen4-35B-A3B) through Radiance; the sanitized config and unit
are in [backends/llm/](backends/llm/).

Here is the shape of a title request with shortened message text.

```json
{
  "model": "qwen4-35b-a3b",
  "max_tokens": 40,
  "temperature": 0.9,
  "chat_template_kwargs": {"enable_thinking": false},
  "messages": [
    {"role": "system", "content": "Return a short title."},
    {"role": "user", "content": "An instrumental with dry snare and synth bass."}
  ]
}
```

Return a nonempty string in `choices[0].message.content`.

```json
{"choices": [{"message": {"content": "Night Shift"}}]}
```

**If you get HTTP 400**, check whether the server accepts `chat_template_kwargs`.
The client sends `enable_thinking: false` on every request because the reference model
otherwise returned empty content. The app has no environment switch for this field.
A server that rejects it needs a compatible adapter or a change to the request builders.

### Tasks and fallbacks

| Task | Input | If chat is unavailable |
| --- | --- | --- |
| Lyrics | Duration, both artists' traits, lead and up to 1,200 caption characters | A template. Look for `source: "draft"` and `error` in the app response. Stored starter lyrics can bypass chat. |
| Title | Up to 1,500 caption and 4,000 lyric characters | Up to five words from the first sung line, then the caption, artist pair or `Untitled` |
| Cover prompt | Two JPEG data URLs in `image_url` parts, plus style notes | The built-in cover prompt |
| New artist | Artist name, MusicBrainz genres and tags, optional hint | Adding the artist fails because a catalog caption is required. |
| Artist description | Catalog facts, traits and reference titles | Text derived from those fields, marked `about_source: "derived"` |

<details>
<summary>Token limits, temperatures and timeouts</summary>

| Function | Maximum tokens | Temperature | Timeout |
| --- | --- | --- | --- |
| `lyrics_llm` | `min(3000, 400 + int(3 * duration_sec))` | 0.9 | 120 s |
| `generate_title` | 40 | 0.9 | 60 s |
| `cover_prompt_llm` | 400 | 0.9 | 180 s |
| `caption_llm` | 220 | 0.8 | 120 s per attempt |
| `llm_about` | 260 | 0.7 | 120 s |

The first three functions live in [server.py](webapp/server.py). For a new artist,
[add_artist.py](webapp/add_artist.py) can try up to three times for a caption of
200–450 characters. A transport error stops the attempt immediately. Roster descriptions
come from [write_about.py](webapp/write_about.py).

</details>

## Testing without a GPU

To check that the editor works, use the [catalog and caption checks](AGENTS.md#check-the-editor-first).
To test the workers, point only the services under test at local HTTP stubs. The three
stubs are already written in [backends/stubs/serve.py](backends/stubs/serve.py):
`python3 backends/stubs/serve.py` serves all three on 127.0.0.1 ports 9101 (music),
9102 (image) and 9103 (chat) and prints the env lines; `python3 backends/check.py --render`
then runs one round-trip of each. The shape each stub must answer:

- **Music.** Serve the following script's JSON output at `POST /v1/tasks/run`. It produces
  one second of silence in a valid WAV container. The stub must accept TCP connections
  even when the client closes them without sending an HTTP request.
- **Image.** Implement the four routes in [Requests in order](#requests-in-order). Return
  the actual upload names, the same prompt ID in both responses and a valid PNG. The app
  still checks for two local JPEGs before upload.
- **Chat.** Return the [chat response](#chat) above. Use a 200–450 character paragraph
  instead of a title to exercise new-artist captions. Artist lookup itself uses the internet.

```python
import base64
import io
import json
import wave

buf = io.BytesIO()
with wave.open(buf, "wb") as wav:
    wav.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
    wav.writeframes(b"\x00\x00" * 8000)
print(json.dumps({"audio": base64.b64encode(buf.getvalue()).decode("ascii")}))
```

A successful music test leaves a playable WAV in `DATA_DIR/audio/`. Use the job ID
to check that file before troubleshooting MP3 encoding, covers or playlist export.
