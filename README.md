# ai-radio

We asked a local music model to leave room between rap lines for a banjo and an accordion
to answer. To hear how that went, play **I Am The Engine** (track 4) on
[17 of 12 Radio](https://17of12.tech/radio/).

**ai-radio** is the web app we built to make songs like that on our own hardware. Pick two artists
and choose who leads. The app uses their catalog entries to draft a description of how they might
sound together. You can edit every word before sending it to the music model along with your
lyrics. The app doesn't sample the artists' recordings.

[![The Radio tab: the visualizer, playlist with durations and queue summary, and transport controls](docs/radio.png)](https://17of12.tech/radio/)

Our station runs a slightly modified version of the player.
[See the editor and player that ship with ai-radio.](https://17-of-12.github.io/ai-radio/)

## Try the same pairing

**Python 3.9+** and its standard library are enough to try the editor and player. To turn a
prompt into audio, you'll [connect a music model](#make-a-track).

```sh
git clone https://github.com/17-of-12/ai-radio.git
cd ai-radio
python3 webapp/server.py
```

Open <http://127.0.0.1:8310>. You can skip the **Roster** setup for now.

1. Go to **Fusion** and choose **Free**.
2. Put **The Stupendium** in A and **The Cog is Dead** in B. Click **Load pair**.
3. Read the **Caption**. That's the prompt for the music model. With the **A** card as lead
   (`LEADS`), it puts the rapper up front over a snare, synth and bass.
4. Click the **B** card (or the swap button between the cards). Now the banjo and accordion
   carry the melody. Pick the version you like and edit the caption in plain English.

The [catalog](fusion/artists.jsonl) has 22 entries, mostly nerdcore and steampunk. Under
**Pairings**, **Compatible** suggests artists with similar sounds and **Contrast** pairs The
Stupendium with Steam Powered Giraffe. You can hear that pairing on track 3, **Ghosts Inside
the Machine**.

Your playlist starts empty. To try the player right away, open it in
[local mode](http://127.0.0.1:8310/radio/?local) and choose a few MP3s from your device.

<details>
<summary>See the Fusion screen with a larger catalog</summary>

![The Fusion tab: two artist cards with Johnny Hollow leading Unwoman, the caption and lyrics editors, and the render bar with duration presets and Advanced options](docs/fusion.png)

</details>

## Make a track

We use **ACE Music V1 Flash** for audio. It works without a chat or image model. You'll need
to supply the weights and run a compatible HTTP server on this machine or another one on your
network. Install `ffmpeg` for MP3 export.

Check the [music API contract](BACKENDS.md#the-contract) before you set up the server.
The app calls `POST /v1/tasks/run` and expects a base64-encoded WAV in the JSON response.

Server configs, model download scripts, service files and a verify script for the audio, image and chat services are in [backends/](backends/README.md). To try the whole flow without a GPU, run the stub servers (`python3 backends/stubs/serve.py`) and start the app with the three URLs it prints.

Once the service is running, stop the app with Ctrl+C. Restart it with `MUSIC_API` set to
your server's base URL. Replace `http://music-box:8000` with yours.

```sh
MUSIC_API=http://music-box:8000 python3 webapp/server.py
```

Back in **Fusion**, load your pair and give the rapper a few lines of your own. Leave the lyrics
blank for an instrumental. Select **15s** and click **Render** — progress and the finished
player appear in place on the Fusion tab, and the job also shows up in **Queue**. A full 3:20
track takes 5–9 minutes on our setup.

ACE Music sings what's on the page. If you want the chorus three times, write it out three times.

### Optional models

**Lyrics and titles.** Set `LLM_API` to the base URL of an OpenAI-compatible chat server and
`LLM_MODEL` to the model name. This also enables **+ add band** in **Roster**. Without a chat
model, **write lyrics** uses a simple template.

**Cover art.** Set `IMAGE_API` to a ComfyUI server running the FLUX.3 Image Klein workflow.
Click **start** in **Roster** to fetch artist links and artwork from MusicBrainz, the Cover Art
Archive and iTunes. Once both artists have artwork, the image model can combine the two covers
while the song renders.

[BACKENDS.md](BACKENDS.md) lists the model files, request formats and ComfyUI workflow, along
with ways to test without a GPU. If you're using a coding assistant, point it at [AGENTS.md](AGENTS.md).

## Share your station

In **Library**, click **add to player** on a finished track, then open **Radio**. Listeners can
read the lyrics, follow links to the artists who inspired the track, and download the MP3 with
its tags and any cover art.

To put the station on a website, copy the contents of [`webapp/radio/`](webapp/radio/) to
your static host once the export finishes. That's the whole player, including the Three.js
visualizer, playlist and music. The Python app and model servers can stay on your network.
The captions and lyrics go into both `radio-info.json` and the MP3 tags, so check them before
publishing.

<details>
<summary>Server settings and file locations</summary>

Set these environment variables before starting `webapp/server.py`. All three service URLs
default to empty. The default `LLM_MODEL` is `qwen4-35b-a3b`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `RADIO_HOST` | `127.0.0.1` | Listen on this machine only by default. |
| `PORT` | `8310` | Web app port. |
| `RADIO_PASSWORD_FILE` | Unset | Read the app password from a file. |
| `RADIO_PASSWORD` | Unset | Set the password directly. Takes precedence over the file. |
| `RADIO_PUBLIC` | `1` | Serve `/radio/` without a login, even when the app has a password. Set to `0` to apply the same login to the player. |
| `DATA_DIR` | `webapp/data` | Jobs, audio, covers and playlist order. |
| `CATALOG_DIR` | Repository root | Parent directory of `fusion/` and `art/`. |
| `ARCHIVE_DIR` | `~/.local/share/ai-radio/library` | Backup copies of tracks, kept even after you delete a job. |
| `RADIO_DIR` | `webapp/radio` | Player files and exported tracks. |

</details>

## License

ai-radio is source-available under [MIT + No Capture 1.1](LICENSE). See [NOTICE.md](NOTICE.md)
for third-party licenses and artwork sources.
