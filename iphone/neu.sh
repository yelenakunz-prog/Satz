#!/bin/sh
# Holt die neueste Version, baut sie und öffnet Xcode. Aufruf: sh ~/Satz/iphone/neu.sh
set -e
command -v brew >/dev/null && PATH="$(brew --prefix node)/bin:$PATH" && export PATH
cd "$(dirname "$0")/.."
git pull --rebase --autostash
cd iphone
npm ci
npm run iphone
