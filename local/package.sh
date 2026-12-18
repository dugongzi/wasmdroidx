#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
export PATH="$HOME/wasmdroid-dev/tools/node-v26.14.0-linux-x64/bin:$PATH"
deps=${WD_DEPS:-$HOME/wasmdroid-dev/source/unkernel}
if [[ -x unkernel/web/node_modules/.bin/vite ]]; then deps="$root/unkernel"; fi
[[ -x "$deps/web/node_modules/.bin/vite" ]] || { echo 'Install locked unkernel dependencies first'; exit 1; }
mkdir -p release
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work/unkernel/web" "$work/image"
cp -r unkernel/{js,include,guest,kernel,assets,package.json,THIRD-PARTY.md,pnpm-workspace.yaml,test} "$work/unkernel/"
cp -r unkernel/web/{src,public,server,scripts,*.html,*.ts,*.json} "$work/unkernel/web/"
ln -s "$deps/node_modules" "$work/unkernel/node_modules"
ln -s "$deps/web/node_modules" "$work/unkernel/web/node_modules"
export KW_DISTROS="$work/image" KW_ANDROID_DISTRO="$work/image/android.erofs"
export KW_ANDROID_KERNEL="$root/local-data/site/_android/unkernel.wasm"
export KW_KERNEL="$root/local-data/site/assets/unkernel-BpljTy4Z.wasm"
export KW_GL="$root/local-data/site/assets/virgl-788859d6fbb6b4af"
export KW_WASMDROID_LOCAL=1 KW_WISP=/wisp/ KW_VK=0
export KW_ANDROID_KERNEL_URL=/_android/unkernel.wasm KW_ANDROID_DISTRO_URL=/files/distros/android-25b3694716302df8.erofs
python3 local/package_site.py prepare "$work"
(cd "$work/unkernel/web"; node_modules/.bin/vite build)
python3 local/package_site.py pack "$work"
