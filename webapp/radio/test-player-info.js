#!/usr/bin/env node
// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
/* test-player-info.js — headless harness for player-info.js.
 *
 * Stubs a minimal DOM (elements, #rows, dialog, MutationObserver, fetch,
 * window/location) and proves, against a 7-track sample page, that:
 *   A. norm() mapping: every playlist src matches a JSON key; RADIO_BASE
 *      prefix stripping ('/radio/tracks/...' → 'tracks/...')
 *   B. decoration: info-btn + dl-btn appended after button.track on the
 *      playlist rows, not on the row past the playlist end; href/download/
 *      aria correct
 *   C. ?local mode: no decoration at all
 *   D. blob: cover rows are skipped
 *   E. MutationObserver re-decorates after a rows rebuild; no duplicates
 *   F. info button opens the #track-info dialog with the right content;
 *      backdrop click closes it
 *   G. all strings are escaped (no raw HTML injection into the dialog)
 *   H. missing radio-info.json bails silently (music still plays)
 *   I. window.RADIO_DESK adds the "open in fusion desk" link, and only then
 *   I2. embed.js marks a framed page .embedded but NEVER enables RADIO_DESK;
 *      a plain iframe embed stays listen-only (no desk chrome)
 *   J. manage mode: remove button + desk-manage chrome
 *   L. manage-mode drag reorder: grip, row job ids, DnD sequence, keyboard
 *   M. manage-mode drag fixes: dragStart/dragEnd desk feedback, drop side
 *      recomputed from the drop event, edge auto-scroll, #rows scroll persist
 *   N. queue summary (track count + total runtime)
 *      after a desk reload (position/volume/state from localStorage in production)
 *   O. span guard: freshEnv and its _wireAudioEl helper each span <= 80
 *      lines (code-audit long_function threshold)
 *
 * Data source — never a hardcoded host path:
 *   node test-player-info.js [/path/to/radio]
 * When the given dir (default: this directory) holds a non-empty playlist.js
 * AND a radio-info.json, the harness tests that real exported page (the dev
 * tree's local export). Otherwise it falls back to the self-contained
 * 7-track fixture embedded below (a sample of the project's own generated
 * export data) — a clean checkout ships an empty playlist and no
 * radio-info.json, and the assertions are written against the fixture.
 *
 * Run: node webapp/radio/test-player-info.js   (from any cwd)
 */
'use strict';

const fs = require('fs');
const path = require('path');

const MODULE = path.join(__dirname, 'player-info.js');
const RADIO_DIR = path.resolve(process.argv[2] || __dirname);

