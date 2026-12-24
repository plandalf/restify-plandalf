#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
archive=../../dist/restify-plandalf-1.0.0.tgz
app=.sandbox/school
test ! -f .sandbox/server.pid
# Exercise fresh fixtures without replacing an editor's saved pages.
before=$(mktemp -d .sandbox/lifecycle.XXXXXX)
if test -f .sandbox/pages.json; then mv .sandbox/pages.json "$before/pages.json"; fi
finish () {
  ./sandbox.sh stop
  if test -f "$before/pages.json"; then mv "$before/pages.json" .sandbox/pages.json; fi
  rmdir "$before"
}
trap finish EXIT
for step in install reinstall remove restore; do
  echo "$step"
  if [ "$step" = remove ]; then
    cp demo/removed.mjs "$app/app.mjs"
    unlink "$app/editor.mjs"
    (cd "$app" && npm uninstall restify-plandalf)
    test ! -d "$app/node_modules/restify-plandalf"
    ./sandbox.sh start
    node demo/check.mjs removed
  else
    (cd "$app" && npm install "$archive")
    cp demo/app.mjs demo/editor.mjs "$app/"
    test "$step" != restore || exit 0
    ./sandbox.sh start
    curl -sI -X GET http://127.0.0.1:19331/buy | grep -i content-type
    node demo/check.mjs
  fi
  ./sandbox.sh stop
done
