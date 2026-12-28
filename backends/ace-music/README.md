# ACE Music V1 Flash — the reference audio service

The reference serves the open **ACE Music V1 Flash** GGUF weights through
[audio.cpp](https://github.com/0xShug0/audio.cpp) — an Apache-2.0, pure-C++
ggml runtime — via its `audiocpp_server` HTTP server. ACE Music V1 Flash
support arrived in audio.cpp **v0.9.9** (2026-12-21).

## Install audio.cpp

Grab a prebuilt Ubuntu x64 package from the
[Releases page](https://github.com/0xShug0/audio.cpp/releases) (CPU, Vulkan,
CUDA and HIP-test builds), or build from source:

```sh
git clone https://github.com/0xShug0/audio.cpp
cd audio.cpp
scripts/build_linux.sh --deployment-build --backend vulkan \
    --target audiocpp_cli --target audiocpp_server
# also --backend cuda|hip|cpu ; binaries land under build/linux-vulkan-release/bin/
```

## Get the weights

From [huggingface.co/audio-cpp/ACE-Music-V1-Flash-GGUF](https://huggingface.co/audio-cpp/ACE-Music-V1-Flash-GGUF):

- `ace-music-v1-flash-q8_0.gguf` — **~6.8 GB, the recommended quant** (what
  `fetch-model.sh` downloads; `--q4` fetches the smaller `q4_0` variant, and
  an `f16` variant also exists)

```sh
sh backends/ace-music/fetch-model.sh            # -> ~/models/ace-music/ (override: fetch-model.sh /path/to/models)
```

## Run it

Edit [`server.json`](server.json) — model path, host/port, `backend`
(`vulkan` | `cuda` | `cpu`), `device`, `threads` — then:

```sh
audiocpp_server --config server.json
```

or, on a Linux box with systemd, install [`audiocpp-acemusic.service`](audiocpp-acemusic.service)
(copy `audiocpp_server` and `server.json` to `/opt/audio.cpp/`, then
`systemctl enable --now audiocpp-acemusic`). The desk reaches it as
`MUSIC_API=http://127.0.0.1:8201` (or wherever you pointed it).

## Verify

```sh
curl -s "$MUSIC_API/health"
curl -s "$MUSIC_API/v1/models"
python3 backends/check.py --render    # one real 10 s clip through the contract
python3 backends/smoke.py             # a 15 s render through the desk itself
```

## The desk's view

The contract is [BACKENDS.md — Audio model, ACE Music V1 Flash](../../BACKENDS.md#the-contract):
the desk calls `POST /v1/tasks/run` synchronously and expects HTTP 200 with
the rendered WAV **base64-encoded in the JSON `"audio"` field**. The model's
request options include `lyrics` (empty/absent = instrumental),
`duration_sec` (0.08–600), `num_inference_steps` (default 15) and `seed`.

Timing and safety, as measured in the reference deployment: a 3:20 song
takes roughly **5–9 minutes wall on one GPU**, and only **one render runs at
a time** (the desk serialises the music queue itself).