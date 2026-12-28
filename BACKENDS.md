# BACKENDS — the ai-radio stack

Everything an implementer needs to stand up (or stub) the three backends the
fusion desk talks to: the **audio model** (ACE Music V1 Flash), the **image
model** (FLUX.3 Image Klein through a ComfyUI-compatible API), and the **LLM**
(OpenAI-compatible chat). Every request/response shape below is taken
verbatim from `webapp/server.py` (and `webapp/add_artist.py`,
`webapp/write_about.py`) — if a shape and the code disagree, the code wins.

No internal hostnames or deployment values appear in this document; the
operator's private runbook (`DEPLOY.md`, not shipped) has the live ones.

## Architecture

The desk (`webapp/server.py`) is one stdlib-only Python process. The three
backends are optional, each behind an environment variable, and each is a
plain-HTTP service the desk dials only when configured:

| env var | backend | used for | single-slot? |
|---|---|---|---|
| `MUSIC_API` | text-to-music (ACE Music V1 Flash) | rendering the fusion track (`music_worker`) | yes — the desk serialises renders itself |
| `IMAGE_API` | ComfyUI-compatible image server (FLUX.3 Image Klein) | blending the two artists' cover art into the mashup cover (`image_worker`, `mashup_cover_thread`) | yes |
| `LLM_API` + `LLM_MODEL` | OpenAI-compatible chat completions | lyrics, track titles, cover prompts, new-artist captions, artist writeups | n/a (calls are short) |

An empty value means "not configured" and the affected feature degrades
instead of dialling a hardcoded host:

- no `MUSIC_API` — music jobs fail cleanly with
  `music backend not configured (set MUSIC_API)`.
- no `IMAGE_API` — cover jobs fail cleanly with
  `image backend not configured (set IMAGE_API)`.
- no `LLM_API` — lyrics fall back to a mechanical draft, track titles to the
  first sung line, cover prompts to the built-in default, artist writeups to
  a derived mechanical text, and *adding a new band* fails with
  `LLM backend not configured (set LLM_API)` (the caption is essential to
  adding an artist, so that one has no fallback).

Without all three the desk is still a working catalog + roster + player +
job queue; it just can't render.

The render backends are single-slot, so the desk gives each one a serial
worker thread (`MUSIC_Q` / `IMAGE_Q`) and never overlaps two renders on the
same backend.

## Audio model — ACE Music V1 Flash

The reference audio backend is the open **ACE Music V1 Flash** stack (the
`acemusic` CLI and its HTTP API). The exact serving wrapper used in the
reference deployment lives outside this repo: **any service that implements
the POST contract below satisfies the desk** — the desk only ever makes the
one request described here.

The model's own tooling (as named in the upstream prompting docs) is:

- `acemusic run` — generate a song; the generation plan is shown as soon as it is written
- `acemusic examples` — the built-in example prompts
- `acemusic show ID --json` — inspect a generated song
- `acemusic retake` — regenerate the tail of a song from a timestamp

### The contract

The desk calls, synchronously:

```
POST {MUSIC_API}/v1/tasks/run
Content-Type: application/json

{
  "model": "ace-music-flash",
  "request": {
    "text": "<the fusion caption>",
    "options": {
      "duration_sec": 200,
      "seed": 42,
      "num_inference_steps": 15,
      "lyrics": "<section-tagged lyrics — only present when non-empty>"
    }
  }
}
```

- `duration_sec` is a number of seconds (UI range 15–600).
- `seed` is an integer (UI default 42).
- `num_inference_steps` is an integer; the desk sends
  `int(job['steps'] or 15)` (UI default 15, range 1–60).
- `lyrics` is sent **only when non-empty** — an empty or absent `lyrics`
  means instrumental.

The backend must answer **HTTP 200 with JSON containing the rendered audio
base64-encoded in `"audio"`**:

```json
{ "audio": "<base64 WAV>" }
```

The desk reads only the `audio` field, decodes it and stores it as
`DATA_DIR/audio/<job-id>.wav`.

Timing and safety:

- The call is synchronous and long-running. The desk uses a **1-hour client
  timeout**; in the reference deployment a 3:20 song takes roughly
  **5–9 minutes wall on one card**.
- Before each render the desk TCP-probes the backend host (fail fast with
  `music backend {MUSIC_API} unreachable — nothing was rendered` when it is
  down), and a watchdog aborts the in-flight socket if the host stops
  answering for two consecutive 20 s probes.
- One render at a time: the desk serialises the queue itself.

### Caption format (what goes in `request.text`)

A song is made from two pieces of text: a **description** (the caption) of
how it should sound, and optional **lyrics** with section tags. The model
receives exactly:

```text
# Caption
{your description}

# Lyric
{your lyrics, each line stripped of leading and trailing spaces}
```

