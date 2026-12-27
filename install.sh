#!/bin/bash
# Installs Hide and Hunt on a Mac, into your own Applications folder. No password needed.
#   curl -fsSL https://raw.githubusercontent.com/eringeisen/hide-hunt/main/install.sh | bash
# Run it again at any time to get the newest version.
set -euo pipefail

main() {
  local app="Hide and Hunt.app" dest="$HOME/Applications" from="https://github.com/eringeisen/hide-hunt/releases/latest/download" file work new
  stop() { echo; echo "$1" >&2; exit 1; }

  [ "$(uname -s)" = Darwin ] || stop "This installer is for Mac. On Windows, use the PowerShell command on the game's GitHub page."
  # hw.optional.arm64 is 1 on every Apple chip, even when the Terminal runs in Intel mode
  if [ "$(sysctl -n hw.optional.arm64 2>/dev/null || echo 0)" = 1 ]; then file=hide-and-hunt-mac.zip; else file=hide-and-hunt-mac-intel.zip; fi
  if pgrep -x "Hide and Hunt" >/dev/null; then stop "Hide and Hunt is open. Quit it, then run this again."; fi

  work="$(mktemp -d)"; trap "rm -rf '$work'" EXIT
  echo "Downloading Hide and Hunt..."
  if [ "$(curl -sIL -o /dev/null -w '%{http_code}' "$from/$file" || true)" = 404 ]; then
    stop "This version isn't ready to download yet. If it was just released, wait about 10 minutes and try again."
  fi
  curl -fL --progress-bar "$from/$file" -o "$work/$file" || stop "The download didn't finish. Check your internet and try again."
  curl -fsSL "$from/$file.sha256" -o "$work/$file.sha256" || stop "The download couldn't be checked. Please try again."
  [ "$(shasum -a 256 "$work/$file" | cut -d' ' -f1)" = "$(cut -d' ' -f1 "$work/$file.sha256")" ] || stop "The download arrived damaged, so nothing was installed. Please try again."

  echo "Installing..."
  mkdir -p "$dest" "$work/app"
  ditto -x -k "$work/$file" "$work/app"
  [ -d "$work/app/$app" ] || stop "The download didn't contain the game. Nothing was installed."
  # put the new copy beside the old one first, so a failure never leaves you without the game
  new="$dest/.hide-and-hunt-new.app"; rm -rf "$new"; ditto "$work/app/$app" "$new"
  if [ -e "$dest/$app" ]; then mv "$dest/$app" "$work/old.app"; fi
  mv "$new" "$dest/$app"

  echo "Done. Hide and Hunt is in the Applications folder inside your home folder."
  if [ -z "${HH_NO_OPEN:-}" ]; then open "$dest/$app"; fi
}
main
