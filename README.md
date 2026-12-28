# The published site

`site/` is the source of https://17-of-12.github.io/ai-radio/. GitHub Pages serves the `gh-pages`
branch, which is a mirror of this directory — publishing replaces that branch's tree with this one,
so a file deleted here disappears from the site and a file edited on that branch is reverted.

Two reasons it is a branch and not a workflow:

1. The account requires every action to be pinned to a full commit sha, and
   `actions/upload-pages-artifact` calls `actions/upload-artifact` by tag internally, so the official
   Pages workflow cannot run. A branch deploy runs no actions at all.
2. A branch is one fewer moving part for a page that changes a few times a month.

## Files

| file | why it is here |
| --- | --- |
| `index.html` | the landing page |
| `radio.png`, `fusion.png` | the two screenshots (copies of `docs/radio.png`, `docs/fusion.png`) |
| `robots.txt`, `sitemap.xml` | what a crawler reads first |

## Publishing

```sh
WORK=$(mktemp -d)
git clone --branch gh-pages --depth 1 https://github.com/17-of-12/ai-radio.git "$WORK" 2>/dev/null \
  || { git clone https://github.com/17-of-12/ai-radio.git "$WORK" && git -C "$WORK" checkout --orphan gh-pages; }
find "$WORK" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r site/. "$WORK"/
touch "$WORK/.nojekyll"
git -C "$WORK" add -A
git -C "$WORK" commit -m "Publish site/"
git -C "$WORK" push origin gh-pages
```

The branch runs no build: whatever is committed there at the root is what the site serves. Add
`.nojekyll` to the branch root so nothing gets run through Jekyll.

Once `gh-pages` exists, the Pages source is `gh-pages` at `/` — set once in the repository settings
(Settings → Pages → Deploy from a branch) or through the API.