It then writes a **plan** (tempo, key, metre, duration, language, its own
restatement of the caption); everything after the plan follows the plan, so
a song goes where its plan goes. Two limits apply:

- The description is required, and description + lyrics together may be at
  most **4,096 characters**.
- Lyrics that are empty, or contain only tags such as `[Intro]`, become
  `[Instrumental]` — the song has no sung words.

Caption rules (the catalog ships one pre-written caption per artist;
`add_artist.py` writes new ones in this shape):

1. **One paragraph, 200–450 characters, no line breaks.**
2. **No artist names, band names or song titles** in the caption — describe
   the sound, never name a reference artist.
3. Order of content, roughly in order of effect:
   1. *Genre and style*, specific ("dark cabaret waltz", "celtic punk" —
      never bare "rock" or "electronic"); two or three style words, no
      contradictions.
   2. *Voice*: gender, register, manner — or the word "instrumental".
   3. *Instruments*: the 3–5 that carry the sound, named plainly.
   4. *Mood and how it moves* ("creeping menace that opens into a stomping
      chorus").
   5. *One production-texture phrase* ("dry close-mic'd room sound").
4. Tempo is expressed as a feel ("waltz tempo"), not numbers — exact BPM is
   a generation-time setting.
5. No self-contradictions, no structure ("verse 1 is…") — structure belongs
   in lyrics section tags, one energy arc maximum.

Example (the shape every catalog caption follows):

> "Steampunk gothic waltz: baroque string stabs and music-box celesta over a
> driving industrial four-on-the-floor, hurdy-gurdy counter-melody. Male
> baritone, theatrical and slightly sneering, doubled by a darker female
> voice on the hook. Minor-key cabaret drama, brass-hall reverb, clockwork
> percussion ticking under the verse."

Lyrics use section tags with a short arrangement note after a dash —
`[Chorus - Full Band, Stacked Harmonies]` — repeated choruses written out
each time (the model sings only what is written). The desk's own lyrics
system prompt (`LYRICS_SYSTEM` in `server.py`) encodes the same rules: 4–8
syllables per line, original lyrics only, voices assigned in the section
tags, total length fitted to `duration_sec`.

> The dev-tree file `ace_prompts/CAPTION_SPEC.md` (the batch-writer spec
> for the full catalog corpus) is **not shipped** in this release; the rules
> above are the complete self-contained version.

## Image model — FLUX.3 Image Klein (ComfyUI-compatible API)

The reference image backend is **FLUX.3 Image Klein** (the step-distilled
int8 variant), served behind a **ComfyUI-compatible API**. The cover
workflow fuses the two artists' own cover art (the `art/<slug>.jpg` files
fetched at first-run provisioning — both artists must have art on disk) into
a single 1024×1024 cover.

