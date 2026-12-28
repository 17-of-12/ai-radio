#!/bin/sh
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Download the ACE Music V1 Flash GGUF weights (q8_0 by default) for ai-radio.
#
# Usage: sh fetch-model.sh [--q4] [DEST_DIR]
#   DEST_DIR   where to put the file (default: ${HOME}/models/ace-music)
#   --q4       fetch the smaller ace-music-v1-flash-q4_0.gguf instead of q8_0
#
# Resumable: curl -C - continues an interrupted download.
set -eu

QUANT=q8_0
DEST=""
for arg in "$@"; do
    case "$arg" in
        --q4) QUANT=q4_0 ;;
        -h|--help)
            echo "usage: fetch-model.sh [--q4] [DEST_DIR]"
            exit 0 ;;
        *) DEST="$arg" ;;
    esac
done
[ -n "$DEST" ] || DEST="${HOME}/models/ace-music"

FILE="ace-music-v1-flash-${QUANT}.gguf"
URL="https://huggingface.co/audio-cpp/ACE-Music-V1-Flash-GGUF/resolve/main/${FILE}"

mkdir -p "$DEST"
echo "downloading ${URL}"
echo "-> ${DEST}/${FILE}"
curl -fL --retry 3 -C - -o "${DEST}/${FILE}" "$URL"

ls -lh "${DEST}/${FILE}"
echo
echo "next: point backends/ace-music/server.json (models[0].path) at ${DEST}/${FILE},"
echo "then run: audiocpp_server --config server.json"