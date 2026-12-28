# Third-party notices

The ai-radio project code is source-available under **MIT + No Capture 1.1
(MITNC-1.1)** — see [LICENSE](LICENSE). The bundled third-party components
below keep their own licenses, unchanged.

## Vendored player bundle (`webapp/radio/assets/`)

`webapp/radio/assets/radio.js` is a vendored, minified three.js player bundle;
the full license texts it ships with are in
`webapp/radio/assets/NOTICE.txt`. Key components:

- **three.js** — MIT License. Copyright (c) 2010-2026 three.js authors.
- **Geist variable font** (`assets/geist.woff2`, from
  `@fontsource-variable/geist`) — SIL Open Font License 1.1. Copyright 2024
  The Geist Project Authors (https://github.com/vercel/geist-font).
- **music-metadata** — MIT License. Copyright (c) 2026 Borewit.
- **strtok3** — MIT License. Copyright (c) 2026 Borewit.
- **@borewit/text-codec** — MIT License. Copyright (c) 2025 Borewit.
- **@tokenizer/token** — MIT License. Copyright (c) 2020-2026 Borewit.
- **token-types** — MIT License. Copyright (c) 2026 Borewit.
- **win-guid** — MIT License. Copyright (c) 2026 Borewit.
- **ieee754** — BSD 3-Clause. Copyright 2008 Fair Oaks Labs, Inc.
- **media-typer** — MIT License. Copyright (c) 2014-2017 Douglas Christopher
  Wilson.

## Models

No model weights are shipped with this repository. ACE-Music (V1 Flash) and
FLUX.3 are named in the documentation and in the image graph for
interoperability only: the desk talks to your own backend instances through
the `MUSIC_API`, `IMAGE_API` and `LLM_API` environment variables.

## Album art

Scraped album art is not redistributed. The `art/` directory is empty in the
repository and is populated at first run by the provisioning step, which
fetches covers from the MusicBrainz Cover Art Archive (artist's MusicBrainz
id first) with the iTunes Search API as fallback; `art/` is gitignored.