Files the graph loads (must exist in the server's model directories):

| file | role |
|---|---|
| `flux3-image-klein-int8-convrot.safetensors` | UNET (`UNETLoader`) |
| `qwen3vl_4b_int8_convrot.safetensors` | CLIP (`CLIPLoader`, `type: "flux3"`) |
| `flux2-vae.safetensors` | VAE (`VAELoader`) |

### The node graph

`comfy_graph(a_img, b_img, prompt, seed, steps)` in `server.py` builds
exactly this (node ids and all inputs verbatim; `<…>` are the per-job
values — `a_img`/`b_img` are the upload names from below, `seed`/`steps`
default to 42/16):

```json
{
  "1":  { "class_type": "UNETLoader",
          "inputs": { "unet_name": "flux3-image-klein-int8-convrot.safetensors",
                      "weight_dtype": "default" } },
  "2":  { "class_type": "CLIPLoader",
          "inputs": { "clip_name": "qwen3vl_4b_int8_convrot.safetensors",
                      "type": "flux3" } },
  "3":  { "class_type": "VAELoader",
          "inputs": { "vae_name": "flux2-vae.safetensors" } },
  "4":  { "class_type": "LoadImage", "inputs": { "image": "<stored name of artist A's art>" } },
  "5":  { "class_type": "LoadImage", "inputs": { "image": "<stored name of artist B's art>" } },
  "6":  { "class_type": "CLIPTextEncode",
          "inputs": { "text": "<cover prompt>", "clip": ["2", 0] } },
  "12": { "class_type": "ConditioningZeroOut", "inputs": { "conditioning": ["6", 0] } },
  "7":  { "class_type": "ReferenceMultiLatent",
          "inputs": { "positive": ["6", 0], "negative": ["12", 0], "vae": ["3", 0],
                      "resolution": "resize", "resolution.megapixels": 1.0,
                      "images": { "image0": ["4", 0], "image1": ["5", 0] } } },
  "8":  { "class_type": "EmptyFlux2LatentImage",
          "inputs": { "width": 1024, "height": 1024, "batch_size": 1 } },
  "9":  { "class_type": "KSampler",
          "inputs": { "model": ["1", 0], "positive": ["7", 0], "negative": ["7", 1],
                      "latent_image": ["8", 0], "seed": 42, "steps": 16, "cfg": 1.0,
                      "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0 } },
  "10": { "class_type": "VAEDecode", "inputs": { "samples": ["9", 0], "vae": ["3", 0] } },
  "11": { "class_type": "SaveImage",
          "inputs": { "filename_prefix": "ai-radio-cover", "images": ["10", 0] } }
}
```

### The API dance

1. **Upload** each reference image (the artists' `art/<slug>.jpg` files):

   ```
   POST {IMAGE_API}/upload/image
   Content-Type: multipart/form-data

   form fields:
     image     = the file (Content-Type: image/jpeg)
     type      = "input"
     overwrite = "true"
   → 200 {"name": "<stored name>"}
   ```

   The returned `name` goes into the `LoadImage` nodes (ids 4 and 5).

2. **Queue** the graph:

   ```
   POST {IMAGE_API}/prompt        {"prompt": <graph>}
   → 200 {"prompt_id": "<id>", ...}
   ```

3. **Poll** history every 3 s (deadline 900 s):

   ```
   GET {IMAGE_API}/history/<prompt_id>
   ```

   Success is `history[id].status.status_completed is null` and
   `history[id].status.status_str == "success"`;
   `status_str == "error"` is a hard failure; no success within 900 s is a
   timeout failure.

4. **Fetch** the PNG — the first `images` list in `outputs` of the
   successful run:

   ```
   GET {IMAGE_API}/view?filename=<outputs[].images[0].filename>&type=output
   → 200 <PNG bytes>
   ```

### Wire-format gotchas

- **Dynamic-combo inputs go flat**: `ReferenceMultiLatent`'s
  `"resolution": "resize"` and `"resolution.megapixels": 1.0` are two
  separate flat inputs in the JSON — not one nested object. Verify against
  your server's `nodes/_io.py` if your ComfyUI build differs.
- **Autogrow images** are a dict of lists: `"images": {"image0": [node, 0],
  "image1": [node, 0]}` — not a list.
- The negative conditioning is the zero-out of the same text-encode node
  (id 12), matching the shipped FLUX.3 Klein templates.

### Prompt convention and settings

- `<ref_image_0>` / `<ref_image_1>` in the prompt text refer to the first /
  second input image (FLUX.3 Klein multi-reference convention).
- The cover prompt is written by the LLM (multimodal — it is shown both
  reference artworks; see below) and, when the LLM is unavailable or fails,
  the built-in default is used:

  > "Create a single square album cover artwork that fuses `<ref_image_0>`
  > and `<ref_image_1>` into one coherent scene, oil painting texture, no
  > text, no lettering, no watermark"

- Desk defaults: **steps 16, CFG 1.0, euler/simple, denoise 1.0**, 1024×1024.
- Measured in the reference deployment: **~48 s for a 1024² render on a
  Radeon PRO-class card**. The mashup cover is generated *while the music
  renders* on the music backend (a parallel slot on the image box), so it
  usually finishes long before the track does.

## LLM — OpenAI-compatible chat

The desk calls `POST {LLM_API}/v1/chat/completions` with:

```json
{
  "model": "<LLM_MODEL>",
  "max_tokens": 40,
  "temperature": 0.9,
  "chat_template_kwargs": { "enable_thinking": false },
  "messages": [ { "role": "system", "content": "..." },
                { "role": "user", "content": "..." } ]
}
```

- The model name comes from `LLM_MODEL` (default `qwen4-35b-a3b`; the
  reference deployment used `qwen4-35b-a3b`, a Qwen-family model).
- **`"chat_template_kwargs": {"enable_thinking": false}` is sent on every
  call.** The backend the desk was built against returns **empty content**
  unless thinking is switched off, so the field is mandatory there. Other
  OpenAI-compatible servers may not accept unknown top-level fields and will
  400 — a request builder can drop the field in that case (the desk does
  not: it sends it always).
- The expected response is `choices[0].message.content` as **plain text**.
  Where the model likes to wrap output in markdown fences, the desk strips
  `^```[a-z]* … ```$` and, for captions/writeups, a leading `Caption:`-style
  label and wrapping quotes.

Capabilities needed:

- plain text chat (lyrics, captions, titles, writeups);
- **multimodal**: `image_url` parts carrying
  `data:image/jpeg;base64,…` URIs (the cover-prompt writer shows it both
  reference artworks);
- `max_tokens` anywhere in 200–3000, `temperature` 0.7–0.9 (the desk sends
  the values per call below).

### What each call asks for

| call | system prompt (in `server.py` / `add_artist.py` / `write_about.py`) | user message | `max_tokens` / `temperature` / timeout | fallback when the LLM is absent |
|---|---|---|---|---|
| lyrics (`lyrics_llm`) | `LYRICS_SYSTEM` | JSON: duration, target sung-line count, the A/B style brief, shared ground, lead/support, and the arranged caption (first 1200 chars, when given) | `min(3000, 400 + 3·dur)` / 0.9 / 120 s | mechanical `lyrics_draft` (short plain lines, one repeated hook, section tags) — `source: "draft"` |
| track title (`generate_title`) | `TITLE_SYSTEM` — "Reply with ONE track title only: 2-6 words, Title Case, no quotation marks, … no artist names, no genre words" | JSON: caption (first 1500 chars) + lyrics (first 4000 chars, or "(instrumental — no lyrics)") | 40 / 0.9 / 60 s | first sung line (first 5 words, capitalised) → first 5 words of the caption, Title-cased → "A × B" → "Untitled" |
| cover prompt (`cover_prompt_llm`) | `COVER_SYSTEM` — an art director writing one 60–110 word prompt that fuses the two shown reference artworks, starting with "Create", no text/watermark/artist names | multimodal content list: `FIRST reference <ref_image_0> — musical style: {style, family, color, mix}` + `image_url` (A's art as a `data:image/jpeg;base64,…` URI) + `SECOND reference <ref_image_1> …` + B's art + "Write the prompt now." | 400 / 0.9 / 180 s | the built-in `COVER_PROMPT` default (quoted in the image section above) |
| new-artist caption (`caption_llm`, `add_artist.py`) | `CAPTION_SYSTEM` — one 200–450 char caption paragraph, genre colon description, no names (the caption rules of the audio section) | JSON: `artist_name_for_context_only`, `musicbrainz_genres`, `musicbrainz_tags`, `style_hint` | 220 / 0.8 / 120 s, up to 3 attempts (accepts 200–450 chars; truncates at 450) | **none** — the caption is essential; the add fails with `LLM backend not configured (set LLM_API)` |
| artist writeup (`write_about.py`, used by provisioning's `about` step) | `ABOUT_SYSTEM` — 2–3 sentences, 200–450 chars, may name the artist, never invents biography not in `evidence_fact` (plus a member instruction for comma-credit names that do not read like an act) | JSON: artist, style, caption, trait axes, `titles[:8]`, `evidence_fact` | 260 / 0.7 / 120 s | mechanical "derived" writeup (style + caption, no invention), stored with `about_source: "derived"` instead of `"llm"` |

All five answer from `choices[0].message.content`; empty content is an error
(the lyrics and cover-prompt paths raise, the writeup path falls back).

## Minimal stand-ins (testing without GPUs)

To exercise the desk end-to-end without model boxes, point each env var at a
tiny stub that satisfies exactly the fields the desk reads:

- **Music stub** — one route: `POST /v1/tasks/run` → HTTP 200
  `{"audio": "<base64 of any short WAV>"}`. That is the whole contract.
  (The desk also TCP-connects to the stub's host:port before rendering, so
  the stub must accept connections.)
- **Image stub** — four routes:
  - `POST /upload/image` → `{"name": "<echo the uploaded filename>"}`
  - `POST /prompt` → `{"prompt_id": "stub-1"}`
  - `GET /history/stub-1` →
    `{"stub-1": {"status": {"status_str": "success"}, "outputs": {"11": {"images": [{"filename": "stub.png", "subfolder": "", "type": "output"}]}}}}`
  - `GET /view?filename=stub.png&type=output` → any PNG bytes
- **LLM stub** — one route: `POST /v1/chat/completions` →
  `{"choices": [{"message": {"role": "assistant", "content": "<canned text>"}}]}`
  with non-empty content. For `add_artist` the canned caption must be
  200–450 characters or the call is retried; the other paths accept any
  non-empty text (fenced output is fine — the desk strips fences).

With all three stubs set the desk renders, "renders" a cover, writes lyrics
and titles, and provisions writeups — fully offline except for the stubs.

## Environment variables

| env var | default | meaning |
|---|---|---|
| `MUSIC_API` | *(empty)* | text-to-music backend base URL; empty → music jobs fail with `music backend not configured (set MUSIC_API)` |
| `IMAGE_API` | *(empty)* | image backend base URL; empty → cover jobs fail with `image backend not configured (set IMAGE_API)` |
| `LLM_API` | *(empty)* | OpenAI-compatible chat backend base URL; empty → the per-feature fallbacks above, and add-artist refuses with `LLM backend not configured (set LLM_API)` |
| `LLM_MODEL` | `qwen4-35b-a3b` | model name sent in every chat request |

The full desk env surface (port, host, password, data/archive/catalog
directories) is in the README; `DEPLOY.md` (private, not shipped) carries
the reference deployment's values.
