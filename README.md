# HIDE AND HUNT: THE FINAL HOUR

The world ended. The hunt remains.

A first-person hide-and-seek survival game. Eight survivors, one hunter to start. Everyone caught joins the hunt, and the last one hidden wins.

## Play

Download the newest app from **Releases**. It isn't signed, so the first time on a Mac: open it, press Done on the warning, then go to System Settings, Privacy & Security, and press **Open Anyway**.

**Together on one Wi-Fi:** one person presses **Play with others**, then **Start a game here**. Everyone else sees that game in their own app, or opens the address on the host's screen in Chrome, Edge or Safari on a computer.

**Updates:** press **Update the game** on the title screen. It fetches the newest files from this page and restarts into them.

## What's where

| Folder | What it holds |
|---|---|
| `game` | The whole game. `js/game/sim.js` has the rules, `map.js` the warehouse, `match.js` the host of a shared game. |
| `app` | The desktop app: window, network meeting point, updater. |
| `server` | An optional internet server with player accounts. It serves a folder named `public`: copy `game` there. |
| `tools` | Scripts for releases and builds. |

## Making a new version

1. Change files in `game`.
2. Run `node tools/release.mjs 0.3.0 "What changed"`.
3. Commit and push to `main`. Players get it when they press **Update the game**.

Only a change inside `app` needs new downloads: raise `shell` in `game/version.json` and `SHELL` in `app/main.cjs`, then push a tag such as `v0.3.0`. GitHub builds the Mac and Windows apps and puts them in Releases.