let passed = 0, failed = 0;
function check(name, cond, extra) {
  if (cond) { passed++; console.log(`  ok  ${name}`); }
  else { failed++; console.log(`FAIL  ${name}${extra ? ' — ' + extra : ''}`); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- norm / esc / dlName (independent copies of the module rules) ---------- */
function norm(s) { return decodeURIComponent(String(s == null ? '' : s)).replace(/^\.\//, ''); }
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function expectedDlName(entry) {
  const t = entry && entry.title ? String(entry.title) : 'track';
  const a = entry && entry.artist ? String(entry.artist) : '';
  let base = a ? t + ' — ' + a : t;
  base = base.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s{2,}/g, ' ').trim();
  return (base || 'track') + '.mp3';
}

/* ---------- self-contained fixture (sample of the generated export data) ---------- */
const FIXTURE_PLAYLIST = [
  {
    "title": "Hack The Mainframe",
    "artist": "The Stupendium \u00d7 Dale Chase, Dual Core, Adam WarRock, YTCracker",
    "album": "ai-radio fusion desk",
    "genre": "",
    "duration": 200.04,
    "src": "./tracks/01%20-%20Hack-The-Mainframe.mp3",
    "cover": "./assets/covers/b4f95e7b66e3ab15ecdcd662.png"
  },
  {
    "title": "Never Logging Out",
    "artist": "The Stupendium \u00d7 Dale Chase, Dual Core, Adam WarRock, YTCracker",
    "album": "ai-radio fusion desk",
    "genre": "",
    "duration": 199.944,
    "src": "./tracks/02%20-%20Never-Logging-Out.mp3",
    "cover": "./assets/covers/d896dc267385acadcaa7db42.png"
  },
  {
    "title": "Ghosts Inside the Machine",
    "artist": "The Stupendium \u00d7 Steam powered giraffe",
    "album": "ai-radio fusion desk",
    "genre": "",
    "duration": 199.704,
    "src": "./tracks/03%20-%20Ghosts-Inside-the-Machine.mp3",
    "cover": "./assets/covers/aad4a04b2d0f8dcdf37ad4a7.png"
  },
  {
    "title": "I Am The Engine",
    "artist": "The Stupendium \u00d7 The Cog is Dead",
    "album": "ai-radio fusion desk",
    "genre": "",
    "duration": 199.632,
    "src": "./tracks/04%20-%20I-Am-The-Engine.mp3",
    "cover": "./assets/covers/758673ce60b47c5d4e31a346.png"
  },
  {
    "title": "Dual Core Split Stream",
    "artist": "Dale Chase, Dual Core, Adam WarRock, YTCracker \u00d7 Dr. Awkward",
    "album": "ai-radio fusion desk",
    "genre": "",
    "duration": 199.992,
    "src": "./tracks/05%20-%20Dual-Core-Split-Stream.mp3",
    "cover": "./assets/covers/338eda103343ba5b3ee2636f.png"
  },
  {
    "title": "Rewrite the Plan",
    "artist": "The Stupendium \u00d7 Flobots",
    "album": "ai-radio fusion desk",
    "genre": "",
    "duration": 199.512,
    "src": "./tracks/06%20-%20Rewrite-the-Plan.mp3",
    "cover": "./assets/covers/32b7a34aeea0674c8350254c.png"
  },
  {
    "title": "Living Inside the Machine",
    "artist": "The Stupendium \u00d7 Abney Park",
    "album": "ai-radio fusion desk",
    "genre": "",
    "duration": 199.68,
    "src": "./tracks/07%20-%20Living-Inside-the-Machine.mp3",
    "cover": "./assets/covers/a607528b47bc059aaac93a88.png"
  }
];
const FIXTURE_INFO = {
 "generated": 1798455845,
 "tracks": [
  {
   "src": "tracks/01 - Hack-The-Mainframe.mp3",
   "job_id": "20261222-221502-5312c1",
   "title": "Hack The Mainframe",
   "lead": "a",
   "duration_sec": 200.0,
   "seed": 42,
   "steps": 60,
   "caption": "Nerdcore hip hop over a crisp hybrid beat: male rap lead vocal, snare, synth, bass carrying the melody. Nerdcore hip hop supergroup counterpoint from the hip hop side \u2014 boom-bap pulse, synth, drums, bass answering between phrases. Shared ground: boom-bap, rap, hip hop, synth. Mix: crisp, polished, cinematic color.",
   "lyrics": "[Verse 1 - Lead Male Rap, Snare and Synth]\nI'm deep in the code past midnight\nDebugging my way through the night\nThe syntax is screaming at me\nBut I won't let the machine defeat me\n\n[Verse 2 - Counterpoint Male Rap, Bass and Drums]\nStack frames till the render is done\nCompiling the war underneath the sun\nI'm grinding the logic, no mercy in me\nThe mainframe shakes when I'm spittin' free\n\n[Chorus - Lead Male Rap with Shouts, Synth and Snare]\nWe hack the mainframe, break free\nUpload the soul and we live endlessly\nWe hack the mainframe, break free\nThe circuit's ours, it's analog to G\n\n[Verse 3 - Counterpoint Male Rap, Punchy Drums]\nPixel by pixel I'm building the gate\nA thousand keystrokes and I seal your fate\nThe server is humming a battle hymn\nWe're ghost in the shell and we won't quit\n\n[Chorus - Lead Male Rap with Shouts, Synth and Snare]\nWe hack the mainframe, break free\nUpload the soul and we live endlessly\nWe hack the mainframe, break free\nThe circuit's ours, it's analog to G\n\n[Bridge - Lead Male Rap, Cinematic Synth]\nThe firewall's down, we've breached the core\nOne more level then we're at the door\nThe binary's beating like a heart\nThis nerdcore anthem tears apart\n\n[Verse 4 - Counterpoint Male Rap, Aggressive Drums]\nRolled credits on a world that we made\nBut every player knows the debt we paid\nThe save file's corrupted, load it again\nWe'll fight through the sequel till we transcend\n\n[Chorus - Lead Male Rap with Shouts, Synth and Snare]\nWe hack the mainframe, break free\nUpload the soul and we live endlessly\nWe hack the mainframe, break free\nThe circuit's ours, it's analog to G\n\n[Outro - Lead and Counterpoint Male Rap, Snare Fade]\nSo raise your controller to the screen\nWe're the wildest ones that you've ever seen\nThe mainframe's dead but the music stays\nWe'll hack the mainframe for endless days",
   "artists": [
    {
     "name": "The Stupendium",
     "role": "a",
     "style": "Nerdcore hip hop over a crisp hybrid beat",
     "about": "The Stupendium crafts nerdcore hip hop that fuses hard trap hats and 808 kicks with boom-bap snare and chiptune synth leads, all polished with a glossy video-game sheen. His rapid-fire male rap stacks into shouts and layered harmonies, building wry, cinematic verses into big anthemic hooks. Tracks like The Fine Print showcase taut lyricism over a crisp hybrid beat where orchestral hits and fat sub bass collide with 8-bit nostalgia.",
     "links": {
      "homepage": "https://www.stupendiumstore.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "https://www.youtube.com/channel/UCvbc2N6biTMUDFE_b79TPbw",
      "soundcloud": ""
     },
     "members": []
    },
    {
     "name": "Dale Chase, Dual Core, Adam WarRock, YTCracker",
     "role": "b",
     "style": "Nerdcore hip hop supergroup",
     "about": "Dale Chase, Dual Core, Adam WarRock and YTCracker form a nerdcore hip hop supergroup whose track Goblin Town pits four male MCs against each other in rapid battle-rap exchanges over chiptune-flavoured synth stabs, punchy boom-bap drums and a sub-bass loop. Voices shift from nasal and hyper-articulate to lazy drawl to aggressive barked punchlines, stacking into unison shouts on the hook. The result is geeky one-upmanship that is tense and comic.",
     "links": {
      "homepage": "",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "",
      "soundcloud": ""
     },
     "members": [
      {
       "artist": "Dale Chase",
       "mbid": "28166e4f-c77f-4cb4-86b9-4d7d3060583c",
       "links": {
        "homepage": "http://www.dalechase.com/",
        "wikipedia": "",
        "wikidata": "",
        "bandcamp": "https://dchase.bandcamp.com/",
        "youtube": "https://www.youtube.com/user/dalechase",
        "soundcloud": ""
       },
       "mb_status": "ok",
       "about": "Dale Chase is one of four male MCs in this nerdcore hip hop supergroup, trading rapid battle-rap verses over chiptune-flavoured video-game synth stabs and punchy boom-bap drums. The delivery shifts from nasal, hyper-articulate flow to a lazy drawl to aggressive barked punchlines, stacking into unison shouts on the hook with dry upfront vocals and sidechained synths. Goblin Town showcases the group's geeky one-upmanship, tense and comic at once.",
       "about_source": "llm"
      },
      {
       "artist": "Dual Core",
       "mbid": "576aa78a-d1af-495b-8d9b-f6d31f70920a",
       "links": {
        "homepage": "http://dualcoremusic.com/",
        "wikipedia": "https://en.wikipedia.org/wiki/Dual_Core_(hip-hop_duo)",
        "wikidata": "https://www.wikidata.org/wiki/Q19826495",
        "bandcamp": "https://dualcoremusic.bandcamp.com/",
        "youtube": "https://www.youtube.com/channel/UCnTLCWPufObPU5fQ7IGHDLQ",
        "soundcloud": "https://soundcloud.com/dualcoremusic"
       },
       "mb_status": "ok",
       "about": "Dual Core is one half of a four-MC nerdcore hip hop supergroup credit alongside Dale Chase, Adam WarRock and YTCracker. On Goblin Town, nasal and hyper-articulate verses trade off over chiptune-flavoured synth stabs, punchy boom-bap drums and a sub-bass loop, each rapper's entrance punctuated by a hard beat drop. Geeky one-upmanship runs tense and comic at once, building into a unison shout on the hook.",
       "about_source": "llm"
      },
      {
       "artist": "Adam WarRock",
       "mbid": "665e5453-f8c3-4e20-94c9-f1397bcd52f7",
       "links": {
        "homepage": "http://www.adamwarrock.com/",
        "wikipedia": "https://en.wikipedia.org/wiki/Adam_WarRock",
        "wikidata": "https://www.wikidata.org/wiki/Q19698507",
        "bandcamp": "https://adamwarrock.bandcamp.com/",
        "youtube": "",
        "soundcloud": ""
       },
       "mb_status": "ok",
       "about": "Adam WarRock is one of four male MCs in a nerdcore hip hop supergroup, trading rapid battle-rap verses with the other credited artists over chiptune-flavoured video-game synth stabs, punchy boom-bap drums and a sub-bass loop. On Goblin Town the voices alternate between nasal hyper-articulation, a lazy drawl and an aggressive barked punchline, stacking into a unison shout on the hook with dry upfront vocals and sidechained synths.",
       "about_source": "llm"
      },
      {
       "artist": "YTCracker",
       "mbid": "eb2fe2dc-00e1-4ea0-b64e-108974b5be85",
       "links": {
        "homepage": "http://www.ytcracker.com/",
        "wikipedia": "https://en.wikipedia.org/wiki/YTCracker",
        "wikidata": "https://www.wikidata.org/wiki/Q8046034",
        "bandcamp": "https://ytcracker.bandcamp.com/",
        "youtube": "https://www.youtube.com/user/nerdysouth",
        "soundcloud": "https://soundcloud.com/ytcracker"
       },
       "mb_status": "ok",
       "about": "YTCracker is one of four MCs in a nerdcore hip hop supergroup, trading rapid battle-rap verses with fellow rappers on Goblin Town. The track layers chiptune-flavoured video-game synth stabs over punchy boom-bap drums and a sub-bass loop, with nasal, hyper-articulate and aggressively barked deliveries stacking into a unison hook shout. The result is geeky one-upmanship that is simultaneously tense and comic, each rapper's entrance punctuated by a.",
       "about_source": "llm"
      }
     ]
    }
   ]
  },
  {
   "src": "tracks/02 - Never-Logging-Out.mp3",
   "job_id": "20261227-114745-629632",
   "title": "Never Logging Out",
   "lead": "a",
   "duration_sec": 200.0,
   "seed": 42,
   "steps": 60,
   "caption": "",
   "lyrics": "[Verse 1 - Vocals]\nFixture verse for the harness\n",
   "artists": [
    {
     "name": "The Stupendium",
     "role": "a",
     "style": "Nerdcore hip hop over a crisp hybrid beat",
     "about": "The Stupendium crafts nerdcore hip hop that fuses hard trap hats and 808 kicks with boom-bap snare and chiptune synth leads, all polished with a glossy video-ga",
     "links": {
      "homepage": "https://www.stupendiumstore.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "https://www.youtube.com/channel/UCvbc2N6biTMUDFE_b79TPbw",
      "soundcloud": ""
     },
     "members": []
    },
    {
     "name": "Dale Chase, Dual Core, Adam WarRock, YTCracker",
     "role": "b",
     "style": "Nerdcore hip hop supergroup",
     "about": "Dale Chase, Dual Core, Adam WarRock and YTCracker form a nerdcore hip hop supergroup whose track Goblin Town pits four male MCs against each other in rapid batt",
     "links": {
      "homepage": "",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "",
      "soundcloud": ""
     },
     "members": []
    }
   ]
  },
  {
   "src": "tracks/03 - Ghosts-Inside-the-Machine.mp3",
   "job_id": "20261227-101804-baea99",
   "title": "Ghosts Inside the Machine",
   "lead": "a",
   "duration_sec": 200.0,
   "seed": 42,
   "steps": 60,
   "caption": "",
   "lyrics": "[Verse 1 - Vocals]\nFixture verse for the harness\n",
   "artists": [
    {
     "name": "The Stupendium",
     "role": "a",
     "style": "Nerdcore hip hop over a crisp hybrid beat",
     "about": "The Stupendium crafts nerdcore hip hop that fuses hard trap hats and 808 kicks with boom-bap snare and chiptune synth leads, all polished with a glossy video-ga",
     "links": {
      "homepage": "https://www.stupendiumstore.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "https://www.youtube.com/channel/UCvbc2N6biTMUDFE_b79TPbw",
      "soundcloud": ""
     },
     "members": []
    },
    {
     "name": "Steam Powered Giraffe",
     "role": "b",
     "style": "Vaudeville theatre rock with steampunk cabaret flourish",
     "about": "Steam Powered Giraffe are a steampunk animatronic band whose vaudevillian rock fuses punchy barbershop harmonies and comic patter delivery with pump organ, tuba",
     "links": {
      "homepage": "http://www.steampoweredgiraffe.com/",
      "wikipedia": "https://en.wikipedia.org/wiki/Steam_Powered_Giraffe",
      "wikidata": "https://www.wikidata.org/wiki/Q4167927",
      "bandcamp": "https://steampoweredgiraffe.bandcamp.com/",
      "youtube": "https://www.youtube.com/channel/UCS6RRU53yk8AEXmpmh0DpIw",
      "soundcloud": ""
     },
     "members": []
    }
   ]
  },
  {
   "src": "tracks/04 - I-Am-The-Engine.mp3",
   "job_id": "20261227-101927-d62ddf",
   "title": "I Am The Engine",
   "lead": "a",
   "duration_sec": 200.0,
   "seed": 42,
   "steps": 60,
   "caption": "",
   "lyrics": "[Verse 1 - Vocals]\nFixture verse for the harness\n",
   "artists": [
    {
     "name": "The Stupendium",
     "role": "a",
     "style": "Nerdcore hip hop over a crisp hybrid beat",
     "about": "The Stupendium crafts nerdcore hip hop that fuses hard trap hats and 808 kicks with boom-bap snare and chiptune synth leads, all polished with a glossy video-ga",
     "links": {
      "homepage": "https://www.stupendiumstore.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "https://www.youtube.com/channel/UCvbc2N6biTMUDFE_b79TPbw",
      "soundcloud": ""
     },
     "members": []
    },
    {
     "name": "The Cog is Dead",
     "role": "b",
     "style": "Steampunk power-cabaret punk",
     "about": "The Cog is Dead serve up steampunk power-cabaret punk where rapid-fire banjo and accordion collide with driving power chords, blaring trumpets, and relentless k",
     "links": {
      "homepage": "http://www.thecogisdead.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "https://thecogisdead.bandcamp.com/",
      "youtube": "",
      "soundcloud": ""
     },
     "members": []
    }
   ]
  },
  {
   "src": "tracks/05 - Dual-Core-Split-Stream.mp3",
   "job_id": "20261227-114637-60a9f8",
   "title": "Dual Core Split Stream",
   "lead": "a",
   "duration_sec": 200.0,
   "seed": 42,
   "steps": 60,
   "caption": "",
   "lyrics": "[Verse 1 - Vocals]\nFixture verse for the harness\n",
   "artists": [
    {
     "name": "Dale Chase, Dual Core, Adam WarRock, YTCracker",
     "role": "a",
     "style": "Nerdcore hip hop supergroup",
     "about": "Dale Chase, Dual Core, Adam WarRock and YTCracker form a nerdcore hip hop supergroup whose track Goblin Town pits four male MCs against each other in rapid batt",
     "links": {
      "homepage": "",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "",
      "soundcloud": ""
     },
     "members": []
    },
    {
     "name": "Dr. Awkward",
     "role": "b",
     "style": "Nerdcore hip hop",
     "about": "Dr. Awkward delivers nerdcore hip hop built on crunchy video-game synth leads and chopped vocal loops riding hard, bouncy boom-bap beats with live-sounding brea",
     "links": {
      "homepage": "http://www.drawkward.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "https://docawkward.bandcamp.com/",
      "youtube": "https://www.youtube.com/user/NextGenDoc",
      "soundcloud": "https://soundcloud.com/dr_awkward"
     },
     "members": []
    }
   ]
  },
  {
   "src": "tracks/06 - Rewrite-the-Plan.mp3",
   "job_id": "20261227-091619-24b30c",
   "title": "Rewrite the Plan",
   "lead": "a",
   "duration_sec": 200.0,
   "seed": 42,
   "steps": 60,
   "caption": "",
   "lyrics": "[Verse 1 - Vocals]\nFixture verse for the harness\n",
   "artists": [
    {
     "name": "The Stupendium",
     "role": "a",
     "style": "Nerdcore hip hop over a crisp hybrid beat",
     "about": "The Stupendium crafts nerdcore hip hop that fuses hard trap hats and 808 kicks with boom-bap snare and chiptune synth leads, all polished with a glossy video-ga",
     "links": {
      "homepage": "https://www.stupendiumstore.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "https://www.youtube.com/channel/UCvbc2N6biTMUDFE_b79TPbw",
      "soundcloud": ""
     },
     "members": []
    },
    {
     "name": "Flobots",
     "role": "b",
     "style": "Political rap rock fusion",
     "about": "Flobots are a Denver-based rap rock collective fusing politically charged hip hop with live instrumentation including electric violin, brass, and distorted guit",
     "links": {
      "homepage": "http://flobots.com/",
      "wikipedia": "https://en.wikipedia.org/wiki/Flobots",
      "wikidata": "https://www.wikidata.org/wiki/Q675787",
      "bandcamp": "https://flobots.bandcamp.com/",
      "youtube": "https://www.youtube.com/channel/UC98vZj6CdH0QkHFP0pYLivw",
      "soundcloud": ""
     },
     "members": []
    }
   ]
  },
  {
   "src": "tracks/07 - Living-Inside-the-Machine.mp3",
   "job_id": "20261227-102159-acf98e",
   "title": "Living Inside the Machine",
   "lead": "a",
   "duration_sec": 200.0,
   "seed": 42,
   "steps": 60,
   "caption": "",
   "lyrics": "[Verse 1 - Vocals]\nFixture verse for the harness\n",
   "artists": [
    {
     "name": "The Stupendium",
     "role": "a",
     "style": "Nerdcore hip hop over a crisp hybrid beat",
     "about": "The Stupendium crafts nerdcore hip hop that fuses hard trap hats and 808 kicks with boom-bap snare and chiptune synth leads, all polished with a glossy video-ga",
     "links": {
      "homepage": "https://www.stupendiumstore.com/",
      "wikipedia": "",
      "wikidata": "",
      "bandcamp": "",
      "youtube": "https://www.youtube.com/channel/UCvbc2N6biTMUDFE_b79TPbw",
      "soundcloud": ""
     },
     "members": []
    },
    {
     "name": "Abney Park",
     "role": "b",
     "style": "Steampunk industrial folk",
     "about": "Abney Park crafts steampunk industrial folk where a gravelly male voice narrates tales over a steady programmed stomp, violin winding around the edges of each l",
     "links": {
      "homepage": "http://www.abneypark.com/",
      "wikipedia": "https://en.wikipedia.org/wiki/Abney_Park_(band)",
      "wikidata": "https://www.wikidata.org/wiki/Q322569",
      "bandcamp": "",
      "youtube": "https://www.youtube.com/channel/UC4LExpRQp72f5hMJgIVsrwg",
      "soundcloud": ""
     },
     "members": []
    }
   ]
  }
 ]
};

/* ---------- page data: real export if present, else the fixture ---------- */
function loadPageData(dir) {
  const plPath = path.join(dir, 'playlist.js');
  const infoPath = path.join(dir, 'radio-info.json');
  if (!fs.existsSync(plPath) || !fs.existsSync(infoPath)) return null;
  let playlist;
  try {
    const window = {};
    new Function('window', fs.readFileSync(plPath, 'utf8'))(window);
    playlist = window.FUSION_PLAYLIST;
  } catch { return null; }
  if (!Array.isArray(playlist) || playlist.length === 0) return null;
  try {
    const infoDoc = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
    if (!Array.isArray(infoDoc.tracks)) return null;
    return { playlist, infoDoc, real: true };
  } catch { return null; }
}

/* ---------- minimal fake DOM ---------- */
class FakeEl {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.dataset = {};
    this.attrs = {};
    this.listeners = {};
    this.parentNode = null;
    this._innerHTML = '';
    this._text = '';
    this.className = '';
    this.open = false;
  }
  get classList() {
    const self = this;
    const set = () => new Set(String(self.className || '').split(/\s+/).filter(Boolean));
    return {
      add: (c) => { const s = set(); s.add(c); self.className = [...s].join(' '); },
      remove: (c) => { const s = set(); s.delete(c); self.className = [...s].join(' '); },
      contains: (c) => set().has(c),
      toggle: (c, force) => {
        const s = set();
        const want = force !== undefined ? !!force : !s.has(c);
        if (want) s.add(c); else s.delete(c);
        self.className = [...s].join(' ');
        return want;
      },
    };
  }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  hasAttribute(k) { return k in this.attrs; }
  appendChild(c) {
    if (c.parentNode) c.parentNode._remove(c);
    c.parentNode = this; this.children.push(c); return c;
  }
  append(...cs) { cs.forEach((c) => this.appendChild(c)); }
  _remove(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); }
  insertBefore(c, ref) {
    if (c.parentNode) c.parentNode._remove(c);
    c.parentNode = this;
    if (!ref || !this.children.includes(ref)) this.children.push(c);
    else this.children.splice(this.children.indexOf(ref), 0, c);
    return c;
  }
  insertAdjacentElement(pos, node) {
    if (!this.parentNode) return node;
    if (node.parentNode) node.parentNode._remove(node);
    const i = this.parentNode.children.indexOf(this);
    if (pos === 'afterend') this.parentNode.children.splice(i + 1, 0, node);
    else if (pos === 'beforebegin') this.parentNode.children.splice(i, 0, node);
    else throw new Error('insertAdjacentElement: unsupported position ' + pos);
    node.parentNode = this.parentNode;
    return node;
  }
  get nextSibling() {
    if (!this.parentNode) return null;
    const i = this.parentNode.children.indexOf(this);
    return this.parentNode.children[i + 1] || null;
  }
  closest(sel) {
    let n = this;
    while (n) { if (matches(n, sel)) return n; n = n.parentNode; }
    return null;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  querySelectorAll(sel) {
    const out = [];
    const walk = (n) => { for (const c of n.children) { if (matches(c, sel)) out.push(c); walk(c); } };
    walk(this);
    return out;
  }
  addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
  dispatch(t, ev = {}) {
    ev.target = ev.target || this;
    (this.listeners[t] || []).forEach((fn) => fn(ev));
  }
  set innerHTML(v) { this._innerHTML = String(v); this.children.length = 0; }
  get innerHTML() { return this._innerHTML; }
  set textContent(v) { this._text = String(v); }
  get textContent() { return this._text; }
  showModal() { this.open = true; }
  close() { this.open = false; }
}
const el = (tag) => new FakeEl(tag);

function matches(node, sel) {
  if (sel.startsWith('#')) {
    const id = (node.attrs && node.attrs.id) || node.id;
    return id === sel.slice(1);
  }
  if (sel.startsWith('.')) return String(node.className || '').split(/\s+/).includes(sel.slice(1));
  return node.tagName === sel.toUpperCase();
}

function makeDocument() {
  const root = el('html');
  const body = el('body');
  root.appendChild(body);
  const q = (sel) => {
    const out = [];
    const walk = (n) => { for (const c of n.children) { if (matches(c, sel)) out.push(c); walk(c); } };
    walk(root);
    return out[0] || null;
  };
  /* document-level listeners (capture-phase drag guards register here) */
  const listeners = {};
  /* configurable elementFromPoint stub (default null = nothing under the point) */
  let elementAtPoint = null;
  return {
    body,
    createElement: (t) => el(t),
    querySelector: q,
    documentElement: root,
    _root: root,
    elementFromPoint: () => elementAtPoint,
    _setElementAtPoint: (node) => { elementAtPoint = node || null; },
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    dispatch(t, ev = {}) { (listeners[t] || []).slice().forEach((fn) => fn(ev)); }
  };
}

function makeRow(coverSrc) {
  const row = el('div'); row.className = 'row';
  const track = el('button'); track.className = 'track';
  const img = el('img'); img.src = coverSrc;
  track.appendChild(img);
  const copy = el('span'); copy.className = 'copy';
  track.appendChild(copy);
  const len = el('span'); len.className = 'length';
  track.appendChild(len);
  row.appendChild(track);
  return row;
}

/* ---------- environment: fresh globals + fresh module require ---------- */
function _wireAudioEl(doc, audio, audioReadyState) {
  /* optional fake #audio element (kept from the removed resume-playback
     tests): play()/pause() count calls, fireAudio() dispatches a DOM event */
  let audioEl = null;
  if (audio) {
    audioEl = el('audio');
    audioEl.setAttribute('id', 'audio');
    audioEl.volume = 1;
    audioEl.muted = false;
    audioEl.currentTime = 0;
    audioEl.duration = NaN;
    audioEl.readyState = audioReadyState;
    audioEl.playCalls = 0;
    audioEl.pauseCalls = 0;
    audioEl.play = () => { audioEl.playCalls++; return Promise.resolve(); };
    audioEl.pause = () => { audioEl.pauseCalls++; };
    doc.body.appendChild(audioEl);
  }
  return audioEl;
}

function makeInfoFetch({ failFetch, infoStatus, jsonInfo }, onCancel) {
  return async (url) => {
    if (failFetch) throw new Error('offline');
    if (url !== './radio-info.json') throw new Error('unexpected fetch ' + url);
    if (infoStatus) {
      return { ok: false, status: infoStatus,
               body: { cancel() { onCancel(); return Promise.resolve(); } },
               text: async () => '' };
    }
    return { ok: true, json: async () => jsonInfo };
  };
}

function freshEnv({ search = '', playlist, jsonInfo, failFetch = false, radioDesk = false, buildRows = true,
                    embedded = false, parent = null, sessionStorage = null, raf = false, infoStatus = null,
                    innerHeight = 0, getComputedStyle = null, audio = false, audioReadyState = 1,
                    inline = false } = {}) {
  delete require.cache[MODULE];
  const doc = makeDocument();
  const rowsEl = el('div'); rowsEl.setAttribute('id', 'rows');
  doc.body.appendChild(rowsEl);
  /* record which row's .track click() fires, by row index (kept from the
     removed resume-playback tests; harmless for the rest) */
  const trackClicks = [];
  if (buildRows && playlist) {
    playlist.forEach((e, i) => {
      const row = makeRow(e.cover || './assets/covers/x.png');
      const track = row.querySelector('.track');
      track.click = () => { trackClicks.push(i); };
      rowsEl.appendChild(row);
    });
  }
  const audioEl = _wireAudioEl(doc, audio, audioReadyState);
  const window = { FUSION_PLAYLIST: playlist, RADIO_DESK: radioDesk, innerHeight };
  window.getComputedStyle = getComputedStyle || (() => ({ overflowY: 'visible' }));
  /* controllable rAF queue: flushRaf() runs exactly one generation of it */
  const rafQueue = [];
  if (raf) window.requestAnimationFrame = (fn) => { rafQueue.push(fn); return rafQueue.length; };
  if (embedded) {
    /* distinct self/top objects = the page runs inside an iframe. The default
       environment has self === top (both undefined), so manageMode() — and
       therefore all manage-mode chrome — is off unless this is passed. */
    window.self = {};
    window.top = {};
  }
  if (parent) window.parent = parent;
  if (inline) {
    /* the bundle runs inline in the desk page: manage mode without an iframe,
       and every message goes to window.AIRadio.handle (the desk SPA) */
    window.RADIO_INLINE = true;
    window.AIRadio = { msgs: [], handle(m) { this.msgs.push(m); } };
  }
  const location = { search, href: 'https://radio.example/radio/' + search,
    origin: 'https://radio.example', pathname: '/radio/', protocol: 'https:' };
  let obs = null;
  class MutationObserver {
    constructor(cb) { this.cb = cb; obs = this; }
    observe() {}
  }
  /* sessionStorage: a fresh stub per env, deleted between envs so stubs never
     leak; the option is the preloaded backing store (a plain object) */
  delete global.sessionStorage;
  let store = null;
  if (sessionStorage) {
    store = Object.assign({}, sessionStorage);
    global.sessionStorage = {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    };
  }
  global.window = window;
  global.document = doc;
  global.location = location;
  global.MutationObserver = MutationObserver;
  let infoCancelled = 0;
  global.fetch = makeInfoFetch({ failFetch, infoStatus, jsonInfo }, () => { infoCancelled += 1; });
  require(MODULE);
  return {
    doc, rowsEl, window, obs: () => obs, parent,
    audio: audioEl, trackClicks,
    fireAudio: (t) => { if (audioEl) audioEl.dispatch(t); },
    setElementAtPoint: (node) => doc._setElementAtPoint(node),
    sessionStorage: global.sessionStorage || null,
    infoCancelled: () => infoCancelled,
    flushRaf: () => {
      const batch = rafQueue.splice(0, rafQueue.length);
      batch.forEach((fn) => fn());
    }
  };
}

/* Minimal .current/.copy/#song scaffold + FUSION_PLAYER stub for section P. */
function wireInfluenceEnv(env, playlist, index = 0) {
  const cur = el('div'); cur.className = 'current';
  const copy = el('div'); copy.className = 'copy';
  const song = el('strong'); song.setAttribute('id', 'song'); song.textContent = '';
  const byline = el('span'); byline.setAttribute('id', 'byline');
  copy.appendChild(song); copy.appendChild(byline); cur.appendChild(copy);
  env.doc.body.appendChild(cur);
  let idx = index;
  const setIndex = (i) => { idx = i; };
  env.window.FUSION_PLAYER = {
    current() {
      const e = (playlist || [])[idx];
      return e ? { index: idx, src: e.src, title: e.title, artist: e.artist } : null;
    },
  };
  return { cur, copy, song, byline, setIndex };
}

function decoratedRows(rowsEl) {
  return rowsEl.querySelectorAll('.row').filter(
    (r) => r.querySelector('.info-btn') && r.querySelector('.dl-btn'));
}

/* ---------- run ---------- */
(async function main() {
  const page = loadPageData(RADIO_DIR)
    || { playlist: FIXTURE_PLAYLIST, infoDoc: FIXTURE_INFO, real: false };
  console.log(page.real
    ? `data: real exported page at ${RADIO_DIR} (${page.playlist.length} tracks)`
    : 'data: self-contained fixture (no exported playlist.js + radio-info.json in '
      + RADIO_DIR + ')');
  const { playlist, infoDoc } = page;
  const n = playlist.length;

  /* ---- A. norm() mapping: every playlist src matches a generated key ---- */
  console.log('\nA. norm() mapping (playlist.js vs radio-info.json)');
  check('playlist is non-empty', n >= 1, `got ${n}`);
  const keys = new Set(infoDoc.tracks.map((t) => norm(t.src)));
  let allMatch = true;
  for (const e of playlist) {
    const k = norm(e.src);
    if (!keys.has(k)) { allMatch = false; console.log('    missing key: ' + k); }
  }
  check(`all ${n} normalised playlist srcs are JSON keys`, allMatch);
  check('JSON has exactly as many tracks as the playlist', infoDoc.tracks.length === n,
    `json ${infoDoc.tracks.length} vs playlist ${n}`);
  const sample = norm(playlist[0].src);
  if (!page.real)
    check('normalisation decodes %20 and strips ./',
      sample === 'tracks/01 - Hack-The-Mainframe.mp3', sample);
  else
    check('normalised src starts with tracks/', sample.startsWith('tracks/'), sample);

  /* RADIO_BASE coverage: inline the desk hands the bundle absolute
     '/radio/tracks/...' srcs; norm() must strip the player base so they map
     onto radio-info.json's 'tracks/...' keys. Independent copy of the
     module's norm incl. its window.RADIO_BASE rule; globals restored after. */
  {
    const normWithBase = (s) => {
      let out;
      try { out = decodeURIComponent(String(s == null ? '' : s)); }
      catch (e) { out = String(s == null ? '' : s); }
      out = out.replace(/^\.\//, '').replace(/^\/+/, '');
      const base = String((global.window && global.window.RADIO_BASE) || '')
        .replace(/^\.?\/+|\/+$/g, '');
      if (base && out.indexOf(base + '/') === 0) out = out.slice(base.length + 1);
      return out.replace(/^\/+/, '');
    };
    const hadWindow = Object.prototype.hasOwnProperty.call(global, 'window');
    const savedWindow = global.window;
    try {
      const jid = String(infoDoc.tracks[0].job_id);
      const enc = encodeURIComponent(jid + ' - Song.mp3');
      const want = 'tracks/' + jid + ' - Song.mp3';
      global.window = { RADIO_BASE: '/radio/' };
      check('RADIO_BASE="/radio/": "/radio/tracks/<job_id> - Song.mp3" === "tracks/<job_id> - Song.mp3"',
        normWithBase('/radio/tracks/' + enc) === normWithBase('tracks/' + enc) &&
        normWithBase('/radio/tracks/' + enc) === want &&
        normWithBase('/radio/tracks/' + jid + ' - Song.mp3') === want,
        normWithBase('/radio/tracks/' + enc));
      global.window = {};
      check('RADIO_BASE unset: "./tracks/x.mp3" strips the leading "./"',
        normWithBase('./tracks/x.mp3') === 'tracks/x.mp3',
        normWithBase('./tracks/x.mp3'));
    } finally {
      if (hadWindow) global.window = savedWindow;
      else delete global.window;
    }
  }

  /* ---- B. decoration in playlist mode ---- */
  console.log('\nB. decoration (playlist mode)');
  {
    const env = freshEnv({ playlist, jsonInfo: infoDoc });
    env.rowsEl.appendChild(makeRow('./assets/covers/extra.png'));  // row n: past playlist end
    await sleep(30);
    const rows = env.rowsEl.querySelectorAll('.row');
    check(`${n + 1} rows present (${n} playlist + 1 extra)`, rows.length === n + 1,
      `got ${rows.length}`);
    check(`exactly ${n} rows decorated`, decoratedRows(env.rowsEl).length === n);
    check('row past playlist end is not decorated', !rows[n].querySelector('.info-btn'));
    let okOrder = true, okHref = true, okDl = true, okAria = true;
    for (let i = 0; i < n; i++) {
      const row = rows[i];
      if (row.children[1] && row.children[1].className !== 'info-btn') okOrder = false;
      if (row.children[2] && row.children[2].className !== 'dl-btn') okOrder = false;
      const dl = row.querySelector('.dl-btn');
      if (dl && dl.getAttribute('href') !== playlist[i].src) okHref = false;
      if (dl && dl.getAttribute('download') !== expectedDlName(playlist[i])) {
        okDl = false; console.log(`    row ${i} download=${dl && dl.getAttribute('download')}`);
      }
      if (dl && dl.getAttribute('aria-label') !== 'Download MP3') okAria = false;
      const ib = row.querySelector('.info-btn');
      if (ib && ib.getAttribute('aria-label') !== 'Musical influences and lyrics') okAria = false;
    }
    check('buttons appended after button.track, in order info→dl', okOrder);
    check('dl href === entry.src on all rows', okHref);
    check('download filename "Title — A × B.mp3" on all rows', okDl);
    check('aria-labels set (Musical influences / Download MP3)', okAria);
    if (!page.real) {
      const firstDl = rows[0].querySelector('.dl-btn').getAttribute('download');
      check('download name sample looks right',
        firstDl === 'Hack The Mainframe — The Stupendium × Dale Chase, Dual Core, Adam WarRock, YTCracker.mp3',
        firstDl);
    }

    /* ---- E. observer re-decorates a wholesale rebuild, no duplicates ---- */
    console.log('\nE. MutationObserver re-decoration');
    const obs = env.obs();
    check('observer was created on #rows', !!obs);
    env.rowsEl.children.length = 0;
    playlist.forEach((e) => env.rowsEl.appendChild(makeRow(e.cover || './assets/covers/x.png')));
    obs.cb([], obs);  // what the observer would do after replaceChildren()
    check(`all ${n} rows re-decorated after rebuild`, decoratedRows(env.rowsEl).length === n);
    obs.cb([], obs);  // second fire: must not duplicate
    const dup = env.rowsEl.querySelectorAll('.row').some(
      (r) => r.querySelectorAll('.info-btn').length !== 1 || r.querySelectorAll('.dl-btn').length !== 1);
    check('no duplicate buttons after second observer fire', !dup);

    /* ---- F. dialog open / content / backdrop close ---- */
    console.log('\nF. info dialog');
    const t0 = infoDoc.tracks[0];
    const e0 = playlist[0];
    const ib = env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn');
    ib.dispatch('click', {});
    const dlg = env.doc.body.querySelector('#track-info');
    check('dialog #track-info appended to body', !!dlg);
    check('dialog opened (showModal)', dlg && dlg.open === true);
    const html = dlg ? dlg.innerHTML : '';
    check('title in dialog', html.includes(esc(t0.title || e0.title)), t0.title);
    check('artist line in dialog', html.includes(esc(e0.artist)));
    const d = (() => {
      const sec = t0.duration_sec;
      if (typeof sec !== 'number' || !isFinite(sec) || sec < 0) return '';
      const s = Math.round(sec);
      return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    })();
    if (d) check(`duration chip (${d})`, html.includes(d));
    if (t0.seed != null) check('seed chip', html.includes('seed ' + t0.seed));
    if (t0.steps != null) check('steps chip', html.includes(t0.steps + ' steps'));
    const artists = Array.isArray(t0.artists) ? t0.artists : [];
    for (const a of artists) {
      if (a.name) check(`artist name block (${a.name})`, html.includes(esc(a.name)));
      if (a.style) check(`style rendered (${a.name})`, html.includes(esc(a.style)));
      for (const m of a.members || []) {
        const mn = m.name || m.artist;
        if (mn) check(`compound credit member rendered (${mn})`, html.includes(esc(mn)));
      }
    }
    const wantLinks = [];
    for (const a of artists) {
      for (const v of Object.values(a.links || {})) if (v) wantLinks.push(v);
      for (const m of a.members || [])
        for (const v of Object.values(m.links || {})) if (v) wantLinks.push(v);
    }
    check(`${wantLinks.length} attribution link(s) rendered`,
      wantLinks.length > 0 && wantLinks.every((u) => html.includes(esc(u))));
    check('about rendered', html.includes('ti-about'));
    const firstLyricLine = String(t0.lyrics || '').trim().split('\n')[0];
    if (firstLyricLine)
      check('lyrics in <details> pre',
        html.includes('<details class="ti-lyrics">') && html.includes(esc(firstLyricLine)));
    check('download link in dialog', html.includes('ti-dl') && html.includes(esc(e0.src)));
    check('no RADIO_DESK here → no desk link', !html.includes('Open in fusion desk'));
    dlg.dispatch('click', { target: dlg });  // backdrop
    check('backdrop click closes dialog', dlg.open === false);

    /* close button: a bare data-ti-close attribute (value "") must still match —
       getAttribute() returns "" which is falsy, hasAttribute() is the real test */
    ib.dispatch('click', {});
    check('dialog reopened for close-button test', dlg.open === true);
    const closeBtn = { parentNode: dlg, hasAttribute: (k) => k === 'data-ti-close',
      getAttribute: (k) => (k === 'data-ti-close' ? '' : null) };
    dlg.dispatch('click', { target: closeBtn });
    check('close button click closes dialog', dlg.open === false);

    /* the svg path inside the button (pointer-events:none makes the button the
       target in a real browser, but walk up from a nested target too) */
    ib.dispatch('click', {});
    const pathNode = { parentNode: closeBtn, hasAttribute: () => false, getAttribute: () => null };
    dlg.dispatch('click', { target: pathNode });
    check('close via nested svg target closes dialog', dlg.open === false);
  }

  /* ---- C. ?local mode: no decoration at all ---- */
  console.log('\nC. ?local mode');
  {
    const env = freshEnv({ playlist, jsonInfo: infoDoc, search: '?local' });
    await sleep(30);
    check('no buttons in ?local mode', decoratedRows(env.rowsEl).length === 0);
    check('no dialog created', !env.doc.body.querySelector('#track-info'));
  }

  /* ---- D. blob: cover rows skipped ---- */
  console.log('\nD. blob: cover rows');
  {
    const env = freshEnv({ playlist, jsonInfo: infoDoc, buildRows: false });
    env.rowsEl.appendChild(makeRow('blob:null/abc-123'));  // row 0: local file
    playlist.slice(1).forEach((e) => env.rowsEl.appendChild(makeRow(e.cover || './assets/covers/x.png')));
    await sleep(30);
    const rows = env.rowsEl.querySelectorAll('.row');
    check('blob: row skipped', !rows[0].querySelector('.info-btn'));
    check(`other ${n - 1} rows still decorated`, decoratedRows(env.rowsEl).length === n - 1);
  }

  /* ---- G. escaping ---- */
  console.log('\nG. HTML escaping');
  {
    const evil = {
      title: 'Tom & "Jerry" <b onerror=x>',
      artist: 'A < B',
      src: './tracks/t%201.mp3',
      cover: './assets/covers/e.png'
    };
    const evilInfo = {
      generated: 1,
      tracks: [{
        src: 'tracks/t 1.mp3', job_id: 'j1', title: evil.title, lead: 'a',
        duration_sec: 65, seed: 1, steps: 3, caption: '', lyrics: 'line & "quote" <tag>',
        artists: [{
          name: 'A < B', role: 'a', style: 'x & y',
          about: 'about <img src=onerror>',
          links: { homepage: 'http://x?a=1&b=2', evil: 'javascript:alert(1)' }, members: []
        }]
      }]
    };
    const env = freshEnv({ playlist: [evil], jsonInfo: evilInfo });
    await sleep(30);
    env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
    const html = env.doc.body.querySelector('#track-info').innerHTML;
    check('title escaped', html.includes(esc(evil.title)));
    check('no raw <b onerror injection', !html.includes('<b onerror'));
    check('no raw <img src=onerror injection', !html.includes('<img src=onerror'));
    check('lyrics escaped', html.includes(esc('line & "quote" <tag>')));
    check('link href ampersand escaped', html.includes('href="http://x?a=1&amp;b=2"'));
    check('style escaped', html.includes(esc('x & y')));
    check('javascript: link value is not rendered as a link',
      !html.includes('href="javascript:'));
  }

  /* ---- H. missing JSON bails silently ---- */
  console.log('\nH. missing radio-info.json');
  {
    const env = freshEnv({ playlist, jsonInfo: null, failFetch: true });
    await sleep(30);
    check('no buttons when JSON fetch fails', decoratedRows(env.rowsEl).length === 0);
    check('no dialog, no throw (module bailed silently)',
      !env.doc.body.querySelector('#track-info'));
  }

  /* ---- H2. radio-info 404 error body is cancelled (no pending fetch) ---- */
  console.log('\nH2. radio-info error body handling');
  {
    const env = freshEnv({ playlist, jsonInfo: null, infoStatus: 404 });
    await sleep(30);
    check('radio-info 404 response body cancelled/consumed', env.infoCancelled() === 1,
      'cancelled=' + env.infoCancelled());
    check('404 player still wires rows observer / no buttons', decoratedRows(env.rowsEl).length === 0);
  }

  /* ---- H3. failed info refresh must not pin lastMissing (retry on next pass) ---- */
  console.log('\nH3. failed info refresh retries on the next decorateRows');
  {
    /* First load succeeds with an EMPTY info map (so the row src is missing);
       the refresh fetch then fails. Without the lastMissing reset in the
       maybeRefreshInfo catch path, the next decorateRows pass with the same
       missing sig would see sig === lastMissing and never retry (the 2026-12-30
       code-audit finding), leaving affordances absent until page reload. */
    const plH3 = [{ title: 'H3 Track', artist: 'X', src: './tracks/h3.mp3', duration: 5 }];
    const env = freshEnv({ playlist: plH3, jsonInfo: { tracks: [] } });
    let refreshCalls = 0;
    const goodInfo = { tracks: [
      { src: 'tracks/h3.mp3', job_id: 'jobh3', title: 'H3 Track', duration_sec: 5,
        seed: 1, steps: 4, lyrics: 'h3 line',
        artists: [{ name: 'X', role: 'a', style: 'H3 style', about: 'H3 about',
                    links: { homepage: 'https://x.example/' }, members: [] }] },
    ] };
    /* The initial load fetch already went through the makeInfoFetch stub set
       up in freshEnv; every fetch after this line uses the stateful stub: the
       first (refresh) attempt fails, later ones succeed. */
    global.fetch = async (url) => {
      if (url !== './radio-info.json') throw new Error('unexpected fetch ' + url);
      refreshCalls += 1;
      if (refreshCalls === 1) throw new Error('offline');
      return { ok: true, json: async () => goodInfo };
    };
    await sleep(30);
    check('failed refresh leaves rows undecorated after exactly one refresh attempt',
      decoratedRows(env.rowsEl).length === 0 && refreshCalls === 1,
      'calls=' + refreshCalls);
    /* A rows change with the SAME missing sig must retry. The appended row
       has no playlist entry, so the missing set does not change. */
    env.rowsEl.appendChild(makeRow('./assets/covers/x.png'));
    const oH3 = env.obs();
    oH3.cb([], oH3);
    await sleep(40);
    check('next decorateRows pass retries the failed refresh and decorates',
      refreshCalls === 2 && decoratedRows(env.rowsEl).length === 1,
      'calls=' + refreshCalls + ' rows=' + decoratedRows(env.rowsEl).length);
  }

  /* ---- I. RADIO_DESK link ---- */
  console.log('\nI. RADIO_DESK "open in fusion desk" link');
  {
    const top = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true });
    await sleep(30);
    top.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
    const topHtml = top.doc.body.querySelector('#track-info').innerHTML;
    check('RADIO_DESK top-level (public/static copy) → no desk link',
      !topHtml.includes('Open in fusion desk'));
    check('RADIO_DESK but not embedded → still no manage-mode slot',
      !top.doc.body.querySelector('#desk-add'));
    const emb = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true, embedded: true });
    await sleep(30);
    emb.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
    const html = emb.doc.body.querySelector('#track-info').innerHTML;
    const jobId = infoDoc.tracks[0].job_id;
    check('desk link present when framed desk embed has RADIO_DESK',
      html.includes('Open in fusion desk') && html.includes('/?job=' + encodeURIComponent(jobId)), jobId);
  }

  /* ---- I2. embed.js: framed public player stays listen-only ---- */
  console.log('\nI2. embed.js framed public player is listen-only');
  {
    const embedSrc = fs.readFileSync(__dirname + '/assets/embed.js', 'utf8');
    const seen = [];
    const win = { self: {}, top: {} };
    const doc = { documentElement: { classList: { add(c) { seen.push(c); } } } };
    new Function('window', 'document', embedSrc)(win, doc);
    check('embed.js adds the embedded class when framed', seen.includes('embedded'));
    check('embed.js never sets RADIO_DESK', !Object.prototype.hasOwnProperty.call(win, 'RADIO_DESK'));
    const env = freshEnv({ playlist, jsonInfo: infoDoc, embedded: true });
    await sleep(30);
    check('framed public embed: no desk-add / drag / rm chrome',
      !env.doc.body.querySelector('#desk-add')
      && !(env.doc.documentElement.className || '').includes('desk-manage')
      && env.rowsEl.querySelectorAll('.rm-btn').length === 0
      && env.rowsEl.querySelectorAll('.drag-btn').length === 0);
    check('framed public embed keeps info + download buttons',
      env.rowsEl.querySelectorAll('.info-btn').length === n
      && env.rowsEl.querySelectorAll('.dl-btn').length === n);
    env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
    const html = env.doc.body.querySelector('#track-info').innerHTML;
    check('framed public embed has no Open in fusion desk link',
      !html.includes('Open in fusion desk'));
  }

  /* ---- J. manage mode: embedded in the desk's Radio tab iframe ---- */
  console.log('\nJ. manage mode (embedded + RADIO_DESK, not ?local)');
  {
    const posted = [];
    const parent = { postMessage: (m, o) => posted.push({ m, o }) };
    const env = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true, embedded: true, parent });
    await sleep(30);
    check('html.desk-manage added to documentElement',
      (env.doc.documentElement.className || '').split(/\s+/).includes('desk-manage'));
    const slot = env.doc.body.querySelector('#desk-add');
    check('#desk-add slot rendered', !!slot);
    const addBtn = env.doc.body.querySelector('#desk-add-btn');
    check('#desk-add-btn uses the page sprite + label',
      !!addBtn && addBtn.innerHTML.includes('<use href="#i-plus"/>')
      && addBtn.innerHTML.includes('Add from library')
      && addBtn.getAttribute('type') === 'button');
    check('empty copy hidden when the playlist is non-empty',
      !!env.doc.body.querySelector('#desk-add-empty')
      && env.doc.body.querySelector('#desk-add-empty').hidden === true);
    check('slot lives outside #rows (sibling after it, survives replaceChildren)',
      slot && slot.parentNode === env.rowsEl.parentNode && env.rowsEl.nextSibling === slot);
    let okRm = true;
    for (let i = 0; i < n; i++) {
      const row = env.rowsEl.querySelectorAll('.row')[i];
      const rm = row.querySelector('.rm-btn');
      if (!rm || row.children[4] !== rm || rm.getAttribute('aria-label') !== 'Remove from player') {
        okRm = false; console.log('    row ' + i + ' rm order: ' + row.children.map((c) => c.className).join(','));
      }
    }
    check(`rm-btn on all ${n} rows, in order track,grip,info,dl,rm`, okRm);
    slot.dispatch('click', {});
    check('slot click posts airadio:browseLibrary to the parent',
      posted.length === 1 && posted[0].m.type === 'airadio:browseLibrary');
    env.rowsEl.querySelectorAll('.row')[0].querySelector('.rm-btn').dispatch('click', {});
    check('rm-btn click posts airadio:removeTrack with the row job_id',
      posted.length === 2 && posted[1].m.type === 'airadio:removeTrack'
      && posted[1].m.id === infoDoc.tracks[0].job_id);
  }

  /* ---- K. manage mode stays off where it must: top-level or ?local ---- */
  console.log('\nK. manage mode off (not embedded / ?local)');
  {
    const env = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true });  // self === top
    await sleep(30);
    check('top-level page: no slot, no desk-manage class',
      !env.doc.body.querySelector('#desk-add')
      && !(env.doc.documentElement.className || '').includes('desk-manage'));
    const r1 = env.rowsEl.querySelectorAll('.row')[1];
    check('top-level page: rows keep exactly track+info+dl (no rm)',
      r1.querySelectorAll('button').length + r1.querySelectorAll('a').length === 3
      && env.rowsEl.querySelectorAll('.rm-btn').length === 0);
    const env2 = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true,
      embedded: true, search: '?local' });
    await sleep(30);
    check('?local in the desk: no slot, no decoration at all',
      !env2.doc.body.querySelector('#desk-add')
      && !(env2.doc.documentElement.className || '').includes('desk-manage')
      && env2.rowsEl.querySelectorAll('.rm-btn').length === 0
      && env2.rowsEl.querySelectorAll('.info-btn').length === 0);
    const env3 = freshEnv({ playlist: [], jsonInfo: { tracks: [] },
      radioDesk: true, embedded: true });
    await sleep(30);
    check('empty playlist in the desk: slot rendered, empty copy shown',
      !!env3.doc.body.querySelector('#desk-add')
      && env3.doc.body.querySelector('#desk-add-empty').hidden === false);
    const env4 = freshEnv({ playlist, jsonInfo: infoDoc, inline: true, search: '?local' });
    await sleep(30);
    check('inline + ?local: no slot, no manage chrome',
      !env4.doc.body.querySelector('#desk-add')
      && !(env4.doc.documentElement.className || '').includes('desk-manage')
      && env4.rowsEl.querySelectorAll('.rm-btn').length === 0);
  }

  /* ---- J2. inline mode: the player runs inline in the desk page and every
            manage message routes through window.AIRadio.handle ---- */
  console.log('\nJ2. manage mode (inline: RADIO_INLINE, messages via AIRadio.handle)');
  {
    const jobOf = new Map(infoDoc.tracks.map((t) => [norm(t.src), t.job_id]));
    const orderIds = playlist.map((e) => jobOf.get(norm(e.src)));
    const idOrder = (rowsEl) => rowsEl.querySelectorAll('.row').map((r) => r.dataset.jobId);
    const moved = (from, to, after) => {
      const rest = orderIds.filter((_, i) => i !== from);
      const at = rest.indexOf(orderIds[to]);
      const cut = after ? at + 1 : at;
      return [...rest.slice(0, cut), orderIds[from], ...rest.slice(cut)];
    };
    const stubRects = (rowsEl) => rowsEl.querySelectorAll('.row').forEach((r, i) => {
      r.getBoundingClientRect = () => ({ top: i * 40, bottom: i * 40 + 40, height: 40 });
    });
    /* RADIO_DESK is only needed so the dialog renders the "open in fusion
       desk" link; inline manage mode does not require it. A parent stub is
       installed to prove the postMessage fallback is never taken inline. */
    const posted = [];
    const env = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true, inline: true,
      parent: { postMessage: (m) => posted.push(m) } });
    await sleep(30);
    check('inline: html.desk-manage added without an iframe',
      (env.doc.documentElement.className || '').split(/\s+/).includes('desk-manage'));
    const slot = env.doc.body.querySelector('#desk-add');
    check('inline: #desk-add slot rendered', !!slot);
    const msgs = () => env.window.AIRadio.msgs;
    slot.dispatch('click', {});
    check('inline: slot click routes airadio:browseLibrary through AIRadio.handle',
      msgs().length === 1 && msgs()[0].type === 'airadio:browseLibrary');
    const rows = env.rowsEl.querySelectorAll('.row');
    let okGrip = true, okRm = true;
    rows.forEach((row, i) => {
      if (!row.querySelector('.drag-btn') || row.dataset.jobId !== orderIds[i]) okGrip = false;
      const rm = row.querySelector('.rm-btn');
      if (!rm || row.children[4] !== rm) okRm = false;
    });
    check('inline: all rows carry grip + jobId and rm in order track,grip,info,dl,rm',
      okGrip && okRm);
    rows[0].querySelector('.rm-btn').dispatch('click', {});
    check('inline: rm-btn click routes airadio:removeTrack with the row job_id',
      msgs().length === 2 && msgs()[1].type === 'airadio:removeTrack'
      && msgs()[1].id === infoDoc.tracks[0].job_id);
    /* open-job: open the dialog for a track with a job id, then "click" the
       desk link (the fake DOM stores innerHTML as a string — a stub target
       whose closest() matches .ti-desk is enough to drive the handler) */
    const withJob = rows.find((r) => r.dataset.jobId);
    withJob.querySelector('.info-btn').dispatch('click', {});
    const dlg = env.doc.body.querySelector('#track-info');
    check('inline: dialog open + desk link rendered',
      !!dlg && dlg.open === true && dlg.innerHTML.includes('Open in fusion desk'));
    let prevented = 0;
    dlg.dispatch('click', {
      target: { closest: (sel) => (sel === '.ti-desk' ? { className: 'ti-desk' } : null) },
      preventDefault: () => { prevented++; },
    });
    check('inline: desk link routes airadio:openJob with the job id and closes the dialog',
      msgs().length === 3 && msgs()[2].type === 'airadio:openJob'
      && msgs()[2].id === withJob.dataset.jobId
      && prevented === 1 && dlg.open === false,
      JSON.stringify(msgs()));
    /* reorder: drag row 0 and drop it after row 2 — the ids post in the new
       DOM order through AIRadio.handle */
    stubRects(env.rowsEl);
    const dt = { effectAllowed: '', data: {}, setData(k, v) { this.data[k] = v; } };
    const grip = (i) => rows[i].querySelector('.drag-btn');
    env.rowsEl.dispatch('dragstart', { target: grip(0), dataTransfer: dt });
    check('inline: dragstart routes airadio:dragStart',
      msgs().some((m) => m.type === 'airadio:dragStart'));
    env.rowsEl.dispatch('dragover', { target: rows[2], clientY: 2 * 40 + 35 });
    env.rowsEl.dispatch('drop', { target: rows[2], clientY: 2 * 40 + 35, preventDefault: () => {} });
    const afterDrop = moved(0, 2, true);
    const reorders = msgs().filter((m) => m.type === 'airadio:reorderTracks');
    check('inline: drop routes one airadio:reorderTracks with the new id order',
      reorders.length === 1 && reorders[0].ids.join('\u0001') === afterDrop.join('\u0001')
      && idOrder(env.rowsEl).join('\u0001') === afterDrop.join('\u0001'),
      JSON.stringify(msgs()));
    check('inline: parent.postMessage never used (AIRadio.handle takes every message)',
      posted.length === 0, JSON.stringify(posted));
  }

  /* ---- L. manage-mode drag reorder: grip, DnD sequence, keyboard ---- */
  console.log('\nL. manage-mode drag reorder');
  {
    /* the fixture's job ids, keyed by normalised src — rows are matched through
       norm(src), never assumed to be in playlist order */
    const jobOf = new Map(infoDoc.tracks.map((t) => [norm(t.src), t.job_id]));
    const orderIds = playlist.map((e) => jobOf.get(norm(e.src)));
    const idOrder = (rowsEl) => rowsEl.querySelectorAll('.row').map((r) => r.dataset.jobId);
    const reorders = (msgs) => msgs.filter((m) => m.type === 'airadio:reorderTracks');
    /* the expected DOM order for "row `from` moved next to `to`": pull `from`
       out, then splice it in front of (or after) its new neighbour */
    const moved = (from, to, after) => {
      const rest = orderIds.filter((_, i) => i !== from);
      const at = rest.indexOf(orderIds[to]);
      const cut = after ? at + 1 : at;
      return [...rest.slice(0, cut), orderIds[from], ...rest.slice(cut)];
    };
    const mkEnv = () => {
      const posted = [];
      const env = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true, embedded: true,
        parent: { postMessage: (m) => posted.push(m) } });
      return { env, posted };
    };
    /* geometry stub: row i occupies [i*40, i*40+40) so the dragover midpoint
       math is really exercised (below-mid = drop after, above-mid = drop before) */
    const stubRects = (rowsEl) => rowsEl.querySelectorAll('.row').forEach((r, i) => {
      r.getBoundingClientRect = () => ({ top: i * 40, bottom: i * 40 + 40, height: 40 });
    });

    /* -- handles and row job ids -- */
    const a = mkEnv();
    await sleep(30);
    stubRects(a.env.rowsEl);
    const rows = a.env.rowsEl.querySelectorAll('.row');
    let okGrip = true, okJob = true;
    rows.forEach((row, i) => {
      const g = row.querySelector('.drag-btn');
      const shape = row.children.map((c) => c.className).join(',');
      if (!g || shape !== 'track,drag-btn,info-btn,dl-btn,rm-btn,move-ctl'
          || g.getAttribute('draggable') !== 'true'
          || g.getAttribute('role') !== 'button' || g.getAttribute('tabindex') !== '0'
          || g.getAttribute('aria-label') !== 'Drag to reorder') {
        okGrip = false;
        console.log(`    row ${i} shape=${shape} draggable=${g && g.getAttribute('draggable')}`);
      }
      if (row.dataset.jobId !== orderIds[i]) {
        okJob = false; console.log(`    row ${i} jobId=${row.dataset.jobId} want ${orderIds[i]}`);
      }
    });
    check(`all ${n} rows carry a draggable span.drag-btn role=button at position 2 (track,grip,info,dl,rm,move)`, okGrip);
    check('row.dataset.jobId === that row\u2019s job_id (via norm(src))', okJob);
    check('grip holds a 6-dot SVG',
      rows[0].querySelector('.drag-btn').innerHTML.includes('ti-grip')
      && (rows[0].querySelector('.drag-btn').innerHTML.match(/<circle/g) || []).length === 6);

    /* -- drag row 0 and drop it after row 2 -- */
    const dt = { effectAllowed: '', data: {}, setData(k, v) { this.data[k] = v; } };
    let prevented = 0;
    const noPrevent = () => { prevented++; };
    const grip = (i) => a.env.rowsEl.querySelectorAll('.row')[i].querySelector('.drag-btn');
    a.env.rowsEl.dispatch('dragstart', { target: grip(0), dataTransfer: dt });
    check('dragstart marks the row dragging and sets effectAllowed/setData',
      rows[0].classList.contains('dragging') && dt.effectAllowed === 'move'
      && dt.data['text/plain'] === orderIds[0]);
    a.env.rowsEl.dispatch('dragover', { target: rows[2], clientY: 2 * 40 + 35, preventDefault: noPrevent });
    check('dragover below the midpoint marks drop-after on the target',
      rows[2].classList.contains('drop-after') && !rows[2].classList.contains('drop-before'));
    check('dragover calls preventDefault (else no drop)', prevented === 1);
    check('dragover does not move the DOM', idOrder(a.env.rowsEl).join('\u0001') === orderIds.join('\u0001'));
    a.env.rowsEl.dispatch('drop', { target: rows[2], clientY: 2 * 40 + 35, preventDefault: noPrevent });
    const afterDrop = moved(0, 2, true);   // row 0 dropped after row 2
    check('drop inserted the dragged row after the target',
      idOrder(a.env.rowsEl).join('\u0001') === afterDrop.join('\u0001'), idOrder(a.env.rowsEl).join(','));
    check('drag classes cleared after the drop',
      !rows[0].classList.contains('dragging') && !rows[2].classList.contains('drop-after')
      && !a.env.rowsEl.querySelector('.drop-before') && !a.env.rowsEl.querySelector('.drop-after'));
    check('exactly one airadio:reorderTracks posted, ids in the new DOM order',
      reorders(a.posted).length === 1 && reorders(a.posted)[0].ids.join('\u0001') === afterDrop.join('\u0001'),
      JSON.stringify(a.posted));
    a.env.rowsEl.dispatch('dragend', { target: grip(0) });
    check('dragend after a drop posts no second message', reorders(a.posted).length === 1);

    /* -- dragover above the midpoint marks drop-before -- */
    const b = mkEnv();
    await sleep(30);
    stubRects(b.env.rowsEl);
    const brows = b.env.rowsEl.querySelectorAll('.row');
    b.env.rowsEl.dispatch('dragstart', { target: brows[3].querySelector('.drag-btn') });
    b.env.rowsEl.dispatch('dragover', { target: brows[1], clientY: 1 * 40 + 5 });
    check('dragover above the midpoint marks drop-before (not drop-after)',
      brows[1].classList.contains('drop-before') && !brows[1].classList.contains('drop-after'));
    b.env.rowsEl.dispatch('drop', { target: brows[1], clientY: 1 * 40 + 5 });
    const beforeDrop = moved(3, 1, false);   // row 3 dropped before row 1
    check('drop-before inserts before the target',
      idOrder(b.env.rowsEl).join('\u0001') === beforeDrop.join('\u0001'),
      idOrder(b.env.rowsEl).join(','));

    /* -- dropping a row onto itself: nothing moves, nothing posted -- */
    const c = mkEnv();
    await sleep(30);
    stubRects(c.env.rowsEl);
    const crows = c.env.rowsEl.querySelectorAll('.row');
    c.env.rowsEl.dispatch('dragstart', { target: crows[1].querySelector('.drag-btn') });
    c.env.rowsEl.dispatch('dragover', { target: crows[1], clientY: 1 * 40 + 35 });
    check('dragover over the dragged row marks nothing',
      !crows[1].classList.contains('drop-after') && !crows[1].classList.contains('drop-before'));
    c.env.rowsEl.dispatch('drop', { target: crows[1], clientY: 1 * 40 + 35 });
    c.env.rowsEl.dispatch('dragend', { target: crows[1].querySelector('.drag-btn') });
    check('drop onto itself posts nothing and keeps the order',
      reorders(c.posted).length === 0
      && idOrder(c.env.rowsEl).join('\u0001') === orderIds.join('\u0001'), JSON.stringify(c.posted));

    /* -- dragover then dragend with no drop: nothing posted, marks cleared -- */
    const d = mkEnv();
    await sleep(30);
    stubRects(d.env.rowsEl);
    const drows = d.env.rowsEl.querySelectorAll('.row');
    d.env.rowsEl.dispatch('dragstart', { target: drows[2].querySelector('.drag-btn') });
    d.env.rowsEl.dispatch('dragover', { target: drows[5], clientY: 5 * 40 + 35 });
    check('mid-drag: drop-after marked, dragging set',
      drows[5].classList.contains('drop-after') && drows[2].classList.contains('dragging'));
    d.env.rowsEl.dispatch('dragend', { target: drows[2].querySelector('.drag-btn') });
    check('cancelled drag posts nothing', reorders(d.posted).length === 0);
    check('cancelled drag clears dragging + drop marks',
      !drows[2].classList.contains('dragging') && !d.env.rowsEl.querySelector('.drop-after'));
    check('cancelled drag left the DOM order alone',
      idOrder(d.env.rowsEl).join('\u0001') === orderIds.join('\u0001'));

    /* -- a row whose info entry has no job_id: no grip, no dataset.jobId,
          but info/dl stay (clone the fixture and drop one track's job_id) -- */
    const k = n > 2 ? 2 : 0;
    const noJobDoc = JSON.parse(JSON.stringify(infoDoc));
    delete noJobDoc.tracks[k].job_id;
    const noJobEnv = freshEnv({ playlist, jsonInfo: noJobDoc, radioDesk: true, embedded: true,
      parent: { postMessage: () => {} } });
    await sleep(30);
    const noJobRows = noJobEnv.rowsEl.querySelectorAll('.row');
    const targetRow = noJobRows.find((r) => {
      const dl = r.querySelector('.dl-btn');
      return dl && dl.getAttribute('href') === playlist[k].src;
    });
    check('track without job_id: row keeps .info-btn and .dl-btn',
      !!targetRow && !!targetRow.querySelector('.info-btn') && !!targetRow.querySelector('.dl-btn'));
    check('track without job_id: no .drag-btn and no dataset.jobId',
      !!targetRow && !targetRow.querySelector('.drag-btn') && !targetRow.dataset.jobId);
    check('track without job_id: no .rm-btn',
      !!targetRow && !targetRow.querySelector('.rm-btn'));
    check('the other ' + (n - 1) + ' rows still carry grips',
      noJobRows.filter((r) => r !== targetRow).every((r) => !!r.querySelector('.drag-btn'))
      && noJobRows.filter((r) => !!r.querySelector('.drag-btn')).length === n - 1);

    /* -- length guard: a row we do not own loses its id mid-drag, then the
          drop completes with one fewer id — commitReorder must post nothing -- */
    const g = mkEnv();
    await sleep(30);
    stubRects(g.env.rowsEl);
    const grows = g.env.rowsEl.querySelectorAll('.row');
    g.env.rowsEl.dispatch('dragstart', { target: grows[0].querySelector('.drag-btn'), dataTransfer: dt });
    grows[3].dataset.jobId = '';   // simulate a row the desk does not own
    g.env.rowsEl.dispatch('dragover', { target: grows[2], clientY: 2 * 40 + 35, preventDefault: noPrevent });
    g.env.rowsEl.dispatch('drop', { target: grows[2], clientY: 2 * 40 + 35, preventDefault: noPrevent });
    check('length change mid-drag posts no airadio:reorderTracks',
      reorders(g.posted).length === 0, JSON.stringify(g.posted));
    check('length-change guard leaves no dragging/drop classes behind',
      !grows.some((r) => r.classList.contains('dragging') || r.classList.contains('drop-after')
        || r.classList.contains('drop-before')));

    /* -- keyboard: ArrowDown / ArrowUp bursts coalesce into one reorder -- */
    const e = mkEnv();
    await sleep(30);
    const erows = e.env.rowsEl.querySelectorAll('.row');
    const grip2 = erows[2].querySelector('.drag-btn');
    e.env.rowsEl.dispatch('keydown', { target: grip2, key: 'ArrowDown' });
    e.env.rowsEl.dispatch('keydown', { target: grip2, key: 'ArrowDown' });
    check('rapid ArrowDown burst moves the DOM immediately but posts nothing yet',
      idOrder(e.env.rowsEl)[4] === orderIds[2] && reorders(e.posted).length === 0,
      idOrder(e.env.rowsEl).join(','));
    await sleep(320);
    const burst = orderIds.slice();
    burst.splice(2, 1); burst.splice(4, 0, orderIds[2]);   // row 2 moved two steps down
    check('ArrowDown burst coalesces into one reorder with the final order',
      idOrder(e.env.rowsEl).join('\u0001') === burst.join('\u0001')
      && reorders(e.posted).length === 1 && reorders(e.posted)[0].ids.join('\u0001') === burst.join('\u0001'),
      JSON.stringify(e.posted));
    e.env.rowsEl.dispatch('keydown', { target: e.env.rowsEl.querySelector('.row').querySelector('.drag-btn'), key: 'ArrowUp' });
    await sleep(320);
    check('ArrowUp on the first row is a no-op (posts nothing)',
      reorders(e.posted).length === 1 && idOrder(e.env.rowsEl).join('\u0001') === burst.join('\u0001'));
    e.env.rowsEl.dispatch('keydown', { target: e.env.rowsEl.querySelectorAll('.row')[1].querySelector('.drag-btn'), key: 'ArrowUp' });
    await sleep(320);
    const back = burst.slice();
    [back[0], back[1]] = [back[1], back[0]];
    check('ArrowUp on a grip posts its coalesced reorder after the delay',
      reorders(e.posted).length === 2
      && reorders(e.posted)[1].ids.join('\u0001') === back.join('\u0001'),
      JSON.stringify(e.posted));
    /* pressing arrow then focusing away flushes immediately */
    const eFlush = mkEnv();
    await sleep(30);
    const fgrip = eFlush.env.rowsEl.querySelectorAll('.row')[1].querySelector('.drag-btn');
    eFlush.env.rowsEl.dispatch('keydown', { target: fgrip, key: 'ArrowUp' });
    eFlush.env.rowsEl.dispatch('focusout', {});
    check('focusout flushes a pending keyboard reorder immediately',
      reorders(eFlush.posted).length === 1, JSON.stringify(eFlush.posted));
    /* touch fallback: explicit up/down buttons use the same reorder path */
    const t = mkEnv();
    await sleep(30);
    const trows = t.env.rowsEl.querySelectorAll('.row');
    const tctl = trows[0].querySelector('.move-ctl');
    check('each manage row has move up/down buttons',
      !!tctl && tctl.querySelectorAll('.move-btn').length === 2);
    t.env.rowsEl.dispatch('click', { target: trows[0].querySelector('.move-down'), preventDefault() {} });
    const td = orderIds.slice(); [td[0], td[1]] = [td[1], td[0]];
    check('touch move-down button reorders immediately via one message',
      idOrder(t.env.rowsEl).join('\u0001') === td.join('\u0001')
      && reorders(t.posted).length === 1 && reorders(t.posted)[0].ids.join('\u0001') === td.join('\u0001'),
      JSON.stringify(t.posted));
    t.env.rowsEl.dispatch('click', { target: t.env.rowsEl.querySelector('.row').querySelector('.move-up'), preventDefault() {} });
    await sleep(20);
    check('move-up on the first row is a no-op (no extra message)',
      reorders(t.posted).length === 1);

    /* -- click isolation: move-only affordances must not bubble to a
          row-level activation (code-audit logic_bug) — same stopPropagation
          discipline as the direct .info/.dl/.rm listeners -- */
    const stopMove = { n: 0 };
    t.env.rowsEl.dispatch('click', {
      target: t.env.rowsEl.querySelectorAll('.row')[1].querySelector('.move-down'),
      preventDefault() {},
      stopPropagation() { stopMove.n++; },
    });
    check('move-btn click is isolated from row activation (stopPropagation called)',
      stopMove.n === 1, JSON.stringify(stopMove));
    const stopGrip = { n: 0 };
    t.env.rowsEl.dispatch('click', {
      target: t.env.rowsEl.querySelectorAll('.row')[2].querySelector('.drag-btn'),
      preventDefault() {},
      stopPropagation() { stopGrip.n++; },
    });
    check('grip click is isolated from row activation (stopPropagation called)',
      stopGrip.n === 1, JSON.stringify(stopGrip));
    const stopPass = { n: 0 };
    t.env.rowsEl.dispatch('click', {
      target: t.env.rowsEl.querySelectorAll('.row')[3].querySelector('.track'),
      preventDefault() {},
      stopPropagation() { stopPass.n++; },
    });
    check('ordinary row clicks are left untouched (no stopPropagation)',
      stopPass.n === 0, JSON.stringify(stopPass));

    /* -- no handles outside manage mode -- */
    const plain = freshEnv({ playlist, jsonInfo: infoDoc });  // top-level, no RADIO_DESK
    await sleep(30);
    check('top-level page: no .drag-btn anywhere', plain.rowsEl.querySelectorAll('.drag-btn').length === 0);
    const desk = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true });  // RADIO_DESK, not embedded
    await sleep(30);
    check('RADIO_DESK but top-level: no .drag-btn', desk.rowsEl.querySelectorAll('.drag-btn').length === 0);
    const local = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true, embedded: true, search: '?local' });
    await sleep(30);
    check('?local in the desk: no .drag-btn', local.rowsEl.querySelectorAll('.drag-btn').length === 0);
  }

  /* ---- M. manage-mode drag fixes: desk feedback, drop side, auto-scroll,
            scroll persistence ---- */
  console.log('\nM. manage-mode drag fixes');
  {
    const jobOf = new Map(infoDoc.tracks.map((t) => [norm(t.src), t.job_id]));
    const orderIds = playlist.map((e) => jobOf.get(norm(e.src)));
    const idOrder = (rowsEl) => rowsEl.querySelectorAll('.row').map((r) => r.dataset.jobId);
    const types = (msgs) => msgs.map((m) => m.type);
    const moved = (from, to, after) => {
      const rest = orderIds.filter((_, i) => i !== from);
      const at = rest.indexOf(orderIds[to]);
      const cut = after ? at + 1 : at;
      return [...rest.slice(0, cut), orderIds[from], ...rest.slice(cut)];
    };
    const stubRects = (rowsEl) => rowsEl.querySelectorAll('.row').forEach((r, i) => {
      r.getBoundingClientRect = () => ({ top: i * 40, bottom: i * 40 + 40, height: 40 });
    });
    const mkEnv = (extra = {}) => {
      const posted = [];
      const env = freshEnv(Object.assign({ playlist, jsonInfo: infoDoc, radioDesk: true,
        embedded: true, parent: { postMessage: (m) => posted.push(m) } }, extra));
      return { env, posted };
    };
    const dt = { effectAllowed: '', data: {}, setData(k, v) { this.data[k] = v; } };

    /* -- a. valid drop: dragStart before reorderTracks, one dragEnd -- */
    const a = mkEnv();
    await sleep(30);
    stubRects(a.env.rowsEl);
    const arows = a.env.rowsEl.querySelectorAll('.row');
    a.env.rowsEl.dispatch('dragstart', { target: arows[0].querySelector('.drag-btn'), dataTransfer: dt });
    a.env.rowsEl.dispatch('dragover', { target: arows[2], clientY: 2 * 40 + 35 });
    a.env.rowsEl.dispatch('drop', { target: arows[2], clientY: 2 * 40 + 35 });
    a.env.rowsEl.dispatch('dragend', { target: arows[0].querySelector('.drag-btn') });
    const at = types(a.posted);
    check('valid drop posts exactly one dragStart, one reorderTracks, one dragEnd',
      at.filter((t) => t === 'airadio:dragStart').length === 1
      && at.filter((t) => t === 'airadio:reorderTracks').length === 1
      && at.filter((t) => t === 'airadio:dragEnd').length === 1, JSON.stringify(a.posted));
    check('dragStart is posted before reorderTracks',
      at.indexOf('airadio:dragStart') < at.indexOf('airadio:reorderTracks'));
    check('valid drop still moves the row and posts the new order',
      idOrder(a.env.rowsEl).join('\u0001') === moved(0, 2, true).join('\u0001'),
      idOrder(a.env.rowsEl).join(','));

    /* -- b. cancelled drag: dragstart then dragend, no drop -- */
    const b = mkEnv();
    await sleep(30);
    stubRects(b.env.rowsEl);
    const brows = b.env.rowsEl.querySelectorAll('.row');
    b.env.rowsEl.dispatch('dragstart', { target: brows[2].querySelector('.drag-btn'), dataTransfer: dt });
    b.env.rowsEl.dispatch('dragend', { target: brows[2].querySelector('.drag-btn') });
    const bt = types(b.posted);
    check('cancelled drag posts no reorderTracks',
      !bt.includes('airadio:reorderTracks'), JSON.stringify(b.posted));
    check('cancelled drag posts exactly one dragEnd',
      bt.filter((t) => t === 'airadio:dragEnd').length === 1, JSON.stringify(b.posted));
    check('cancelled drag leaves the DOM order unchanged',
      idOrder(b.env.rowsEl).join('\u0001') === orderIds.join('\u0001'));

    /* -- c. drop outside #rows: the document-level guard preventDefaults -- */
    const c = mkEnv();
    await sleep(30);
    stubRects(c.env.rowsEl);
    const crows = c.env.rowsEl.querySelectorAll('.row');
    c.env.rowsEl.dispatch('dragstart', { target: crows[1].querySelector('.drag-btn'), dataTransfer: dt });
    let cPrevented = 0;
    c.env.doc.dispatch('drop', { preventDefault: () => { cPrevented++; } });
    check('document drop guard calls preventDefault while a drag is active',
      cPrevented === 1, String(cPrevented));
    c.env.rowsEl.dispatch('dragend', { target: crows[1].querySelector('.drag-btn') });
    const ct = types(c.posted);
    check('drop outside #rows posts no reorderTracks',
      !ct.includes('airadio:reorderTracks'), JSON.stringify(c.posted));
    check('drop outside #rows posts exactly one dragEnd',
      ct.filter((t) => t === 'airadio:dragEnd').length === 1, JSON.stringify(c.posted));
    check('drop outside #rows leaves the DOM order unchanged',
      idOrder(c.env.rowsEl).join('\u0001') === orderIds.join('\u0001'));

    /* -- d. the drop side comes from the drop event's clientY, not the last
          dragover's stale flag -- */
    const d = mkEnv();
    await sleep(30);
    stubRects(d.env.rowsEl);
    const drows = d.env.rowsEl.querySelectorAll('.row');
    d.env.rowsEl.dispatch('dragstart', { target: drows[0].querySelector('.drag-btn'), dataTransfer: dt });
    d.env.rowsEl.dispatch('dragover', { target: drows[2], clientY: 2 * 40 + 5 });   // above midpoint
    check('dragover above the midpoint marked drop-before',
      drows[2].classList.contains('drop-before') && !drows[2].classList.contains('drop-after'));
    d.env.rowsEl.dispatch('drop', { target: drows[2], clientY: 2 * 40 + 35 });      // below midpoint
    check('drop below the midpoint lands AFTER the target (side recomputed at drop)',
      idOrder(d.env.rowsEl).join('\u0001') === moved(0, 2, true).join('\u0001'),
      idOrder(d.env.rowsEl).join(','));
    const dd = mkEnv();
    await sleep(30);
    stubRects(dd.env.rowsEl);
    const ddrows = dd.env.rowsEl.querySelectorAll('.row');
    dd.env.rowsEl.dispatch('dragstart', { target: ddrows[0].querySelector('.drag-btn'), dataTransfer: dt });
    dd.env.rowsEl.dispatch('dragover', { target: ddrows[1], clientY: 1 * 40 + 35 }); // below midpoint
    check('dragover below the midpoint marked drop-after',
      ddrows[1].classList.contains('drop-after') && !ddrows[1].classList.contains('drop-before'));
    dd.env.rowsEl.dispatch('drop', { target: ddrows[1], clientY: 1 * 40 + 5 });      // above midpoint
    check('drop above the midpoint lands BEFORE the target (side recomputed at drop)',
      idOrder(dd.env.rowsEl).join('\u0001') === moved(0, 1, false).join('\u0001'),
      idOrder(dd.env.rowsEl).join(','));

    /* -- e. dragover with no row (target = #rows itself) clears the marks -- */
    const e = mkEnv();
    await sleep(30);
    stubRects(e.env.rowsEl);
    const erows = e.env.rowsEl.querySelectorAll('.row');
    e.env.rowsEl.dispatch('dragstart', { target: erows[0].querySelector('.drag-btn'), dataTransfer: dt });
    e.env.rowsEl.dispatch('dragover', { target: erows[3], clientY: 3 * 40 + 35 });
    check('mid-drag: drop-after marked on the target row',
      erows[3].classList.contains('drop-after'));
    e.env.rowsEl.dispatch('dragover', { target: e.env.rowsEl, clientY: 3 * 40 + 35 });
    check('dragover with no row clears drop-before/drop-after marks',
      !e.env.rowsEl.querySelector('.drop-before') && !e.env.rowsEl.querySelector('.drop-after'));

    /* -- f. auto-scroll: dragover near the edges of a scrollable #rows -- */
    const mkScrollEnv = () => {
      const posted = [];
      const env = freshEnv({ playlist, jsonInfo: infoDoc, radioDesk: true, embedded: true,
        parent: { postMessage: (m) => posted.push(m) }, raf: true, innerHeight: 400 });
      const rowsEl = env.rowsEl;
      rowsEl.scrollTop = 0;
      rowsEl.scrollHeight = 1000;
      rowsEl.clientHeight = 400;
      rowsEl.getBoundingClientRect = () => ({ top: 0, bottom: 400, height: 400 });
      stubRects(rowsEl);
      env.window.getComputedStyle = (node) =>
        node === rowsEl ? { overflowY: 'auto' } : { overflowY: 'visible' };
      return { env, posted };
    };
    const fsc = mkScrollEnv();
    await sleep(30);
    const sfsc = fsc.env.rowsEl;
    const srows = sfsc.querySelectorAll('.row');
    sfsc.dispatch('dragstart', { target: srows[0].querySelector('.drag-btn'), dataTransfer: dt });
    sfsc.scrollTop = 200;
    sfsc.dispatch('dragover', { clientY: 10 });
    fsc.env.flushRaf();
    check('dragover in the top edge band scrolls #rows up',
      sfsc.scrollTop < 200, String(sfsc.scrollTop));
    const upTop = sfsc.scrollTop;
    sfsc.dispatch('dragover', { clientY: 390 });
    fsc.env.flushRaf();
    check('dragover in the bottom edge band scrolls #rows down',
      sfsc.scrollTop > upTop, String(sfsc.scrollTop));
    sfsc.scrollTop = 0;
    sfsc.dispatch('dragover', { clientY: 10 });
    fsc.env.flushRaf();
    check('auto-scroll clamps at scrollTop 0 (no negative scroll)',
      sfsc.scrollTop === 0, String(sfsc.scrollTop));
    sfsc.dispatch('dragend', { target: srows[0].querySelector('.drag-btn') });
    const afterEnd = sfsc.scrollTop;
    fsc.env.flushRaf();
    check('pending rAF after dragend does not move #rows',
      sfsc.scrollTop === afterEnd, String(sfsc.scrollTop));

    /* -- g. the document-level dragover feeds the loop outside #rows -- */
    const gsc = mkScrollEnv();
    await sleep(30);
    const sg = gsc.env.rowsEl;
    const sgrows = sg.querySelectorAll('.row');
    sg.dispatch('dragstart', { target: sgrows[0].querySelector('.drag-btn'), dataTransfer: dt });
    sg.scrollTop = 200;
    gsc.env.doc.dispatch('dragover', { clientY: -10, preventDefault() {} });
    gsc.env.flushRaf();
    check('dragover above the window (outer band) scrolls #rows up',
      sg.scrollTop < 200, String(sg.scrollTop));
    sg.dispatch('dragend', { target: sgrows[0].querySelector('.drag-btn') });

    /* -- i. dragend without a drop (Chromium suppresses dragover/drop during
          auto-scroll): the release point resolves the move via
          document.elementFromPoint -- */
    const i1 = mkEnv();
    await sleep(30);
    stubRects(i1.env.rowsEl);
    const i1rows = i1.env.rowsEl.querySelectorAll('.row');
    i1.env.setElementAtPoint(i1rows[2]);
    i1.env.rowsEl.dispatch('dragstart', { target: i1rows[0].querySelector('.drag-btn'), dataTransfer: dt });
    i1.env.rowsEl.dispatch('dragend', { target: i1rows[0].querySelector('.drag-btn'), clientX: 50, clientY: 2 * 40 + 35 });
    const i1t = types(i1.posted);
    check('dragend without a drop lands the row after the elementFromPoint row (below midpoint)',
      idOrder(i1.env.rowsEl).join('\u0001') === moved(0, 2, true).join('\u0001'),
      idOrder(i1.env.rowsEl).join(','));
    check('dragend-resolved move posts exactly one reorderTracks with the new order',
      i1t.filter((t) => t === 'airadio:reorderTracks').length === 1
      && i1.posted.find((m) => m.type === 'airadio:reorderTracks').ids.join('\u0001') === moved(0, 2, true).join('\u0001'),
      JSON.stringify(i1.posted));
    check('dragend-resolved move posts exactly one dragEnd',
      i1t.filter((t) => t === 'airadio:dragEnd').length === 1, JSON.stringify(i1.posted));
    const i2 = mkEnv();
    await sleep(30);
    stubRects(i2.env.rowsEl);
    const i2rows = i2.env.rowsEl.querySelectorAll('.row');
    i2.env.setElementAtPoint(i2rows[2]);
    i2.env.rowsEl.dispatch('dragstart', { target: i2rows[0].querySelector('.drag-btn'), dataTransfer: dt });
    i2.env.rowsEl.dispatch('dragend', { target: i2rows[0].querySelector('.drag-btn'), clientX: 50, clientY: 2 * 40 + 5 });
    check('dragend without a drop lands the row before the elementFromPoint row (above midpoint)',
      idOrder(i2.env.rowsEl).join('\u0001') === moved(0, 2, false).join('\u0001'),
      idOrder(i2.env.rowsEl).join(','));
    const i3 = mkEnv();
    await sleep(30);
    stubRects(i3.env.rowsEl);
    const i3rows = i3.env.rowsEl.querySelectorAll('.row');
    /* elementFromPoint defaults to null: nothing under the release point */
    i3.env.rowsEl.dispatch('dragstart', { target: i3rows[0].querySelector('.drag-btn'), dataTransfer: dt });
    i3.env.rowsEl.dispatch('dragend', { target: i3rows[0].querySelector('.drag-btn'), clientX: 50, clientY: 2 * 40 + 35 });
    const i3t = types(i3.posted);
    check('dragend with nothing under the point leaves the order unchanged',
      !i3t.includes('airadio:reorderTracks')
      && idOrder(i3.env.rowsEl).join('\u0001') === orderIds.join('\u0001'),
      JSON.stringify(i3.posted));
    check('dragend with nothing under the point posts exactly one dragEnd',
      i3t.filter((t) => t === 'airadio:dragEnd').length === 1, JSON.stringify(i3.posted));

    /* -- h. #rows scroll persistence through sessionStorage -- */
    const hEnv = mkEnv({ sessionStorage: {} });
    await sleep(30);
    hEnv.env.rowsEl.scrollTop = 123;
    hEnv.env.rowsEl.dispatch('scroll', {});
    check('scroll on #rows stores the position under airadio.rowsScroll',
      hEnv.env.sessionStorage.getItem('airadio.rowsScroll') === '123',
      String(hEnv.env.sessionStorage.getItem('airadio.rowsScroll')));
    const h2 = mkEnv({ sessionStorage: { 'airadio.rowsScroll': '77' } });
    await sleep(30);
    check('saved #rows scroll position is restored after init',
      h2.env.rowsEl.scrollTop === 77, String(h2.env.rowsEl.scrollTop));
  }

  /* ---- N. queue summary ---- */
  console.log('\nN. queue summary');
  {
    /* the .queue-head the summary lands in: #playlist-heading + our span */
    const mkHead = (env) => {
      const head = el('div'); head.className = 'queue-head';
      const h2 = el('h2'); h2.setAttribute('id', 'playlist-heading'); h2.textContent = 'Playlist';
      head.appendChild(h2);
      env.doc.body.appendChild(head);
      return head;
    };
    const summary = (env) => env.doc.querySelector('#queue-summary');

    /* -- 1. three entries with durations: count + total runtime -- */
    const pl3 = [
      { title: 'A', artist: 'x', src: './a.mp3', duration: 200 },
      { title: 'B', artist: 'x', src: './b.mp3', duration: 100 },
      { title: 'C', artist: 'x', src: './c.mp3', duration: 60 }
    ];
    const s1 = freshEnv({ playlist: pl3, jsonInfo: { tracks: [] } });
    mkHead(s1);
    await sleep(30);
    check('summary: 3 tracks with durations 200+100+60 → "3 tracks · 6:00", visible',
      summary(s1) && summary(s1).textContent === '3 tracks · 6:00'
      && summary(s1).hidden === false,
      summary(s1) ? JSON.stringify(summary(s1).textContent) : 'no span');

    /* -- 4. the sum updates when the playlist changes (rows rebuilt).
          Runs while s1's globals are still current: a later freshEnv() would
          replace global.window/document and the observer callback would act
          on the wrong env. -- */
    s1.window.FUSION_PLAYLIST = pl3.slice(0, 2);   // 200 + 100 = 300 → 5:00
    s1.rowsEl.children.length = 0;
    s1.rowsEl.appendChild(makeRow());
    s1.rowsEl.appendChild(makeRow());
    const obsN = s1.obs();
    obsN.cb([], obsN);   // what the observer would do after replaceChildren()
    check('summary updates after a rows rebuild',
      summary(s1) && summary(s1).textContent === '2 tracks · 5:00',
      summary(s1) && summary(s1).textContent);

    /* -- 2. single track, singular noun -- */
    const s2 = freshEnv({ playlist: [{ title: 'A', artist: 'x', src: './a.mp3', duration: 90 }],
      jsonInfo: { tracks: [] } });
    mkHead(s2);
    await sleep(30);
    check('summary: 1 track duration 90 → "1 track · 1:30"',
      summary(s2) && summary(s2).textContent === '1 track · 1:30',
      summary(s2) && summary(s2).textContent);

    /* -- 3. no durations at all: count only, no runtime suffix -- */
    const s3 = freshEnv({ playlist: [
      { title: 'A', artist: 'x', src: './a.mp3' },
      { title: 'B', artist: 'x', src: './b.mp3' },
      { title: 'C', artist: 'x', src: './c.mp3' }], jsonInfo: { tracks: [] } });
    mkHead(s3);
    await sleep(30);
    check('summary: 3 entries without duration → "3 tracks" (no runtime)',
      summary(s3) && summary(s3).textContent === '3 tracks',
      summary(s3) && summary(s3).textContent);
  }

  /* ---- P. influences pill in the now-playing bar ---- */
  console.log('\nP. influences pill');
  {
    const plP = [
      { title: 'Alpha Track', artist: 'A × B', src: './tracks/p1.mp3', duration: 10 },
      { title: 'Beta Track', artist: 'C × D', src: './tracks/p2.mp3', duration: 12 },
    ];
    const infoP = { tracks: [
      { src: 'tracks/p1.mp3', job_id: 'jobalpha', title: 'Alpha Track', duration_sec: 10,
        seed: 1, steps: 4, lyrics: 'alpha line',
        artists: [{ name: 'A', role: 'a', style: 'Alpha style', about: 'Alpha about',
                    links: { homepage: 'https://a.example/' }, members: [] }] },
      { src: 'tracks/p2.mp3', job_id: 'jobbета', title: 'Beta Track', duration_sec: 12,
        seed: 2, steps: 4, lyrics: 'beta line',
        artists: [{ name: 'C', role: 'a', style: 'Beta style', about: 'Beta about',
                    links: { homepage: 'https://c.example/' }, members: [] }] },
    ] };
    /* 1. hidden until radio-info loads, then visible for the current track */
    const e1 = freshEnv({ playlist: plP, jsonInfo: infoP, audio: true });
    wireInfluenceEnv(e1, plP, 0);
    await sleep(30);
    const b1 = e1.doc.body.querySelector('#influences-btn');
    check('influences pill created with expected label',
      !!b1 && b1.textContent === 'Influences & lyrics');
    check('influences pill visible for a known current track', !!b1 && b1.hidden === false);
    /* 2. click opens the attribution dialog for the current track */
    b1.dispatch('click', { stopPropagation() {} });
    const d1 = e1.doc.body.querySelector('#track-info');
    check('influences click opens track dialog with attribution + lyrics',
      !!d1 && d1.open === true && d1.innerHTML.includes('Alpha style')
      && d1.innerHTML.includes('Alpha about') && d1.innerHTML.includes('alpha line'));
    /* 3. track change + loadstart re-syncs; index/src disagreement rescans by src */
    e1.window.FUSION_PLAYER.current = () => ({
      index: 0, src: plP[1].src, title: 'Beta Track', artist: 'C × D' });
    e1.fireAudio('loadstart');
    check('mismatched current index rescans playlist by src (never reuses old entry)',
      !!b1 && b1.hidden === false);
    b1.dispatch('click', { stopPropagation() {} });
    const d2 = e1.doc.body.querySelector('#track-info');
    check('dialog after src-rescan shows the playing track, not the old entry',
      !!d2 && d2.innerHTML.includes('Beta style') && !d2.innerHTML.includes('Alpha style'));
    /* 4. unknown current track hides the pill */
    e1.window.FUSION_PLAYER.current = () => null;
    e1.fireAudio('loadstart');
    check('influences pill hides when current() is null', !!b1 && b1.hidden === true);
    /* 5. ?local mode never shows the pill */
    const e2 = freshEnv({ playlist: plP, jsonInfo: infoP, audio: true, search: '?local' });
    wireInfluenceEnv(e2, plP, 0);
    await sleep(30);
    const b2 = e2.doc.body.querySelector('#influences-btn');
    check('influences pill hidden in ?local mode', !!b2 && b2.hidden === true);
    /* 6. missing FUSION_PLAYER.current does not throw and stays hidden */
    const e3 = freshEnv({ playlist: plP, jsonInfo: infoP, audio: true });
    wireInfluenceEnv(e3, plP, 0);
    delete e3.window.FUSION_PLAYER;
    await sleep(30);
    const b3 = e3.doc.body.querySelector('#influences-btn');
    check('influences pill hidden without FUSION_PLAYER (no throw)', !!b3 && b3.hidden === true);
    /* 7. radio-info fetch failure still wires the rows observer; a later
       playlist change triggers a refetch and decoration without a reload */
    const e4 = freshEnv({ playlist: plP.slice(0, 1), jsonInfo: infoP, audio: true,
      failFetch: true, buildRows: false });
    await sleep(30);
    check('failed radio-info fetch still wires the rows observer',
      e4.obs() && typeof e4.obs().cb === 'function');
    global.fetch = async (url) => ({ ok: true, json: async () => infoP });
    e4.rowsEl.appendChild(makeRow('./assets/covers/x.png'));
    const o4 = e4.obs();
    o4.cb([], o4);
    await sleep(40);
    check('later rows change refetches radio-info and decorates rows',
      decoratedRows(e4.rowsEl).length === 1,
      String(decoratedRows(e4.rowsEl).length));
  }

  /* ---- Q. radio player memory (radio_player_state) ---- */
  console.log('\nQ. radio player state memory');
  {
    const plQ = [
      { title: 'One', artist: 'A', src: './tracks/q1.mp3', duration: 100 },
      { title: 'Two', artist: 'B', src: './tracks/q2.mp3', duration: 200 },
    ];
    const infoQ = { tracks: [] };
    const mkMem = (initial, opts) => {
      const data = Object.assign({}, initial && initial.raw ? {} : {});
      if (initial && initial.raw !== undefined) {
        global.localStorage = {
          getItem: () => initial.raw,
          setItem: () => {},
          removeItem: () => {},
        };
      } else if (initial !== null) {
        const store = initial ? { radio_player_state: JSON.stringify(initial) } : {};
        global.localStorage = {
          getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
          setItem: (k, v) => { store[k] = String(v); },
          removeItem: (k) => { delete store[k]; },
        };
      } else {
        delete global.localStorage;
      }
      const env = freshEnv({ playlist: plQ, jsonInfo: infoQ, audio: true, ...(opts || {}) });
      const vol = el('input'); vol.setAttribute('id', 'volume');
      vol.value = '0.75';
      const mute = el('button'); mute.setAttribute('id', 'mute');
      mute.setAttribute('aria-label', 'Mute');
      let muted = false;
      mute.click = () => {
        if (Number(vol.value) === 0) { vol.value = '0.75'; muted = false; }
        else muted = !muted;
        mute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
        mute.dispatch('click');
      };
      vol.oninput = () => {
        if (Number(vol.value) === 0) mute.setAttribute('aria-label', 'Unmute');
        else if (!muted) mute.setAttribute('aria-label', 'Mute');
      };
      env.doc.body.appendChild(vol);
      env.doc.body.appendChild(mute);
      env.window.FUSION_PLAYER = { selected: null, select(i) { this.selected = i; } };
      return { env, vol, mute };
    };
    const savedState = (m) => JSON.parse(global.localStorage.getItem('radio_player_state') || '{}');

    /* 1. volume/mute/last track/per-track position restore, paused */
    const a = mkMem({
      volume: 0.4, muted: true, lastSrc: 'tracks/q2.mp3',
      positions: { 'tracks/q2.mp3': 42 },
    });
    await sleep(30);
    check('saved volume restored to the slider',
      a.vol.value === '0.4', a.vol.value);
    check('saved mute applied after volume (label Unmute)', a.mute.getAttribute('aria-label') === 'Unmute');
    check('saved last track selected without autoplay',
      a.env.window.FUSION_PLAYER.selected === 1
      && a.env.audio && a.env.audio.playCalls === 0,
      JSON.stringify({ sel: a.env.window.FUSION_PLAYER.selected, plays: a.env.audio && a.env.audio.playCalls }));
    /* absolute src normalized to a stable playlist key; metadata seeks paused */
    a.env.audio.setAttribute('src', 'https://radio.example/tracks/q2.mp3');
    a.env.audio.duration = 200; a.env.audio.currentTime = 0;
    a.env.fireAudio('loadstart');
    check('loadstart stores a playlist-relative src key (absolute URL normalized)',
      savedState().lastSrc === 'tracks/q2.mp3', JSON.stringify(savedState()));
    a.env.fireAudio('loadedmetadata');
    check('saved track position restored on loadedmetadata', a.env.audio.currentTime === 42,
      String(a.env.audio.currentTime));
    check('radio memory uses its own key (never radio_playback)',
      global.localStorage.getItem('radio_player_state') !== null
      && global.localStorage.getItem('radio_playback') === null);

    /* 2. saved {volume: 0, muted: true} must not reset to 0.75/unmute */
    const b = mkMem({ volume: 0, muted: true });
    await sleep(30);
    check('saved volume 0 + muted stays volume 0 and muted',
      b.vol.value === '0' && b.mute.getAttribute('aria-label') === 'Unmute',
      JSON.stringify({ v: b.vol.value, l: b.mute.getAttribute('aria-label') }));

    /* 3. muted mid-volume works */
    const c = mkMem({ volume: 0.5, muted: true });
    await sleep(30);
    check('saved volume 0.5 + muted keeps volume and mutes',
      c.vol.value === '0.5' && c.mute.getAttribute('aria-label') === 'Unmute',
      JSON.stringify({ v: c.vol.value, l: c.mute.getAttribute('aria-label') }));

    /* 4. unknown lastSrc is ignored silently */
    const d = mkMem({ volume: 0.6, lastSrc: 'tracks/missing.mp3' });
    await sleep(30);
    check('unknown lastSrc does not select or throw',
      d.env.window.FUSION_PLAYER.selected === null && d.vol.value === '0.6');

    /* 5. corrupt storage falls back silently */
    const e = mkMem({ raw: '{not json' });
    await sleep(30);
    check('corrupt radio_player_state falls back silently', e.vol.value === '0.75');

    /* 6. positions map is capped at 40 and prunes oldest */
    const seed = {};
    for (let i = 0; i < 45; i++) seed['tracks/old' + i + '.mp3'] = i + 1;
    const f = mkMem({ positions: seed });
    await sleep(30);
    f.env.audio.setAttribute('src', './tracks/new.mp3');
    f.env.audio.currentTime = 7;
    f.env.fireAudio('timeupdate');
    const posKeys = Object.keys(savedState().positions || {});
    check('positions map caps at 40 entries',
      posKeys.length === 40 && posKeys.includes('tracks/new.mp3'),
      `len=${posKeys.length}`);

    /* 7. without localStorage the code stays silent */
    const g = mkMem(null);
    await sleep(30);
    check('no localStorage: player memory does not throw', g.vol.value === '0.75');
    delete global.localStorage;
  }

  /* ---- R. shareable track links (?track=<job_id> and dialog share) ---- */
  console.log('\nR. shareable track links');
  {
    const firstId = infoDoc.tracks[0].job_id;
    const secondId = infoDoc.tracks[1].job_id;
    const addError = (env) => {
      const e = el('div'); e.setAttribute('id', 'error'); e.hidden = true;
      env.doc.body.appendChild(e);
      return e;
    };
    /* 1. standalone dialog renders the share action + URL from page origin/path */
    {
      const env = freshEnv({ playlist, jsonInfo: infoDoc });
      await sleep(30);
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const dlg = env.doc.body.querySelector('#track-info');
      const html = dlg ? dlg.innerHTML : '';
      const m = /data-share-url="([^"]*)"/.exec(html);
      const shareUrl = m ? m[1].replace(/&amp;/g, '&') : '';
      check('dialog renders a .ti-share button with Copy link label',
        html.includes('class="ti-share"') && html.includes('data-ti-share')
        && html.includes('<span>Copy link</span>'));
      check('standalone share URL uses the page origin + player path',
        shareUrl === 'https://radio.example/radio/?track=' + encodeURIComponent(firstId),
        shareUrl);
      check('dialog includes the hidden share-link output field',
        html.includes('class="ti-share-out"') && html.includes('aria-label="Track link"')
        && html.includes('class="ti-share-status"'));
    }
    /* 2. standalone URL follows whatever origin/path the page is accessed at */
    {
      const env = freshEnv({ search: '?foo=1', playlist, jsonInfo: infoDoc });
      await sleep(20);
      global.location.href = 'https://other.example/x/radio/index.html?foo=1&track=oldid';
      global.location.origin = 'https://other.example';
      global.location.pathname = '/x/radio/index.html';
      global.location.search = '?foo=1&track=oldid';
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const html = env.doc.body.querySelector('#track-info').innerHTML;
      const m = /data-share-url="([^"]*)"/.exec(html);
      const shareUrl = m ? m[1].replace(/&amp;/g, '&') : '';
      check('share URL is built from the actual page origin/path (never a hardcoded host)',
        shareUrl === 'https://other.example/x/radio/index.html?foo=1&track=' + encodeURIComponent(firstId),
        shareUrl);
      check('existing query params are preserved and ?track replaces the old track',
        shareUrl.includes('foo=1') && !shareUrl.includes('oldid'), shareUrl);
    }
    /* 3. desk-inline uses RADIO_BASE on the current origin (public /radio/) */
    {
      const env = freshEnv({ playlist, jsonInfo: infoDoc, inline: true, radioDesk: true });
      env.window.RADIO_BASE = '/radio/';
      await sleep(20);
      global.location.href = 'https://desk.example/';
      global.location.origin = 'https://desk.example';
      global.location.pathname = '/';
      global.location.search = '';
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const html = env.doc.body.querySelector('#track-info').innerHTML;
      const m = /data-share-url="([^"]*)"/.exec(html);
      const shareUrl = m ? m[1].replace(/&amp;/g, '&') : '';
      check('inline desk share URL targets /radio/ on the current origin (not the desk root)',
        shareUrl === 'https://desk.example/radio/?track=' + encodeURIComponent(firstId),
        shareUrl);
    }
    /* 4. no job_id -> no share affordance */
    {
      const noJob = JSON.parse(JSON.stringify(infoDoc));
      delete noJob.tracks[0].job_id;
      const env = freshEnv({ playlist, jsonInfo: noJob });
      await sleep(30);
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const html = env.doc.body.querySelector('#track-info').innerHTML;
      check('track without job_id has no share button or output field',
        !html.includes('ti-share') && !html.includes('data-ti-share'));
    }
    /* 5. click copies the URL and updates button/status/input */
    {
      const env = freshEnv({ playlist, jsonInfo: infoDoc });
      await sleep(20);
      env.rowsEl.querySelectorAll('.row')[1].querySelector('.info-btn').dispatch('click', {});
      const dlg = env.doc.body.querySelector('#track-info');
      const shareBtn = el('button'); shareBtn.className = 'ti-share';
      const label = el('span'); label.textContent = 'Copy link'; shareBtn.appendChild(label);
      const out = el('div'); out.className = 'ti-share-out'; out.hidden = true;
      out.scrollIntoView = () => { out.scrolled = true; };
      const input = el('input'); input.className = 'ti-share-url'; input.value = '';
      input.select = () => { input.selected = true; };
      input.focus = () => { input.focused = true; };
      const status = el('span'); status.className = 'ti-share-status';
      dlg.querySelector = (sel) => ({
        '.ti-share': shareBtn, '.ti-share-out': out, '.ti-share-url': input,
        '.ti-share-status': status,
      }[sel] || null);
      const savedNav = global.navigator;
      let copied = null;
      Object.defineProperty(global, 'navigator', { configurable: true, writable: true,
        value: { clipboard: { writeText: (t) => { copied = String(t); return Promise.resolve(); } } } });
      try {
        dlg.dispatch('click', {
          target: { closest: (sel) => (sel === '.ti-share' ? shareBtn : null) },
          preventDefault() {},
        });
        await sleep(20);
        const want = 'https://radio.example/radio/?track=' + encodeURIComponent(secondId);
        check('share click copies the generated track URL', copied === want, String(copied));
        check('share click reveals the URL input and sets Copied!/status',
          out.hidden === false && input.value === want && label.textContent === 'Copied!'
          && status.textContent === 'Link copied' && shareBtn.getAttribute('data-copied') === '1'
          && out.scrolled === true,
          JSON.stringify({ hidden: out.hidden, v: input.value, label: label.textContent, st: status.textContent }));
      } finally {
        Object.defineProperty(global, 'navigator', { configurable: true, writable: true, value: savedNav });
      }
    }
    /* 6. clipboard failure falls back to visible selectable URL (no clipboard API) */
    {
      const env = freshEnv({ playlist, jsonInfo: infoDoc });
      await sleep(20);
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const dlg = env.doc.body.querySelector('#track-info');
      const shareBtn = el('button'); shareBtn.className = 'ti-share';
      const label = el('span'); label.textContent = 'Copy link'; shareBtn.appendChild(label);
      const out = el('div'); out.className = 'ti-share-out'; out.hidden = true;
      const input = el('input'); input.className = 'ti-share-url'; input.value = '';
      input.select = () => { input.selected = true; };
      input.focus = () => { input.focused = true; };
      const status = el('span'); status.className = 'ti-share-status';
      dlg.querySelector = (sel) => ({
        '.ti-share': shareBtn, '.ti-share-out': out, '.ti-share-url': input,
        '.ti-share-status': status,
      }[sel] || null);
      const savedNav = global.navigator;
      Object.defineProperty(global, 'navigator', { configurable: true, writable: true, value: {} });
      try {
        dlg.dispatch('click', {
          target: { closest: (sel) => (sel === '.ti-share' ? shareBtn : null) },
          preventDefault() {},
        });
        await sleep(20);
        const want = 'https://radio.example/radio/?track=' + encodeURIComponent(firstId);
        check('no clipboard API -> fallback failure is handled without throwing',
          input.value === want && label.textContent === 'Copy link'
          && status.textContent.includes('Copy failed') && input.focused === true
          && input.selected === true && shareBtn.getAttribute('data-copied') === '0',
          JSON.stringify({ v: input.value, l: label.textContent, s: status.textContent }));
        check('failure still shows the selectable share URL field', out.hidden === false);
      } finally {
        Object.defineProperty(global, 'navigator', { configurable: true, writable: true, value: savedNav });
      }
    }
    /* 7. legacy execCommand fallback succeeds when clipboard API is unavailable */
    {
      const env = freshEnv({ playlist, jsonInfo: infoDoc });
      await sleep(20);
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const dlg = env.doc.body.querySelector('#track-info');
      const shareBtn = el('button'); shareBtn.className = 'ti-share';
      const label = el('span'); label.textContent = 'Copy link'; shareBtn.appendChild(label);
      const out = el('div'); out.className = 'ti-share-out'; out.hidden = true;
      const input = el('input'); input.className = 'ti-share-url'; input.value = '';
      input.select = () => { input.selected = true; };
      input.focus = () => {};
      const status = el('span'); status.className = 'ti-share-status';
      dlg.querySelector = (sel) => ({
        '.ti-share': shareBtn, '.ti-share-out': out, '.ti-share-url': input,
        '.ti-share-status': status,
      }[sel] || null);
      const savedNav = global.navigator;
      Object.defineProperty(global, 'navigator', { configurable: true, writable: true, value: {} });
      let copiedText = null, execCalls = 0;
      env.doc.execCommand = (cmd) => { execCalls++; return cmd === 'copy'; };
      const origCreate = env.doc.createElement;
      env.doc.createElement = (tag) => {
        const n = origCreate(tag);
        if (String(tag).toLowerCase() === 'textarea') n.select = () => { copiedText = n.value; };
        return n;
      };
      try {
        dlg.dispatch('click', {
          target: { closest: (sel) => (sel === '.ti-share' ? shareBtn : null) },
          preventDefault() {},
        });
        await sleep(20);
        check('clipboard API unavailable -> execCommand fallback copies the URL',
          execCalls === 1 && copiedText === 'https://radio.example/radio/?track=' + encodeURIComponent(firstId)
          && label.textContent === 'Copied!');
      } finally {
        Object.defineProperty(global, 'navigator', { configurable: true, writable: true, value: savedNav });
      }
    }
    /* 8. special job ids are URL-encoded and still resolve via ?track= */
    {
      const specialId = 'job/with?chars&x=1';
      const special = JSON.parse(JSON.stringify(infoDoc));
      special.tracks[0].job_id = specialId;
      const env = freshEnv({ playlist, jsonInfo: special });
      await sleep(20);
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const html = env.doc.body.querySelector('#track-info').innerHTML;
      const m = /data-share-url="([^"]*)"/.exec(html);
      const href = m ? m[1].replace(/&amp;/g, '&') : '';
      check('job ids with URL-significant chars are percent-encoded in share links',
        href === 'https://radio.example/radio/?track=' + encodeURIComponent(specialId), href);
    }
    /* 9. ?track=<job_id> selects by stable job_id and attempts play */
    {
      const env = freshEnv({ search: '?track=' + encodeURIComponent(secondId),
        playlist, jsonInfo: infoDoc, audio: true });
      const err = addError(env);
      let selected = -1, playClicks = 0;
      env.window.FUSION_PLAYER = { select(i) { selected = i; }, current() { return null; } };
      const pb = el('button'); pb.className = 'play'; pb.click = () => { playClicks++; };
      env.doc.body.appendChild(pb);
      await sleep(30);
      check('?track selects the playlist entry whose radio-info job_id matches',
        selected === 1, String(selected));
      check('?track attempts play through the player .play control',
        playClicks === 1, String(playClicks));
      check('?track with a valid id shows no error prompt', err.hidden === true);
    }
    /* 10. blocked autoplay falls back to a visible Press Play prompt */
    {
      const env = freshEnv({ search: '?track=' + encodeURIComponent(firstId),
        playlist, jsonInfo: infoDoc, audio: true });
      const err = addError(env);
      let selected = -1;
      env.window.FUSION_PLAYER = { select(i) { selected = i; }, current() { return null; } };
      env.audio.play = () => Promise.reject(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }));
      await sleep(30);
      check('blocked autoplay still selects the requested track', selected === 0, String(selected));
      check('blocked autoplay shows a visible Press Play prompt',
        err.hidden === false && /Press Play/.test(err.textContent), JSON.stringify(err.textContent));
    }
    /* 11. unknown/deleted job id is handled with a visible message, no throw */
    {
      const env = freshEnv({ search: '?track=deleted-job-id',
        playlist, jsonInfo: infoDoc, audio: true });
      const err = addError(env);
      let selected = -1;
      env.window.FUSION_PLAYER = { select(i) { selected = i; }, current() { return null; } };
      await sleep(30);
      check('unknown ?track does not select a track', selected === -1, String(selected));
      check('unknown ?track shows a visible unavailable message',
        err.hidden === false && /no longer available/.test(err.textContent), JSON.stringify(err.textContent));
    }
    /* 12. missing radio-info with ?track is handled, not a crash */
    {
      const env = freshEnv({ search: '?track=' + encodeURIComponent(firstId),
        playlist, jsonInfo: null, failFetch: true });
      const err = addError(env);
      await sleep(30);
      check('?track with missing radio-info shows unavailable instead of throwing',
        err.hidden === false && /no longer available/.test(err.textContent), JSON.stringify(err.textContent));
    }
    /* 13. ?local mode ignores ?track and keeps local player behavior */
    {
      const env = freshEnv({ search: '?local&track=' + encodeURIComponent(firstId),
        playlist, jsonInfo: infoDoc, audio: true });
      const err = addError(env);
      let selected = -1;
      env.window.FUSION_PLAYER = { select(i) { selected = i; }, current() { return null; } };
      await sleep(30);
      check('?local ignores ?track (no selection, no error, no decoration)',
        selected === -1 && err.hidden === true
        && env.rowsEl.querySelectorAll('.info-btn').length === 0
        && env.rowsEl.querySelectorAll('.dl-btn').length === 0);
    }
    /* 14. framed embed keeps share link support (listen-only) */
    {
      const env = freshEnv({ embedded: true, playlist, jsonInfo: infoDoc });
      await sleep(30);
      env.rowsEl.querySelectorAll('.row')[0].querySelector('.info-btn').dispatch('click', {});
      const html = env.doc.body.querySelector('#track-info').innerHTML;
      check('framed embed dialog still exposes the share link action',
        html.includes('data-ti-share') && html.includes('?track=' + encodeURIComponent(firstId)));
      check('framed embed remains listen-only (no desk-add/rm chrome)',
        !env.doc.body.querySelector('#desk-add')
        && env.rowsEl.querySelectorAll('.rm-btn').length === 0);
    }
  }

  /* ---- S. loading/buffering indicator in the now-playing bar ---- */
  console.log('\nS. loading/buffering indicator');
  {
    const plS = [
      { title: 'Load Track', artist: 'A × B', src: './tracks/s1.mp3', duration: 10 },
      { title: 'Next Track', artist: 'C × D', src: './tracks/s2.mp3', duration: 12 },
    ];
    const infoS = { tracks: [
      { src: 'tracks/s1.mp3', job_id: 'jobs1', title: 'Load Track', duration_sec: 10,
        artists: [{ name: 'A', role: 'a', style: 's', about: '', links: {}, members: [] }] },
      { src: 'tracks/s2.mp3', job_id: 'jobs2', title: 'Next Track', duration_sec: 12,
        artists: [{ name: 'C', role: 'a', style: 's', about: '', links: {}, members: [] }] },
    ] };
    const mkLoadEnv = () => {
      const env = freshEnv({ playlist: plS, jsonInfo: infoS, audio: true });
      const w = wireInfluenceEnv(env, plS, 0);
      return { env, w };
    };
    const textOf = (ind) => {
      const t = ind && ind.querySelector('.radio-loading-text');
      return t ? t.textContent : '';
    };

    /* 1. the indicator exists inside .current .copy and is hidden initially */
    const a = mkLoadEnv();
    await sleep(30);
    const ind = a.w.copy.querySelector('.radio-loading');
    check('loading indicator created inside .current .copy, hidden initially',
      !!ind && ind.hidden === true);
    check('indicator is a polite status live region',
      !!ind && ind.getAttribute('role') === 'status'
      && ind.getAttribute('aria-live') === 'polite');

    /* 2. slow play(): the play event with readyState < HAVE_FUTURE_DATA
       shows at once, before any data arrives */
    a.env.audio.paused = false;
    a.env.audio.readyState = 1; /* HAVE_METADATA */
    a.env.audio.currentTime = 0;
    a.env.fireAudio('play');
    check('play with readyState < 3 shows "Loading…"',
      ind.hidden === false && textOf(ind) === 'Loading\u2026', textOf(ind));

    /* 3. data ready: canplay hides; playing hides and marks the track started */
    a.env.audio.readyState = 3;
    a.env.fireAudio('canplay');
    check('canplay hides the indicator', ind.hidden === true);
    a.env.fireAudio('playing');
    check('playing hides the indicator', ind.hidden === true);

    /* 4. mid-play stall: waiting/stalled while not paused show "Buffering…";
       recovery and an explicit pause hide it again */
    a.env.audio.currentTime = 42;
    a.env.audio.paused = false;
    a.env.fireAudio('waiting');
    check('mid-play waiting shows "Buffering…"',
      ind.hidden === false && textOf(ind) === 'Buffering\u2026', textOf(ind));
    a.env.fireAudio('canplay');
    check('canplay after a stall hides the indicator', ind.hidden === true);
    a.env.fireAudio('stalled');
    check('stalled while playing shows the indicator again', ind.hidden === false);
    a.env.audio.paused = true;
    a.env.fireAudio('pause');
    check('pause while loading hides the indicator', ind.hidden === true);

    /* 5. a legitimately paused/selected track stays hidden */
    const b = mkLoadEnv();
    await sleep(30);
    const indB = b.w.copy.querySelector('.radio-loading');
    b.env.audio.paused = true;
    b.env.audio.setAttribute('src', './tracks/s1.mp3');
    b.env.fireAudio('loadstart');
    check('paused track selection (loadstart while paused) stays hidden',
      !!indB && indB.hidden === true);
    b.env.audio.paused = false;
    b.env.audio.currentTime = 0;
    b.env.fireAudio('loadstart');
    check('loadstart while playback is starting shows "Loading…"',
      indB.hidden === false && textOf(indB) === 'Loading\u2026', textOf(indB));

    /* 6. source change resets the started flag: the new track is Loading…
       even though the previous one had reached 'playing' */
    b.env.fireAudio('playing');
    b.env.audio.currentTime = 90;
    b.env.audio.paused = false;
    b.env.audio.currentTime = 0;
    b.env.audio.setAttribute('src', './tracks/s2.mp3');
    b.env.fireAudio('loadstart');
    check('source change resets to "Loading…" (previous track had started)',
      indB.hidden === false && textOf(indB) === 'Loading\u2026', textOf(indB));

    /* 7. error / ended / abort / emptied all hide the indicator */
    b.env.fireAudio('error');
    check('error hides the indicator', indB.hidden === true);
    b.env.audio.paused = false;
    b.env.fireAudio('waiting');
    b.env.fireAudio('ended');
    check('ended hides the indicator', indB.hidden === true);
    b.env.audio.paused = false;
    b.env.fireAudio('stalled');
    b.env.fireAudio('abort');
    check('abort hides the indicator', indB.hidden === true);
    b.env.audio.paused = false;
    b.env.fireAudio('waiting');
    b.env.fireAudio('emptied');
    check('emptied hides the indicator', indB.hidden === true);

    /* 8. missing .current/.copy (list-only embed) or #audio never throws */
    const c = freshEnv({ playlist: plS, jsonInfo: infoS, audio: true });  // no .current
    await sleep(30);
    let threwS = false;
    try {
      c.audio.paused = false;
      c.fireAudio('play');
      c.fireAudio('waiting');
      c.fireAudio('error');
    } catch (e) { threwS = true; }
    check('no .current/.copy: audio events do not throw and create no indicator',
      !threwS && !c.doc.body.querySelector('.radio-loading'));
    const d = freshEnv({ playlist: plS, jsonInfo: infoS, audio: false });
    wireInfluenceEnv(d, plS, 0);
    await sleep(30);
    const indD = d.doc.body.querySelector('.radio-loading');
    check('missing #audio: indicator still created, hidden, no throw',
      !!indD && indD.hidden === true);
  }

  /* ---- O. span guard: freshEnv + its extracted helper stay <= 80 lines
     (code-audit long_function threshold; this fails before the nightly
     audit re-files) ---- */
  {
    const lines = fs.readFileSync(__filename, 'utf8').split('\n');
    const span = (decl) => {
      const s = lines.findIndex((l) => l.startsWith(decl));
      if (s < 0) throw new Error('span guard: declaration not found: ' + decl);
      const e = lines.indexOf('}', s + 1);
      if (e < 0) throw new Error('span guard: no column-0 closing brace: ' + decl);
      return e - s + 1;
    };
    const fresh = span('function freshEnv(');
    const wire = span('function _wireAudioEl(');
    check('freshEnv span <= 80 lines (audit threshold)', fresh <= 80, `span ${fresh}`);
    check('_wireAudioEl span <= 80 lines (audit threshold)', wire <= 80, `span ${wire}`);
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('HARNESS CRASH:', e); process.exit(2); });
