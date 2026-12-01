#!/bin/sh
# Builds a standalone website (for Netlify) in ./site and zips it to ./cats-vs-dogs-site.zip
set -e
cd "$(dirname "$0")"
rm -rf site && mkdir site
cp -r assets manifest.json icon-192.png icon-512.png site/
{
  printf '%s\n' '<!doctype html>' '<html lang="en">' '<head>' \
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">' \
    '<link rel="manifest" href="manifest.json">' '<meta name="theme-color" content="#2a1846">' \
    '<meta name="mobile-web-app-capable" content="yes">' '<meta name="apple-mobile-web-app-capable" content="yes">' \
    '<link rel="icon" href="icon-192.png">' '<link rel="apple-touch-icon" href="icon-192.png">'
  cat index.html
  printf '%s\n' '</html>'
} > site/index.html
rm -f cats-vs-dogs-site.zip
(cd site && python3 -c "import shutil;shutil.make_archive('../cats-vs-dogs-site','zip','.')")
echo built
