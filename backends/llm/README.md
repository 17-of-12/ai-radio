# LLM — the reference chat service

Any **OpenAI-compatible chat-completions server** works: the desk calls
`POST {LLM_API}/v1/chat/completions` (contract in
[BACKENDS.md — Chat](../../BACKENDS.md#chat)). Two
requirements:

- it must accept `chat_template_kwargs: {"enable_thinking": false}` in the
  request body — the desk sends it on **every** call;
- it should support **image input** (`image_url` parts carrying
  `data:image/jpeg;base64,…` URIs) — the cover-prompt call shows the model
  both reference artworks. Without vision the desk falls back to its
  built-in cover prompt, everything else still works.

The model the desk was tuned against is
**[Qwen/Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B)**
(Apache-2.0, image-text-to-text). Serve it in whatever OpenAI-compatible
runtime you prefer — vLLM, llama.cpp, or the reference engine below.

## The reference: Radiance

The reference deployment served a quantised Qwen4-35B-A3B through
[Radiance](https://codeberg.org/StillDeadcode/radiance):

- Docker image `stilldeadcode/radiance:2.12.1`;
- a quantised Qwen4-35B-A3B `.rad` container from Hugging Face (e.g.
  [rkcth/Qwen4-35B-A3B-Radiance-IQ4R-v4](https://huggingface.co/rkcth/Qwen4-35B-A3B-Radiance-IQ4R-v4));
- served on **port 8081** with model id **`qwen4-35b-a3b`**.

The files here are the reference's, sanitized (placeholders for hardware and
paths):

- [`radiance-qwen4.yaml`](radiance-qwen4.yaml) — the Radiance server config.
  Put it where your mount exposes it as `/models/radiance.yaml`; adjust the
  model path and the hardware-specific values (marked in comments).
- [`radiance-qwen4.service`](radiance-qwen4.service) — the reference docker
  run as a systemd unit: AMD GPU device flags (`/dev/kfd`, `/dev/dri`) and
  `--group-add` for the render/video groups. Substitute your GPU device env
  and model path. **On NVIDIA, use a CUDA-capable OpenAI server of your
  choice instead** (vLLM etc. with the same model).

Then point the desk at it:

```sh
export LLM_API=http://<host>:8081
export LLM_MODEL=qwen4-35b-a3b
```

## Verify

```sh
python3 backends/check.py            # one real chat completion through the contract
```
## Exposing the chat backend

Radiance does not implement authentication. The reference config binds
`127.0.0.1`; if you need to reach it from another machine (like `LLM_API` on a
separate desk host), put it behind an authenticating reverse proxy or restrict
the port with a host firewall rule. Never expose the raw port to an untrusted
network.
