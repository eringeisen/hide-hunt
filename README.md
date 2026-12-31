# HIDE AND HUNT: THE FINAL HOUR

The world ended. The hunt remains.

A first-person hide-and-seek survival game. Eight survivors, one hunter to start. Everyone caught joins the hunt, and the last one hidden wins.

## Install

One line, no download page. It installs for you only and needs no password. Run it again to reinstall or repair the game.

**Mac:** open **Terminal**, paste this and press Return.

```
curl -fsSL https://raw.githubusercontent.com/eringeisen/hide-hunt/main/install.sh | bash
```

**Windows:** open **PowerShell**, paste this and press Enter.

```
irm https://raw.githubusercontent.com/eringeisen/hide-hunt/main/install.ps1 | iex
```

The app isn't signed, so a copy downloaded through a web browser shows a security warning. The commands above avoid that. They are short and readable: [install.sh](install.sh), [install.ps1](install.ps1).

## How to play

**Together on one Wi-Fi:** one person presses **Play with others**, picks **Just us** or **Us and computer players**, then **Start a game here**. Everyone else sees that game in their own app, or opens the address on the host's screen in Chrome, Edge or Safari on a computer.

**Maps:** The Warehouse, The Street, The Plant, The Hospital, The School, The Subway, The Mall, The Ship, The Airport and The Carnival. Pick the first one on the title screen, or leave it on **Random**. Every game after that moves to a different map, and all ten get a turn before any repeats.

**Online:** the code is ready but needs a server running somewhere first, see `server/README.md`. Its address goes in `game/online.json`. Until then the app offers practice and same Wi-Fi games.

**Keys:** WASD to move, Shift to run, Alt for quiet steps, C to crouch, **hold C** to crawl, **C while running** to slide, **Space** to jump, vault, climb up or take a ladder, V to dodge, hold X to look behind, Q and R to lean, Tab for the player list. **Tap E** to open or shut a door, locker or lid. **Hold E** to hide inside. Whatever is opened stays open until someone shuts it. **Walk into** a crate, barrel or cart to push it. Every key can be changed under **Controls**.

**Updates:** press **Update the game** on the title screen. It fetches the newest files from this page and restarts into them.

## What's where

| Folder | What it holds |
|---|---|
| `game` | The whole game. `js/game/sim.js` has the rules, `map.js` the warehouse, `street.js` the street, `maps.js` the list of maps, `match.js` the host of a shared game. |
| `app` | The desktop app: window, network meeting point, updater. |
| `server` | The internet server: accounts, public games and private games with a code. |
| `tools` | Scripts for releases and builds. |

## Making a new version

1. Change files in `game`.
2. Run `node tools/release.mjs 0.3.1 "What changed"`.
3. Commit and push to `main`. Players get it when they press **Update the game**.

Only a change inside `app` needs new downloads: raise `shell` in `game/version.json` and `SHELL` in `app/main.cjs`, then on GitHub press **Releases**, **Draft a new release**, type a tag such as `v0.3.1` and publish. GitHub builds the Mac and Windows apps, adds them to that release and tries both install commands. That takes about 10 minutes.

## Sounds

Footsteps, doors and lockers are real recordings, mixed by `tools/sounds.py`. Who recorded them is in `game/media/sfx/CREDITS.txt`.

## Movement

How survivors move comes from Mixamo recordings, fitted to our own skeleton in `game/js/game/moves.js`. `game/js/game/act.js` decides which one plays. It only changes how people look, never the rules.
