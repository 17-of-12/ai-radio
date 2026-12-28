# ai-radio

[![License: MITNC-1.1](https://img.shields.io/badge/License-MITNC--1.1-red.svg)](LICENSE)

**Imagine if two of your favorite bands wrote a song together. This is that song — and the cover.**

ai-radio is a small, self-hosted music toy. Pick two bands and it writes a brand-new song in their
combined style: it drafts the arrangement, writes the lyrics, gets a music model to perform it, and
has an image model blend both bands' album art into a new cover. The result shows up in a queue and
then in a radio player, where you can listen to it, read the lyrics, find out who it was made from,
and take the MP3 home.

No accounts, no cloud, no service behind a login. It is one Python process and a web page, running
on a machine you own — with a GPU somewhere in the picture when you want the fun part.

![The Radio tab](docs/radio.png)

## A song from two bands

1. **Pick two artists** on the Fusion tab — from the catalog, or from the pairings the app suggests
   (compatible pairs, contrasting pairs, or just any two you like).
2. The desk turns their two styles into a **caption**: one paragraph describing the sound of the
   meeting, and which side leads.
3. **Lyrics** come from a local chat model, section-tagged so voices take turns — something like
   `[Verse 1 - Lead Male Rap, Snare and Synth]` … `[Chorus - Female Lead with Shouts, Synth]`.
   Leave the lyrics empty and the track comes out instrumental.
4. The caption goes to a **text-to-music model** (ACE Music V1 Flash) and the song comes back.
5. Meanwhile an **image model** (FLUX.3 Image Klein, in ComfyUI) blends the two artists' cover art
   into the cover.
6. The finished track lands in the **Queue**. Add it to the player from the Library, and it shows up
   in the **Radio** with its lyrics, its caption, and the bands it was made from.

![The Fusion tab](docs/fusion.png)

## The bands in the box

The catalog ships with 22 artists, a nerdcore-and-steampunk crowd: The Stupendium, Abney Park,
Steam Powered Giraffe, Professor Elemental, The Cog is Dead, Dr. Steel, Schaffer The Darklord,
Death*Star, Dr. Awkward, Dual Core, Frenchy and the Punk, The Clockwork Dolls, Vernian Process,
Flobots, and more.

Every artist carries a short style description, a trait list (instruments, voice, mood, mix), a few
reference tracks, their own cover art, and links for finding the real band — homepage, Wikipedia,
Bandcamp, YouTube and so on. Those links travel with the music: on the artist page, in the radio's
track info, and inside the MP3's own tags.

Adding a band is a button in the Roster. It looks the band up on MusicBrainz, pulls their art,
and asks the local model to write one of those style descriptions.

## The radio player

The Radio tab is a three.js player: a reactor visualizer, the playlist, the transport. Each row has
an ⓘ that opens everything about the track — the bands, their links and a few lines about each, the
caption, the seed, the lyrics — and a ⬇ that downloads the MP3. At the bottom of the playlist there
is an "add from library" slot, so the player can browse your finished tracks right there.

Behind all of it is just a folder of plain files: the player is a static page and the MP3s that the
Library exported into it.

## Hearing it before you install it

The [17 of 12 radio page](https://17of12.tech/radio/) runs this same player with seven tracks the
desk made.

## Running it

Requirements: Python 3.9+ (standard library only — no pip installs) and ffmpeg for MP3 encoding.

```sh
python3 webapp/server.py
# open http://127.0.0.1:8310
```

That is the whole app. With no model services configured, the catalog, the roster, the radio player
and downloads all work; only the generative parts — music, covers, lyrics — need models.

On first run the Roster offers a setup step that fetches cover art and the band links from the open
web. No GPU needed for that — just an internet connection.

### Hooking up the models

Three optional HTTP services do the generative part:

| what | env var | the model |
| --- | --- | --- |
| the song | `MUSIC_API` | ACE Music V1 Flash |
| the cover art | `IMAGE_API` | FLUX.3 Image Klein, behind a ComfyUI-compatible API |
| the lyrics, titles and captions | `LLM_API` + `LLM_MODEL` | any OpenAI-compatible chat model (vision is a bonus) |

Point the env vars at those services and the desk picks them up. `MUSIC_API`, `IMAGE_API` and
`LLM_API` are empty by default, and the app tells you so rather than guessing. The exact contracts,
the ComfyUI graph, the model files and stub recipes for testing without a GPU are in
[BACKENDS.md](BACKENDS.md).

If you would rather an AI assistant do the wiring, hand it [AGENTS.md](AGENTS.md) — it explains
what to ask you before installing anything, and how to verify each service afterwards.

A rough sense of the scale: a 3:20 song renders in about 5 to 9 minutes on one GPU, and a cover
takes about a minute.

### Settings that matter

| env var | default | what it does |
| --- | --- | --- |
| `PORT` | `8310` | where the app listens |
| `RADIO_HOST` | `127.0.0.1` | bind address — loopback by default |
| `RADIO_PASSWORD_FILE` | — | path to a secret file holding the password (or `RADIO_PASSWORD` in the environment) |
| `DATA_DIR` | `webapp/data` | jobs, rendered audio, covers, the player playlist |
| `CATALOG_DIR` | the repo | the artist catalog and art |

See [BACKENDS.md](BACKENDS.md) for the rest.

## License

[MITNC-1.1](LICENSE) — the MIT license plus a No-Capture clause. Third-party components are listed
in [NOTICE.md](NOTICE.md). The bands' album art is not redistributed: it is fetched from MusicBrainz
and iTunes on your machine on first run. The listening profile the catalog was drawn from is not
part of this repository.
