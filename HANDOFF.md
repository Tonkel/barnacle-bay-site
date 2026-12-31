# Handoff: Barnacle Bay download site

## What the owner asked for
A site that hosts the game so their brother and a friend can download it from the browser, with a preview, a description and clips. It should cost nothing, and live in its own repository, separate from the game.

## State on 2026-12-31
- **Done:** Windows and Mac builds, four clips with poster images, clean screenshots of every island and boss.
- **Live:** https://tonkel.github.io/barnacle-bay-site/ with downloads behind a code. This repository is public.

## The plan discussed with the owner
1. Build one page: title, short description, clips, the five islands, controls, a **Download for Windows** and a **Download for Mac** button, and steps for opening the game the first time.
2. Let the owner see it running locally.
3. Publish **only after the owner approves**: page and locked downloads together on GitHub Pages. See "The download code". GitHub Releases is no longer used: browsers block a page from reading files there.

Open points for the owner:
- On a free GitHub account, Pages needs this repository to be public. The game's repository can stay private.
- Pages has no password, and the address includes the GitHub username unless they buy a domain. itch.io is the alternative: free, with a page password.

## Files
| Path | What it is |
|---|---|
| `media/clips/*.mp4` + `.jpg` | 1280x720, 30 fps, silent H.264, 2 to 4 MB each, with poster. `fight` jungle dungeon, `boss` Old Splitjaw, `raid` ship battle, `kraken` kraken attack |
| `media/islands/*.jpg` | Town on each island, no interface, 1600x900 |
| `media/bosses/*.jpg` | Boss arena on each island, same size |
| `downloads/` | The two zips. **Not in git** (too big), so only on the owner's Mac at `/Users/tonk/Desktop/sandbox/barnacle-bay-site/downloads/` |

The clips were played by a script with an unkillable level 16 pirate, so do not present them as real play.

## The builds
- `BarnacleBay-Windows.zip`: one `.exe`, 64-bit. **Never run on Windows.** Its game data loads without errors on the Mac, which is all that has been checked.
- `BarnacleBay-Mac.zip`: one `.app` for Apple silicon and Intel. It opened and ran on the owner's Mac (M5 Pro, macOS 26). Its declared minimum is macOS 13 on Apple silicon, 11 on Intel.
- Neither is signed by a registered developer, so the first launch shows a warning. Put these steps beside the buttons:
  - **Windows:** More info, then Run anyway.
  - **Mac:** open it once, then System Settings > Privacy & Security > Open Anyway.
- Performance is only known on that Mac (120 fps). It uses Godot's Forward+ renderer, so an old laptop may struggle.
- The interface uses system fonts, so lettering will look different on Windows.

Both zips also hold `LICENSE.txt` (all rights reserved, free to play) and `THIRD-PARTY-LICENSES.txt`, which Godot's license requires. Keep both in every release.

Builds are made and released in the game's folder (`/Users/tonk/Desktop/sandbox/test-diablo`, repository `barnacle-bay`, private) with `tools/release.sh`, which keeps each version's zips on that repository's private GitHub release. See its README.
To re-record a clip (`fight`, `boss`, `raid`, `kraken`) or the stills (`stills`, without `--write-movie`), then encode it:
```
BB_NOSAVE=1 godot --path . --fixed-fps 30 --write-movie /tmp/fight.avi -s tools/clips.gd -- fight
blender -b --python tools/encode_clip.py -- /tmp/fight.avi /tmp/fight.mp4 0 0
```
Always set `BB_NOSAVE=1` when running the game from a script, or it writes over the owner's save.

## The download code
The owner wants only people with a code to be able to download. The zips are encrypted (AES-256, key made from the code) into `locked/`, and `unlock.js` unlocks them in the browser. The public files are useless without the code.
- `tools/publish.sh v1.1.0` fetches that released version's zips into `downloads/`, locks them with the current code and puts the site online, from `main` only. The same command with an older version (`tools/publish.sh v1.0.0`) undoes an update. `--dry` first does everything except go online. **Publish only when the owner asks.**
- `node tools/lock.mjs new` changes the code. Everyone then needs the new one. Publish again afterwards.
- The code is in `downloads/CODE.txt`, only on the owner's Mac. **Never commit, print on the page or publish the code or the plain zips.**
- The site is served from the `gh-pages` branch, which holds a single commit replaced each time. `locked/` is ignored on `main`, because every build would add about 160 MB of history. A push to `main` alone does not change the live site.
- **Do not make a GitHub Release with the plain zips**: this repository is public, so that would skip the code.
- Unlocking needs https or localhost; it does not work when `index.html` is opened as a file.

## License line for the page
Put this in the footer, linking to `LICENSE.txt`: "© 2026 Tonkel. All rights reserved. Free to play, not to copy, re-upload or modify. Made with Godot Engine."

## Facts for the page
**What it is:** a single-player action RPG in the style of Diablo. You are a pirate in a tropical sci-fi world of barnacled aliens. It saves by itself. No music yet, only sound effects.

**Skills:** cutlass slash, blunderbuss, piercing harpoon gun, grappling hook, whirlwind, and a parrot that carries you.

**The ship:** earned through quests, then painted and upgraded. You walk the deck, steer, fire the cannons, fish (20 kinds) and meet krakens, raiders, storms, whirlpools and meteor showers.

| Island | File | Dungeon | Boss |
|---|---|---|---|
| Barnacle Bay | `bay` | The Drowned Hull | Old Splitjaw |
| Verdant Maw (rainforest) | `jungle` | The Rootbound Temple | Mother Bloom |
| Cinderjaw (volcano) | `volcano` | The Emberforge | The Kiln King |
| The Pale Shelf (glacier) | `glacier` | The Frostvault | Saint Pallid |
| Eyewall (maelstrom) | `storm` | The Throat | The Admiral Below |

**Controls**
| Input | Action |
|---|---|
| Left click | Move, attack, talk, pick up |
| Right click | Blunderbuss |
| Q, W, E, R | Harpoon, grapple, whirlwind (hold), parrot |
| 1 or Space | Drink rum to heal |
| F | Pick up everything nearby, or use what is close |
| T | Portal home |
| I, M, L | Bag, sea chart, fish log |
| A, D / W, S | At sea: steer / sails |
| G | Fish |
| H | Controls, in game |

**Look:** dark teal panels (`#10323b`, `#0d3a4a`), gold headings (about `#e8b04a`), cyan accents (`#3df5e0`). The game's title lettering is Copperplate.
