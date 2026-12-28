# backends/ — standing up the model services

Everything needed to run ai-radio's three optional generative services:
reference server configs, model download scripts, systemd units, no-GPU
stub servers, and the verify/smoke scripts. The wire contracts themselves
live in [BACKENDS.md](../BACKENDS.md) — this directory is how to make the
services that satisfy them.

**Any service that implements the contracts in BACKENDS.md works, not only
the reference ones below.** The desk dials plain HTTP; point `MUSIC_API` /
`IMAGE_API` / `LLM_API` at whatever answers those contracts.

| env var | service | weights | what it needs |
| --- | --- | --- | --- |
| `MUSIC_API` | ACE Music V1 Flash, served by audio.cpp — [ace-music/](ace-music/) | `ace-music-v1-flash-q8_0.gguf` (~6.8 GB) | an AMD or NVIDIA GPU (Vulkan/CUDA backend), or CPU |
| `IMAGE_API` | ComfyUI running FLUX.3 Image Klein — [comfyui/](comfyui/) | three `.safetensors`, ~11 GB total | a CUDA or ROCm GPU |
| `LLM_API` + `LLM_MODEL` | any OpenAI-compatible chat server (reference: Radiance + Qwen4-35B-A3B) — [llm/](llm/) | a Qwen4-35B-A3B container (GGUF / safetensors / Radiance `.rad`) | a GPU; vision input is a bonus, not a requirement |

## Quick start — the stubs (no GPU)

[stubs/serve.py](stubs/serve.py) runs all three contracts as tiny stub HTTP
servers in one stdlib-only process. It prints the env lines to start the
desk against them:

```sh
python3 backends/stubs/serve.py
# export MUSIC_API=http://127.0.0.1:9101
# export IMAGE_API=http://127.0.0.1:9102
# export LLM_API=http://127.0.0.1:9103
# export LLM_MODEL=stub-model
```

Then, in another shell:

```sh
MUSIC_API=http://127.0.0.1:9101 IMAGE_API=http://127.0.0.1:9102 \
LLM_API=http://127.0.0.1:9103 LLM_MODEL=stub-model python3 webapp/server.py
```

Open the desk, go to **Fusion**, pick a pair, select **15s** and click
**Render** — the whole flow (caption, lyrics, "render", cover) completes in
a second with instant, canned results. The cover step needs artwork for both
artists on disk, so run **Roster → start** once (it fetches the covers from
MusicBrainz and iTunes) before expecting a cover.

## The real stack

- **[ace-music/](ace-music/)** — the reference audio service: ACE Music V1
  Flash GGUF weights behind [audio.cpp](https://github.com/0xShug0/audio.cpp)
  (`audiocpp_server`). `fetch-model.sh` downloads the ~6.8 GB q8_0 weights;
  `server.json` and `audiocpp-acemusic.service` are the config and unit
  templates. A 3:20 song takes ~5–9 minutes on one GPU.
- **[comfyui/](comfyui/)** — the reference image service: stock ComfyUI
  (v0.49.3, no custom nodes) running FLUX.3 Image Klein. `fetch-models.sh`
  downloads the three model files (~11 GB); `comfyui-klein.service` is the
  unit template. A 1024² cover takes ~48 s on a reference-class GPU.
- **[llm/](llm/)** — the reference chat service: any OpenAI-compatible
  server; the reference ran Qwen4-35B-A3B in
  [Radiance](https://codeberg.org/StillDeadcode/radiance).
  `radiance-qwen4.yaml` and `radiance-qwen4.service` are the sanitized
  reference config and unit.

Read each folder's README before downloading anything — they list the exact
model files, sources and sizes.

## Verification

```sh
python3 backends/check.py           # contract-level check of whatever is configured
python3 backends/check.py --render  # + one real short render per service (slow)
python3 backends/smoke.py           # a 15 s end-to-end render through the desk
```

`check.py` prints one line per service (ok / FAIL / not configured) and
exits non-zero on any failure; `smoke.py` queues a job through the desk's
own API and fetches the finished MP3.