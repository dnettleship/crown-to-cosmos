#!/bin/zsh
# Upload the browser game to S3 and refresh CloudFront.
# Usage: ./deploy.sh [--force]   (--force deploys even with uncommitted changes)
set -euo pipefail
cd "${0:A:h}"

BUCKET=crown-to-cosmos-80fa5688
DISTRIBUTION=E3VVDEPELIKNT9
URL=https://d2vym9069hpfr0.cloudfront.net/
FILES=(index.html style.css worlds.js governments.js engine.js modern.js space.js
       map.js combat-audio.js combat.js app.js assets)

# Deploy only what is committed, so the site matches the repository.
if [[ "${1:-}" != --force ]] && [[ -n "$(git status --porcelain -- $FILES)" ]]; then
  echo "deploy: uncommitted changes to game files; commit them or run ./deploy.sh --force" >&2
  git status --short -- $FILES >&2
  exit 1
fi

args=(--delete --only-show-errors --exclude '*')
for f in $FILES; do
  [[ -d $f ]] && args+=(--include "$f/*") || args+=(--include "$f")
done
args+=(--exclude '*.DS_Store')  # later filters win

echo "deploy: syncing to s3://$BUCKET ..."
aws s3 sync . "s3://$BUCKET" $args

# PLANNED, NOT ENABLED: update the multiplayer server (see infra/multiplayer-setup.sh).
# Restarting ends network games in progress, so only restart when its code changed.
# SERVER_HOST=${SERVER_HOST:-}   # Lightsail static IP, filled in after setup
# SERVER_FILES=(server.js engine.js modern.js worlds.js governments.js)
# if [[ -n $SERVER_HOST ]]; then
#   echo "deploy: updating multiplayer server ..."
#   ssh_opts=(-i ~/.ssh/crown-to-cosmos -o StrictHostKeyChecking=yes)
#   changed=$(rsync -ai --checksum -e "ssh $ssh_opts" $SERVER_FILES \
#     "ec2-user@$SERVER_HOST:/opt/crown-to-cosmos/")
#   if [[ -n $changed ]]; then
#     ssh $ssh_opts "ec2-user@$SERVER_HOST" sudo systemctl restart crown-to-cosmos
#     echo "deploy: server restarted (open network games ended)"
#   fi
# fi

echo "deploy: invalidating CloudFront cache ..."
id=$(aws cloudfront create-invalidation --distribution-id $DISTRIBUTION --paths '/*' \
  --query Invalidation.Id --output text)
echo "deploy: done (invalidation $id, live within a minute or two) -> $URL"
