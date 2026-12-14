#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo 'Node.js is required for network play. For solo or hotseat, open index.html.'
  exit 1
fi
echo 'Keep this window open for simultaneous games on your trusted local network.'
echo 'Press Control-C to stop sharing. In-progress network games end when this server stops.'
node server.js --lan &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null' EXIT INT TERM
sleep 1
open http://127.0.0.1:8770/
wait "$server_pid"
