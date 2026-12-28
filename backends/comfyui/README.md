# ComfyUI + FLUX.3 Image Klein — the reference image service

The reference image backend is **FLUX.3 Image Klein** (the step-distilled
int8 variant), served by a stock [ComfyUI](https://github.com/comfyanonymous/ComfyUI)
API. The reference ran ComfyUI **v0.49.3**. **No custom nodes are needed —
every node in the desk's graph is core ComfyUI.**

## Install ComfyUI

```sh
git clone https://github.com/comfyanonymous/ComfyUI
cd ComfyUI
git checkout v0.49.3
python3 -m venv venv
. venv/bin/activate
pip install -r requirements.txt
```

Then install a PyTorch build for your GPU — e.g. an NVIDIA cu126 wheel from
[download.pytorch.org/whl](https://download.pytorch.org/whl/) (pick the
matching ROCm/CUDA/CPU wheel for your hardware).

## Model files

The desk's graph asks for exactly these file names; place them under the
ComfyUI models dir (the repo's `models/`, or wherever `COMFYUI_MODELS_DIR`
points):

| file | folder | source | size |
|---|---|---|---|
| `flux3-image-klein-int8-convrot.safetensors` | `diffusion_models/` | [mosche-brain/FLUX.3-image-klein-int8-convrot](https://huggingface.co/mosche-brain/FLUX.3-image-klein-int8-convrot) | ~5.8 GB |
| `qwen3vl_4b_int8_convrot.safetensors` | `text_encoders/` | [Stick9190/qwen3vl_4b_int8_convrot](https://huggingface.co/Stick9190/qwen3vl_4b_int8_convrot) | ~4.9 GB |
| `flux2-vae.safetensors` | `vae/` | [Comfy-Org/Flux-2-Dev](https://huggingface.co/Comfy-Org/Flux-2-Dev) (`split_files/vae/flux2-vae.safetensors`) | ~336 MB |

[`fetch-models.sh`](fetch-models.sh) downloads all three, resumable, into
`${COMFYUI_MODELS_DIR:-./models}/{diffusion_models,text_encoders,vae}`.

## Run it

```sh
COMFYUI_MODELS_DIR=/path/to/models python main.py --listen 127.0.0.1 --port 8200
```

or install [`comfyui-klein.service`](comfyui-klein.service) (adjust the
placeholder paths to your install) and `systemctl enable --now comfyui-klein`.
The desk reaches it as `IMAGE_API=http://127.0.0.1:8200`.

## Verify

```sh
curl -s "$IMAGE_API/system_stats"
python3 backends/check.py --render    # uploads two images, runs the real graph, fetches the PNG
```

## The desk's view

The contract — the node graph, the upload/prompt/history/view dance and the
wire-format gotchas — is [BACKENDS.md — Cover art](../../BACKENDS.md#cover-art).
Desk defaults: 1024×1024, **steps 16, CFG 1.0, euler/simple, denoise 1.0**.
Measured in the reference deployment: **~48 s for a 1024² render on a
Radeon PRO-class card**, one render at a time. The desk env var is
`IMAGE_API`.