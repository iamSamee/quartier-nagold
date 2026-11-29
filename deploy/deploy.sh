#!/usr/bin/env bash
# Runs on the VPS as user "deploy". Triggered by GitHub Actions via SSH
# (forced command), or manually: sudo -u deploy /var/www/quartier-nagold/deploy.sh
#
# Builds the latest origin/main into a fresh release folder and only switches
# the "current" symlink after a successful build, so a broken build never
# takes the live site down.
set -euo pipefail

APP_DIR=/var/www/quartier-nagold
REPO_URL=https://github.com/iamSamee/quartier-nagold.git
BRANCH=main
KEEP_RELEASES=3

exec 9>"$APP_DIR/.deploy.lock"
flock -n 9 || { echo "Another deploy is running."; exit 1; }

cd "$APP_DIR"
[ -d repo ] || git clone --quiet --bare "$REPO_URL" repo
git -C repo fetch --quiet --force origin "$BRANCH:$BRANCH"
SHA=$(git -C repo rev-parse --short "$BRANCH")
RELEASE="$APP_DIR/releases/$(date +%Y%m%d%H%M%S)-$SHA"

echo "==> Building $SHA into $RELEASE"
mkdir -p "$RELEASE"
git -C repo archive "$BRANCH" | tar -x -C "$RELEASE"
ln -s "$APP_DIR/shared/.env.local" "$RELEASE/.env.local"
ln -s "$APP_DIR/shared/data" "$RELEASE/data"
ln -s "$APP_DIR/shared/content" "$RELEASE/content"   # CMS: Editor-Änderungen + Uploads

cd "$RELEASE"
npm ci --no-audit --no-fund --loglevel=error
npm run build
npm prune --omit=dev --no-audit --no-fund --loglevel=error

echo "==> Switching to $SHA"
ln -sfn "$RELEASE" "$APP_DIR/current.tmp"
mv -T "$APP_DIR/current.tmp" "$APP_DIR/current"
sudo /usr/bin/systemctl restart quartier-nagold

# Health check: the site must answer within 30 s.
for _ in $(seq 30); do
  if curl -fs -o /dev/null http://127.0.0.1:3000/; then
    echo "==> Live: $SHA"
    ls -1dt "$APP_DIR"/releases/*/ | tail -n +$((KEEP_RELEASES + 1)) | xargs -r rm -rf
    exit 0
  fi
  sleep 1
done
echo "!! Health check failed for $SHA" >&2
exit 1
