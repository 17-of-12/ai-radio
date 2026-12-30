#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Add a new artist (band) to the ai-radio fusion catalog.

Standalone CLI and importable by webapp/server.py (POST /api/artists/add).

What it does for a new artist name:
  1. MusicBrainz: find the artist, read genres/tags.
  2. Album art: MusicBrainz Cover Art Archive (first release-group front-500),
     falling back to the iTunes Search API (artworkUrl100 upscaled to 600px).
  3. Reference tracks: best-effort from the iTunes Search API (entity=song).
  4. Caption/description: qwen4 (LLM_API) writes a 200-450 char ACE-Music
     caption; its style words and trait axes become the artist record's
     style/family/instruments/voice/... fields.
  5. Writes art/<slug>.jpg, appends to fusion/artists.jsonl + tracks.jsonl,
     recomputes fusion/pairings.jsonl with the same algorithm as
     fusion/build.py, and refreshes the csv mirrors (artists.csv, tracks.csv).

CLI:
  python3 add_artist.py "Artist Name" [--hint "dark cabaret, female lead, accordion"]
                        [--catalog DIR] [--llm-api http://...] [--llm-model qwen4-35b-a3b]
"""
import argparse
import collections
import csv
import json
import os
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

import llm_compat

# MusicBrainz answers 503 for branded UAs from this host (see fetch_genres.py);
# a browser UA is accepted. Cover Art Archive / iTunes accept the project UA.
MB_UA = ('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
         '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
UA = {'User-Agent': 'ai-radio-taste-profile/1.0 (personal collection; contact: local)'}
# Wikimedia's robot policy 429s browser-spoofed UAs from this host; a descriptive
# UA with contact info is accepted (https://w.wiki/4wJS).
WIKI_UA = {'User-Agent': 'ai-radio-catalog/1.0 (personal music metadata backfill; '
                         'contact: local admin) python-urllib'}

AXES = {
    'family': 'vaudeville|singer-songwriter|futurepop|cowpunk|experimental|early-music|glitch hop|ceilidh|post-hardcore|speech|electronic|darkwave|gothic|goth|cabaret|industrial|folk|metal|power metal|symphonic|hip hop|hip-hop|electro swing|country|bluegrass|americana|punk|rock|steampunk|filk|shanty|blues|electro|electronica|trip hop|trip-hop|jazz|classical|orchestral|synthpop|ebm|celtic|a cappella|rap|western|swing|chamber|pop|ambient|dance|soul|dark cabaret|electronic|funk|dubstep|medieval|cinematic|roots|alternative|eastern|disco|pirate|electropop|bardic|synth-pop|opera|rockabilly|indie|electro-industrial|post-punk|accordion|flamenco',
    'instruments': 'keyboard|cello|violin|fiddle|viola|saz|oud|darbuka|finger cymbals|banjo|mandolin|accordion|piano|organ|harpsichord|celesta|music box|music-box|flute|whistle|pipes|bagpipes|hurdy-gurdy|harp|trumpet|brass|clarinet|saxophone|trombone|tuba|guitar|strings|synth|synthesizer|keyboards|morin khuur|tovshuur|bodhran|bodhrán|lute|upright bass|drums|toms|snare|percussion|bass|theremin|bouzouki|dulcimer|harmonica|marimba|washboard|drum machine|drum-machine|cymbals',
    'voice': 'storytelling|vibrato|instrumental|male|female|soprano|baritone|tenor|alto|contralto|choir|harmonies|spoken|rap|rapper|mc|duet|whisper|whispered|breathy|raspy|gravelly|operatic|throat singing|throat chant|growls|screamed|shouts|wordless|patter|belt|clean|falsetto|chant|gang vocals|spoken-word',
    'groove': 'waltz|march|marching|shuffle|swing|swung|stomp|stomping|breakbeat|breakbeats|syncopated|syncopation|backbeat|four-on-the-floor|four-on-the-floor beat|galloping|double kick|double-kick|lilting|boom bap|boom-bap|pulsing|rolling|driving|offbeat|half-time|steady|swaying|bouncy|swinging|reel|jig|dance|slow|fast|midtempo|mid-tempo',
    'color': 'dark|eerie|haunting|melancholic|theatrical|playful|cinematic|heroic|nostalgic|intimate|defiant|ominous|hypnotic|menacing|bright|brooding|dramatic|dreamy|sinister|moody|warm|cold|icy|solemn|aggressive|triumphant|mournful|ethereal|cheerful|rowdy|tender|urgent|mysterious|comic|joyful|romantic',
    'mix': 'reverb|dry|wide|close|roomy|polished|lo-fi|grainy|tape|distorted|distortion|crisp|clean|raw|analog|analogue|acoustic|electronic|programmed|cavernous|layered|stacked|compressed|stereo|live|spacious|punchy|gritty|echo|echoes|lush|sparse|doubling|doubled|panned',
}

# generic words that are too weak to pair artists on (same list as fusion/build.py)
PAIR_EXCLUDE = {
    'male', 'female', 'clean', 'wide', 'bass', 'drums', 'guitar', 'percussion', 'close', 'dry',
    'warm', 'bright', 'dark', 'acoustic', 'live', 'steady', 'slow', 'fast', 'driving',
    'programmed', 'reverb', 'dance', 'layered', 'intimate', 'cinematic', 'theatrical', 'stereo',
    'polished',
}

CAPTION_SYSTEM = (
    'You write ACE-Music music-generation captions for recording artists. Reply with ONE caption '
    'paragraph only, 200-450 characters, no line breaks, no quotation marks, and never the artist '
    'name, band names or song titles — describe only how the music sounds. Format: open with the '
    'genre/style words followed by a colon, then the description in order — voice (gender, register, '
    'delivery — or "instrumental"), 3-5 defining instruments named plainly, mood and how it moves, '
    'one production-texture phrase. Example: "Dark cabaret gothic waltz: theatrical female soprano '
    'with a whisper edge, violin and cello drones, mournful accordion, brushed toms and clockwork '
    'percussion; creeping cinematic menace that swells into an operatic chorus, candlelit room '
    'reverb." Use the MusicBrainz genres and tags and the user style hint as evidence. If the '
    'evidence is thin, lean on genre conventions. Weight the evidence: genres are ordered from most '
    'to least prominent — build the opening style label from the first two or three genres (or the '
    'style hint). Never headline a minor or niche tag (e.g. horrorcore, vaporwave) unless it is among '
    'the first three genres or explicitly named in the style hint. Tempo as feel, not numbers. '
    'Output only the caption.')


class AddError(ValueError):
    pass


_LOCK = threading.Lock()


def sleep_between_mb_calls():
    """MusicBrainz allows 1 request/second per IP; keep a small margin."""
    time.sleep(1.1)


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')[:80] or 'artist'


# MusicBrainz/Wikimedia/Cover Art Archive/iTunes endpoints may redirect within
# their own infrastructure; never let a third-party response bounce a fetch
# to an arbitrary host or downgrade HTTPS.
_REDIRECT_SUFFIXES = ('musicbrainz.org', 'coverartarchive.org', 'archive.org',
                      'wikidata.org', 'wikipedia.org', 'apple.com', 'mzstatic.com')


class _SafeRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        pu = urllib.parse.urlparse(newurl)
        host = (pu.hostname or '').lower()
        if pu.scheme != 'https' or not any(host == d or host.endswith('.' + d)
                                          for d in _REDIRECT_SUFFIXES):
            raise urllib.error.URLError(f'redirect refused: {newurl[:120]}')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


_OPENER = urllib.request.build_opener(_SafeRedirectHandler())


def _get(url, headers=None, timeout=25):
    pu = urllib.parse.urlparse(url)
    if pu.scheme not in ('http', 'https') or not pu.hostname:
        raise ValueError(f'unsupported URL: {url[:80]}')
    req = urllib.request.Request(url, headers=headers or UA)
    with _OPENER.open(req, timeout=timeout) as r:
        data = r.read(10 * 1024 * 1024 + 1)
        if len(data) > 10 * 1024 * 1024:
            raise ValueError(f'response too large from {url[:80]}')
        return data


def _json_get(url, headers=None, timeout=25):
    return json.loads(_get(url, headers=headers, timeout=timeout).decode('utf-8', 'replace'))


# --------------------------------------------------------------- MusicBrainz

# MusicBrainz 503s ("web server is currently busy") arrive in bursts — often
# several in a row from this host. Batch backfill can afford long backoff
# (5/10/15/20 s); the interactive add-band wizard cannot wait 50 s for one
# lookup, so it uses a short 1.1 s spacing (MusicBrainz's 1 req/s rule) and
# degrades honestly after ~5 s.
FAST_MB_DELAYS = (1.1, 1.1, 1.1, 1.1)


def _mb_json(url, tries=5, delays=None):
    """MusicBrainz JSON GET with retry/backoff on 429/503 (rate limiting).
    Batch callers retry 5 times with 5/10/15/20 s backoff; interactive callers
    pass delays=FAST_MB_DELAYS so a flapping MusicBrainz costs seconds, not
    minutes."""
    last = None
    for attempt in range(tries):
        try:
            return _json_get(url, headers={**UA, 'User-Agent': MB_UA, 'Accept': 'application/json'})
        except urllib.error.HTTPError as e:
            last = e
            if e.code in (429, 503):
                if attempt >= tries - 1:
                    break
                d = delays[attempt] if delays and attempt < len(delays) else (2.0 if delays else 5 * (attempt + 1))
                time.sleep(d)
                continue
            raise
        except Exception as e:
            last = e
            if attempt >= tries - 1:
                break
            d = delays[attempt] if delays and attempt < len(delays) else (2.0 if delays else 2 * (attempt + 1))
            time.sleep(d)
    raise last


def _mb_search_cands(name, fast=False):
    """MusicBrainz artist search; returns the candidate list (may raise —
    _mb_json retries 429/503 then re-raises on persistent failure)."""
    q = urllib.parse.urlencode({'query': f'artist:"{name}"', 'fmt': 'json', 'limit': 5})
    d = _mb_json('https://musicbrainz.org/ws/2/artist/?' + q,
                 delays=FAST_MB_DELAYS if fast else None)
    return d.get('artists') or []


def _pick_mb_candidate(name, cands):
    if not cands:
        return None
    low = name.lower()
    exact = [a for a in cands if (a.get('name') or '').lower() == low]
    best = exact[0] if exact else cands[0]
    # reject low-confidence matches with a different name
    if not exact and int(best.get('score', 0)) < 85:
        return None
    return best


def mb_search_artist_ex(name, fast=False):
    """Return (candidate, error). error is set when MusicBrainz itself was
    unreachable/busy, so callers can tell 'not found' from 'lookup failed'."""
    try:
        cands = _mb_search_cands(name, fast=fast)
    except Exception as e:
        return None, e
    return _pick_mb_candidate(name, cands), None


def mb_search_artist(name, fast=False):
    cand, _ = mb_search_artist_ex(name, fast=fast)
    return cand


_LINK_HOST_RULES = {
    'wikidata': ('wikidata.org',),
    'wikipedia': ('wikipedia.org',),
    'bandcamp': ('bandcamp.com',),
    'youtube': ('youtube.com', 'youtu.be'),
    'soundcloud': ('soundcloud.com',),
}


def _clean_link(key, url):
    """Keep only http(s) links and, for known services, only that service's
    own domains — MusicBrainz url-rels are editable by the public."""
    if not isinstance(url, str):
        return ''
    u = url.strip()
    if not u:
        return ''
    try:
        pu = urllib.parse.urlparse(u)
        host = (pu.hostname or '').lower()
    except ValueError:
        return ''
    if pu.scheme not in ('http', 'https') or not host:
        return ''
    rules = _LINK_HOST_RULES.get(key)
    if rules and not any(host == d or host.endswith('.' + d) for d in rules):
        return ''
    return u


def mb_url_rels(mbid, fast=False):
    """Map an artist's url-rels onto the link fields we keep.
    Returns {'homepage','wikidata','bandcamp','youtube','soundcloud'} ('' when
    absent). Raises on persistent MusicBrainz failure (caller sets status)."""
    out = {k: '' for k in ('homepage', 'wikidata', 'bandcamp', 'youtube', 'soundcloud')}
    d = _mb_json(f'https://musicbrainz.org/ws/2/artist/{mbid}?inc=url-rels&fmt=json',
                 delays=FAST_MB_DELAYS if fast else None)
    for rel in d.get('relations', []):
        u = rel.get('url')
        url = u.get('resource') if isinstance(u, dict) else (u or '')  # new/old ws2 shape
        if not url:
            continue
        url = _clean_link('homepage', url)  # scheme/host check; per-key check below
        rtype = (rel.get('type') or '').lower()          # 'official homepage', 'wikidata', 'youtube', ...
        attrs = rel.get('attributes') or []
        if rtype == 'official homepage' or (rtype == 'website' and 'official' in attrs):
            if not out['homepage']:
                out['homepage'] = url
        elif rtype == 'wikidata':
            clean = _clean_link('wikidata', url)
            if clean and not out['wikidata']:
                out['wikidata'] = clean
        elif rtype in ('bandcamp', 'youtube', 'soundcloud') or \
                (rtype in ('social network',) and any(s in attrs for s in ('bandcamp', 'youtube', 'soundcloud'))):
            key = rtype if rtype in ('bandcamp', 'youtube', 'soundcloud') else \
                next(s for s in ('bandcamp', 'youtube', 'soundcloud') if s in attrs)
            clean = _clean_link(key, url)
            if clean and not out[key]:
                out[key] = clean
    return out


def _wiki_url(title):
    return 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'), safe='_-~.()')


def wikipedia_from_wikidata(url):
    """en.wikipedia.org URL via the Wikidata enwiki sitelink ('' when none)."""
    m = re.search(r'/(Q\d+)', url or '')
    if not m:
        return ''
    qid = m.group(1)
    api = (f'https://www.wikidata.org/w/api.php?action=wbgetentities&ids={qid}'
           '&props=sitelinks&sitefilter=enwiki&format=json')
    try:
        d = _json_get(api, headers=WIKI_UA)
    except Exception:
        return ''
    ent = (d.get('entities') or {}).get(qid) or {}
    title = ((ent.get('sitelinks') or {}).get('enwiki') or {}).get('title') or ''
    return _wiki_url(title) if title else ''


# Gated search fallback: only these titles count as "the artist".
_WIKI_SUFFIXES = (' (band)', ' (musician)', ' (group)')


def wikipedia_search(name):
    """Gated en.wikipedia search: accept a result only if its title equals the
    name or the name + (band)/(musician)/(group). Returns a URL or ''."""
    q = urllib.parse.urlencode({'action': 'query', 'list': 'search', 'srsearch': name,
                                'srlimit': '5', 'format': 'json'})
    try:
        d = _json_get('https://en.wikipedia.org/w/api.php?' + q, headers=WIKI_UA)
    except Exception:
        return ''
    low = (name or '').strip().lower()
    for r in (d.get('query') or {}).get('search', []):
        t = (r.get('title') or '').strip()
        if t.lower() == low or t.lower() in (low + s for s in _WIKI_SUFFIXES):
            return _wiki_url(t)
    return ''


def fetch_links(name, mbid=None, allow_search=True, fast=False):
    """Resolve the link fields for one artist name.

    MusicBrainz search (or the given mbid, which skips the search) -> url-rels
    -> wikidata enwiki sitelink; the gated Wikipedia search is a last resort
    when MB/Wikidata gave no wikipedia page. Never raises: transport failures
    land in mb_status='error'. With a match, also returns score/type/disambig
    and 'ambiguous' (score < 100 or more than one exact-name hit)."""
    name = ' '.join((name or '').split())
    links = {k: '' for k in ('homepage', 'wikipedia', 'wikidata', 'bandcamp', 'youtube', 'soundcloud')}
    res = {'artist': name, 'mbid': '', 'links': links, 'mb_status': 'not_found'}
    if not name:
        return res
    if mbid:
        cands = [{'id': mbid, 'name': name, 'score': 100}]
    elif allow_search:
        try:
            cands = _mb_search_cands(name, fast=fast)
        except Exception:
            res['mb_status'] = 'error'
            return res
        time.sleep(1.1)
    else:
        cands = []
    low = name.lower()
    exact = [a for a in cands if (a.get('name') or '').lower() == low]
    best = exact[0] if exact else (cands[0] if cands and int(cands[0].get('score', 0)) >= 85 else None)
    if best is None:
        links['wikipedia'] = wikipedia_search(name)
        time.sleep(0.3)
        res['links'] = links
        return res
    res['mbid'] = best.get('id') or ''
    res['score'] = best.get('score')
    res['type'] = best.get('type') or ''
    res['disambig'] = best.get('disambiguation') or ''
    res['ambiguous'] = len(exact) > 1 or int(best.get('score', 0) or 0) < 100
    if not res['mbid']:
        links['wikipedia'] = wikipedia_search(name)
        res['links'] = links
        return res
    try:
        for k, v in mb_url_rels(res['mbid'], fast=fast).items():
            if v:
                links[k] = v
    except Exception:
        res['mb_status'] = 'error'   # keep the mbid; --retry-missing re-attempts
        res['links'] = links
        return res
    time.sleep(1.1)
    if not links['wikipedia']:
        if links['wikidata']:
            links['wikipedia'] = wikipedia_from_wikidata(links['wikidata'])
        if not links['wikipedia']:
            links['wikipedia'] = wikipedia_search(name)
        time.sleep(0.3)
    res['mb_status'] = 'ok'
    res['links'] = {k: _clean_link(k, v) for k, v in links.items()}
    return res


def mb_genres(mbid, fast=False):
    try:
        d = _mb_json(f'https://musicbrainz.org/ws/2/artist/{mbid}?inc=genres+tags&fmt=json',
                     delays=FAST_MB_DELAYS if fast else None)
    except Exception:
        return [], []
    genres = [g['name'] for g in sorted(d.get('genres', []), key=lambda g: -g.get('count', 0))][:8]
    tags = [t['name'] for t in sorted(d.get('tags', []), key=lambda t: -t.get('count', 0))][:12]
    return genres, tags


def fetch_cover_mb(mbid, dest, fast=False):
    q = urllib.parse.urlencode({'artist': mbid, 'type': 'album', 'limit': 5, 'fmt': 'json'})
    try:
        d = _mb_json('https://musicbrainz.org/ws/2/release-group/?' + q,
                     delays=FAST_MB_DELAYS if fast else None)
    except Exception:
        return False
    time.sleep(1.1)
    for rg in d.get('release-groups', []):
        if rg.get('primary-type') not in ('Album', 'EP', 'Single'):
            continue
        for size in ('front-500', 'front'):
            try:
                data = _get(f'https://coverartarchive.org/release-group/{rg["id"]}/{size}')
            except Exception:
                continue
            if len(data) > 2000:  # skip CAA error placeholders
                with open(dest, 'wb') as f:
                    f.write(data)
                return True
    return False


# ------------------------------------------------------------------- iTunes

def itunes_search(term, entity, limit=5):
    q = urllib.parse.urlencode({'term': term, 'entity': entity, 'limit': limit})
    try:
        return _json_get('https://itunes.apple.com/search?' + q).get('results', [])
    except Exception:
        return []


def itunes_tracks(name):
    """Best-effort reference tracks (name, album, duration)."""
    out, seen = [], set()
    for r in itunes_search(name, 'song', 15):
        if (r.get('artistName') or '').strip().lower() != name.lower():
            continue
        t = (r.get('trackName') or '').strip()
        if not t or t.lower() in seen:
            continue
        seen.add(t.lower())
        ms = r.get('trackTimeMillis') or 0
        out.append({'track': t, 'album': r.get('collectionName') or '',
                    'duration': f'{ms // 60000}:{(ms // 1000) % 60:02d}' if ms else ''})
        if len(out) >= 6:
            break
    return out


def fetch_cover_itunes(name, tracks, dest):
    terms = [(name, 'musicArtist'), (name, 'musicTrack')] + [(t, 'musicTrack') for t in tracks[:2]]
    for term, entity in terms:
        for r in itunes_search(term, entity):
            art = r.get('artworkUrl100')
            if not art:
                continue
            big = re.sub(r'\d+x\d+bb', '600x600bb', art)
            # URL comes from a third-party API response: only start a fetch
            # for Apple's artwork CDN over HTTPS (initial host allowlist; the
            # response body is also size-capped in _get)
            pu = urllib.parse.urlparse(big)
            host = (pu.hostname or '').lower()
            if pu.scheme != 'https' or not (host == 'mzstatic.com' or host.endswith('.mzstatic.com')):
                continue
            try:
                data = _get(big)
            except Exception:
                continue
            if len(data) > 3000:
                with open(dest, 'wb') as f:
                    f.write(data)
                return True
        time.sleep(0.7)
    return False


# ------------------------------------------------------------------- caption

def caption_llm(name, genres, tags, hint, llm_api, llm_model):
    if not llm_api:
        # the caption is essential to adding an artist — fail with a clear error
        raise AddError('LLM backend not configured (set LLM_API)')
    info = {'artist_name_for_context_only': name, 'musicbrainz_genres': genres,
            'musicbrainz_tags': tags, 'style_hint': hint}
    body = {'model': llm_model, 'max_tokens': 220, 'temperature': 0.8,
            'chat_template_kwargs': {'enable_thinking': False},
            'messages': [{'role': 'system', 'content': CAPTION_SYSTEM},
                         {'role': 'user', 'content': json.dumps(info)}]}
    last = ''
    for _ in range(3):
        try:
            status, d = llm_compat.post_chat_urllib(
                llm_api.rstrip('/') + '/v1/chat/completions', body, timeout=120)
        except Exception as e:
            raise AddError(f'caption LLM unavailable: {e}')
        if status != 200:
            raise AddError(f'caption LLM HTTP {status}')
        text = (d['choices'][0]['message'].get('content') or '').strip()
        text = ' '.join(text.split())
        if text.startswith('```'):
            text = re.sub(r'^```[a-z]*\s*|\s*```$', '', text).strip()
        # drop a leading label like "Caption:" and wrapping quotes
        text = re.sub(r'^(caption|output)\s*:\s*', '', text, flags=re.I).strip().strip('"').strip()
        if len(text) > 450:
            cut = text[:450]
            cut = cut[:cut.rfind(' ')].rstrip('.,;: ')
            text = cut + '.'
        last = text
        if 200 <= len(text) <= 450:
            return text
    if last:
        return last  # slightly short/long but usable
    raise AddError('caption LLM returned empty content')


# -------------------------------------------------------------------- traits

def style_of(caption):
    """The short style label: the clause before the first colon (like fusion/build.py),
    falling back to the first sentence / semicolon clause when the LLM omitted the colon."""
    for sep in (':', ';', '.', ' built on'):
        if sep in caption:
            return caption.split(sep)[0].strip()[:60]
    return ' '.join(caption.split()[:6])[:60]


def caption_traits(caption):
    return {k: list(dict.fromkeys(re.findall(r'\b(?:' + v + r')\b',
                                               (style_of(caption) if k == 'family' else caption).lower())))
            for k, v in AXES.items()}


# ------------------------------------------------------------------ pairings

def _features(r):
    return {k + ':' + x for k in AXES for x in r.get(k, [])
            if k != 'mix' and x not in PAIR_EXCLUDE}


def compute_pairings(artists):
    """Same algorithm as fusion/build.py — verified to reproduce pairings.jsonl exactly."""
    F = {r['artist']: _features(r) for r in artists}
    freq = collections.Counter(x for f in F.values() for x in f)
    pairs = []
    for a in F:
        candidates = []
        for b in F:
            if a == b or a.split(',')[0] == b.split(',')[0]:
                continue
            joint = F[a] & F[b]
            if not any(x.startswith(('instruments:', 'voice:', 'groove:', 'family:')) for x in joint) \
                    or not F[a] - joint or not F[b] - joint:
                continue
            sim = len(joint) / len(F[a] | F[b])
            bridge = sorted(joint, key=lambda x: (x.startswith('color:'), freq[x], x))
            candidates.append((sim, b, bridge))
        used = set()
        for mode in ['compatible', 'contrast']:
            for s, b, j in sorted(candidates, key=lambda v: (
                    -v[0] - .32 * sum(x.startswith('family:') for x in v[2]) if mode == 'compatible'
                    else v[0] + freq[v[2][0]] / 500 + .4 * sum(x.startswith('family:') for x in v[2]),
                    v[1])):
                if b in used:
                    continue

                def diff(x, y):
                    return sorted(F[x] - F[y], key=lambda k: (freq[k], k))[:4]

                pairs.append(dict(anchor=a, mode=mode, partner=b, shared=j,
                                  anchor_options=diff(a, b), partner_options=diff(b, a),
                                  overlap=round(s, 3)))
                used.add(b)
                break
    return pairs


# ---------------------------------------------------------------------- I/O

def read_jsonl(path):
    if not os.path.isfile(path):
        return []
    with open(path) as f:
        return [json.loads(l) for l in f if l.strip()]


# ------------------------------------------- artist link sidecar (meta) ----

def meta_path(fusion_dir):
    return os.path.join(fusion_dir, 'artist_meta.jsonl')


def read_meta(fusion_dir):
    """fusion/artist_meta.jsonl -> {artist display name: record} ({} if absent)."""
    out = {}
    path = meta_path(fusion_dir)
    if not os.path.isfile(path):
        return out
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                r = json.loads(line)
            except Exception:
                continue
            if r.get('artist'):
                out[r['artist']] = r
    return out


def _tmp_name(path):
    return f'{path}.tmp-{os.getpid()}-{threading.get_ident()}-{os.urandom(2).hex()}'


def _atomic_write_text(path, text):
    tmp = _tmp_name(path)
    try:
        with open(tmp, 'w') as f:
            f.write(text)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            try:
                os.remove(tmp)
            except OSError:
                pass


def write_meta(fusion_dir, records):
    """Atomic rewrite of the whole sidecar (unique tmp + os.replace)."""
    _atomic_write_text(meta_path(fusion_dir),
                       ''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in records))


def write_jsonl(path, rows):
    _atomic_write_text(path, ''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in rows))


def write_csv(path, rows):
    if not rows:
        return
    fields = list(rows[0].keys())
    for r in rows:
        for k in r:
            if k not in fields:
                fields.append(k)
    import io
    buf = io.StringIO(newline='')
    w = csv.DictWriter(buf, fieldnames=fields)
    w.writeheader()
    for r in rows:
        w.writerow({k: json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else r.get(k, '')
                    for k, v in r.items()} | {k: '' for k in fields if k not in r})
    _atomic_write_text(path, buf.getvalue())


# --------------------------------------------------------------------- main

def add_artist(catalog_dir, name, hint='', llm_api=None, llm_model=None, log=None, progress=None):
    """Fetch metadata/art, write the caption, append the artist and rebuild pairings.
    Returns a summary dict. Raises AddError for user-facing problems.

    progress(key, state, detail='') — optional callback for server-side callers
    that want live step state; state is 'running'|'done'|'skipped'|'failed'.
    Callback exceptions never affect the add."""
    log = log or (lambda *_: None)

    def emit(key, state, detail=''):
        if progress is None:
            return
        try:
            progress(key, state, detail)
        except Exception:
            pass
    name = ' '.join((name or '').split())
    hint = ' '.join((hint or '').split())[:600]
    if not name:
        raise AddError('artist name required')
    if len(name) > 120:
        raise AddError('artist name too long')
    llm_api = llm_api or os.environ.get('LLM_API', '')
    llm_model = llm_model or os.environ.get('LLM_MODEL', 'qwen4-35b-a3b')

    fusion = os.path.join(catalog_dir, 'fusion')
    art_dir = os.path.join(catalog_dir, 'art')
    os.makedirs(art_dir, exist_ok=True)

    with _LOCK:
        artists = read_jsonl(os.path.join(fusion, 'artists.jsonl'))
        if any(a['artist'].strip().lower() == name.lower() for a in artists):
            raise AddError(f'{name} is already in the roster')
        tracks_all = read_jsonl(os.path.join(fusion, 'tracks.jsonl'))

        # 1. MusicBrainz: mbid + genres/tags (interactive: short retries only)
        emit('search', 'running', 'MusicBrainz')
        mbid, genres, tags = None, [], []
        mb_unavailable = False
        try:
            log('musicbrainz: searching')
            mb, mb_err = mb_search_artist_ex(name, fast=True)
            if mb_err is not None:
                mb_unavailable = True
                log(f'musicbrainz unavailable: {mb_err}')
                emit('search', 'skipped', 'MusicBrainz unavailable — continuing without it')
            elif mb:
                mbid = mb['id']
                sleep_between_mb_calls()
                genres, tags = mb_genres(mbid, fast=True)
                emit('search', 'done', f'MusicBrainz match {mbid} ({len(genres)} genres, {len(tags)} tags)')
            else:
                emit('search', 'skipped', 'not found on MusicBrainz')
        except Exception as e:
            log(f'musicbrainz failed: {e}')
            emit('search', 'skipped', f'MusicBrainz failed: {e}')

        # 2. art + reference tracks
        dest = os.path.join(art_dir, slug(name) + '.jpg')
        art_source = None
        if os.path.isfile(dest) and os.path.getsize(dest) > 2000:
            art_source = 'existing'
            emit('art', 'skipped', 'existing artwork')
        elif mbid:
            emit('art', 'running', 'Cover Art Archive')
            log('art: musicbrainz cover art archive')
            sleep_between_mb_calls()
            if fetch_cover_mb(mbid, dest, fast=True):
                art_source = 'musicbrainz'
                emit('art', 'done', 'Cover Art Archive')
        itracks = []
        emit('tracks', 'running')
        try:
            log('tracks: itunes search')
            itracks = itunes_tracks(name)
            if itracks:
                emit('tracks', 'done', f'{len(itracks)} reference tracks')
            else:
                emit('tracks', 'skipped', 'no iTunes tracks')
        except Exception as e:
            emit('tracks', 'skipped', f'iTunes failed: {e}')
        if not art_source:
            emit('art', 'running', 'iTunes fallback')
            log('art: itunes fallback')
            if fetch_cover_itunes(name, [t['track'] for t in itracks], dest):
                art_source = 'itunes'
                emit('art', 'done', 'iTunes')
            else:
                emit('art', 'skipped', 'no artwork found')

        # Fail loudly when nothing corroborates the artist: a typo has no
        # MusicBrainz match and no iTunes tracks, and writing a caption for it
        # would add a bogus roster entry with invented style/traits.
        if not mbid and not itracks:
            msg = (f'MusicBrainz was unavailable and iTunes returned no tracks for “{name}” — '
                   f'check the spelling and try again' if mb_unavailable else
                   f'no match for “{name}” on MusicBrainz or iTunes — check the spelling')
            emit('search' if mb_unavailable else 'tracks', 'failed', msg)
            log(f'not found: {name}')
            raise AddError(msg)

        # 3. caption (description) + style/traits
        emit('caption', 'running', 'qwen4')
        log('caption: qwen4')
        caption = caption_llm(name, genres, tags, hint, llm_api, llm_model)
        style = style_of(caption)
        emit('caption', 'done', f'style: {style}')
        tr = caption_traits(caption)

        # 4. build records
        now = time.time()
        slug_name = slug(name)
        new_tracks = []
        for i, t in enumerate(itracks, 1):
            new_tracks.append({
                'row_id': f'web-{slug_name}-{i}', 'n': str(i), 'track': t['track'],
                'artist': name, 'album': t['album'], 'added': '', 'duration': t['duration'],
                'explicit': 'False', 'scope': 'artist_default', 'caption': caption, 'traits': tr,
            })
        evidence_links = [f'https://musicbrainz.org/artist/{mbid}'] if mbid else []
        fact_bits = []
        if genres:
            fact_bits.append('MusicBrainz genres: ' + ', '.join(genres[:6]))
        elif tags:
            fact_bits.append('MusicBrainz tags: ' + ', '.join(tags[:6]))
        if hint:
            fact_bits.append('style hint: ' + hint)
        rec = {
            'artist': name,
            'entries': len(new_tracks),
            'unique_titles': len({t['track'] for t in new_tracks}),
            'style': style,
            'caption': caption,
            'edit': 'web-added',
            'evidence': {'fact': '; '.join(fact_bits) or 'added from the web UI',
                         'links': evidence_links},
            'review': [],
            'family': tr['family'],
            'instruments': tr['instruments'],
            'voice': tr['voice'],
            'groove': tr['groove'],
            'color': tr['color'],
            'mix': tr['mix'],
            'rows': [t['row_id'] for t in new_tracks],
            'titles': [t['track'] for t in new_tracks],
            'added': now,
            'art_source': art_source,
            'mbid': mbid or '',
        }

        # 5. write catalog atomically-ish: art already in place, then jsonl + pairings + csv
        emit('catalog', 'running')
        artists.append(rec)
        tracks_all.extend(new_tracks)
        write_jsonl(os.path.join(fusion, 'artists.jsonl'), artists)
        write_jsonl(os.path.join(fusion, 'tracks.jsonl'), tracks_all)
        pairs = compute_pairings(artists)
        write_jsonl(os.path.join(fusion, 'pairings.jsonl'), pairs)
        write_csv(os.path.join(fusion, 'artists.csv'), artists)
        write_csv(os.path.join(fusion, 'tracks.csv'), tracks_all)
        write_csv(os.path.join(fusion, 'pairings.csv'), pairs)
        emit('catalog', 'done', f'{len(pairs)} pairings')

        # 6. link sidecar (fusion/artist_meta.jsonl), same fetch as backfill
        #    plus the stored 'about' writeup: without it the setup coverage
        #    check reports the new artist as incomplete and shows the backfill
        #    banner after every add.
        emit('links', 'running')
        link_error = None
        try:
            log('links: musicbrainz url-rels + wikidata')
            meta_res = fetch_links(name, mbid, allow_search=False, fast=True)
        except Exception as e:
            link_error = e
            meta_res = {'mbid': '', 'links': {}, 'mb_status': 'error'}
            log(f'link fetch failed: {e}')
        try:
            members = []
            if ',' in name:
                for comp in [c.strip() for c in name.split(',') if c.strip()]:
                    time.sleep(1.1)
                    try:
                        m = fetch_links(comp, fast=True)
                    except Exception:
                        m = {'mbid': '', 'links': {}, 'mb_status': 'error'}
                    members.append({
                        'artist': comp,
                        'mbid': m.get('mbid') or '',
                        'links': m.get('links') or {},
                        'mb_status': m.get('mb_status') or 'not_found',
                        'score': m.get('score'),
                        'type': m.get('type') or '',
                        'disambig': m.get('disambig') or '',
                        'ambiguous': bool(m.get('ambiguous')),
                    })
            meta = read_meta(fusion)
            existing = meta.get(name)
            if not existing or existing.get('meta_source') != 'manual':
                sidecar = {
                    'artist': name,
                    'mbid': meta_res.get('mbid') or '',
                    'links': meta_res.get('links') or {},
                    'members': members,
                    'about': (existing or {}).get('about', ''),
                    'about_source': (existing or {}).get('about_source', ''),
                    'mb_status': meta_res.get('mb_status') or 'not_found',
                    'fetched': now,
                    'meta_source': 'add_artist',
                }
                for k in ('score', 'type', 'disambig', 'ambiguous'):
                    if meta_res.get(k) is not None:
                        sidecar[k] = meta_res[k]
                import write_about
                if not (sidecar.get('about') or '').strip():
                    about, about_src = write_about.write_one(
                        name,
                        lambda: write_about.record_info(name, sidecar, rec),
                        lambda: write_about.derived_record_about(name, sidecar, rec),
                        llm_api, llm_model)
                    sidecar['about'] = about
                    sidecar['about_source'] = about_src
                    log(f'about: {about_src} ({len(about)} ch)')
                for m in members:
                    if not (m.get('about') or '').strip():
                        mname = m['artist']
                        about, about_src = write_about.write_one(
                            mname,
                            lambda mname=mname, m=m: write_about.member_info(mname, name, rec),
                            lambda mname=mname, m=m: write_about.derived_member_about(mname, name, rec),
                            llm_api, llm_model, write_about.MEMBER_INSTRUCTION)
                        m['about'] = about
                        m['about_source'] = about_src
                meta[name] = sidecar
                write_meta(fusion, list(meta.values()))
                log(f'links: {meta_res.get("mb_status")} '
                    f'({", ".join(k for k in sidecar["links"] if sidecar["links"][k]) or "no links"})')
            if link_error is not None:
                emit('links', 'skipped', f'link fetch failed: {link_error}')
            else:
                emit('links', 'done', f'links: {meta_res.get("mb_status")}')
        except Exception as e:
            log(f'links/about sidecar failed: {e}')
            emit('links', 'skipped', f'links/about failed: {e}')

    log('done')
    return {'artist': rec, 'art': f'/art/{slug_name}.jpg' if art_source else None,
            'art_source': art_source, 'mbid': mbid, 'genres': genres, 'tags': tags,
            'tracks': len(new_tracks),
            'pairings': [{'partner': p['partner'], 'mode': p['mode'], 'overlap': p['overlap']}
                         for p in pairs if p['anchor'] == name]}


def main():
    ap = argparse.ArgumentParser(description='Add a band to the ai-radio fusion catalog')
    ap.add_argument('name')
    ap.add_argument('--hint', default='')
    ap.add_argument('--catalog',
                    default=os.environ.get('CATALOG_DIR')
                    or os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--llm-api', default=None)
    ap.add_argument('--llm-model', default=None)
    a = ap.parse_args()
    out = add_artist(a.catalog, a.name, a.hint, a.llm_api, a.llm_model,
                     log=lambda m: print('·', m, flush=True))
    print(json.dumps({'artist': out['artist']['artist'], 'style': out['artist']['style'],
                      'caption': out['artist']['caption'], 'art_source': out['art_source'],
                      'mbid': out['mbid'], 'tracks': out['tracks'],
                      'pairings': out['pairings']}, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
