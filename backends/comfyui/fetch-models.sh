#!/bin/sh
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Download the three FLUX.3 Image Klein model files for ai-radio's ComfyUI
# graph (resumable).
#
# Usage: sh fetch-models.sh [DEST]
#   DEST   models root (default: ${COMFYUI_MODELS_DIR:-./models}); the files
#          land in DEST/{diffusion_models,text_encoders,vae}/
set -eu

DEST=${1:-${COMFYUI_MODELS_DIR:-./models}}
HF=https://huggingface.co

mkdir -p "$DEST/diffusion_models" "$DEST/text_encoders" "$DEST/vae"

echo "-> $DEST/diffusion_models/flux3-image-klein-int8-convrot.safetensors"
curl -fL --retry 3 -C - \
    -o "$DEST/diffusion_models/flux3-image-klein-int8-convrot.safetensors" \
    "$HF/mosche-brain/FLUX.3-image-klein-int8-convrot/resolve/main/flux3-image-klein-int8-convrot.safetensors"

echo "-> $DEST/text_encoders/qwen3vl_4b_int8_convrot.safetensors"
curl -fL --retry 3 -C - \
    -o "$DEST/text_encoders/qwen3vl_4b_int8_convrot.safetensors" \
    "$HF/Stick9190/qwen3vl_4b_int8_convrot/resolve/main/qwen3vl_4b_int8_convrot.safetensors"

echo "-> $DEST/vae/flux2-vae.safetensors"
curl -fL --retry 3 -C - \
    -o "$DEST/vae/flux2-vae.safetensors" \
    "$HF/Comfy-Org/Flux-2-Dev/resolve/main/split_files/vae/flux2-vae.safetensors"

echo
echo "downloaded:"
ls -lh "$DEST/diffusion_models/flux3-image-klein-int8-convrot.safetensors" \
       "$DEST/text_encoders/qwen3vl_4b_int8_convrot.safetensors" \
       "$DEST/vae/flux2-vae.safetensors"
echo
echo "next: run ComfyUI with COMFYUI_MODELS_DIR=$DEST —"
echo "  COMFYUI_MODELS_DIR=$DEST python main.py --listen 127.0.0.1 --port 8200"