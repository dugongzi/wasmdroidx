# SPDX-License-Identifier: MIT
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
work = Path(sys.argv[2])
web = work / "unkernel/web"
site = root / "local-data/site"
release = json.loads((root / "local/release.json").read_text())
image = root / "local-data" / release["image"]["name"]
assets = dict(re.findall(r'"([^"]+\.(?:apk|zip))": "([0-9a-f]{64})"', (web / "src/developer-runtime.ts").read_text()))


def sha(file):
    with file.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


if sys.argv[1] == "prepare":
    if len(assets) != 4 or sha(image) != release["image"]["sha256"]:
        raise ValueError("Check image and asset manifest")
    for name, digest in assets.items():
        if sha(web / "public/dev-assets" / name) != digest:
            raise ValueError(name)
    js = (site / "assets/android-DA4Iv_QD.js").read_text()
    cs, mapping = re.search(r'remap:\{chunkSize:(\d+),served:(\[[^\]]+\])\}', js).groups()
    info = dict(chunkSize=int(cs), served=json.loads(mapping),
                front=int(re.search(r'front:\{bytes:(\d+)', js)[1]),
                imageSha256=re.search(r'imageSha256:`([a-f0-9]{64})`', js)[1])
    (work / "image/android.erofs").symlink_to(image)
    (work / "image/android.erofs.remap.json").write_text(json.dumps(info))
    (work / "image/android.id").write_text(re.search(r'imageId:`([^`]+)`', js)[1])
elif sys.argv[1] == "pack":
    public = web / ".output/public"
    files = {"site/index.html": public / "android.html", "site/_headers": site / "_headers",
             "site/_android/unkernel.wasm": site / "_android/unkernel.wasm", "image/android.erofs": image,
             "LICENSE": root / "LICENSE", "unkernel-LICENSE": root / "unkernel/LICENSE",
             "unkernel-LICENSE-MIT": root / "unkernel/LICENSE-MIT", "start.mjs": root / "local/start-release.mjs"}
    for rel in ["local/serve-local.mjs", "local/wisp.mjs", "local/public-address.mjs",
                "worker/worker.mjs", "worker/share-room.mjs", "worker/file-bucket.mjs"]:
        files[rel] = root / rel
    for path in public.rglob("*"):
        rel = path.relative_to(public)
        if path.is_file() and rel.parts[0] in ("assets", "legal.html", "licenses.md", "dev-assets") and path.suffix not in (".gz", ".br", ".zst", ".map"):
            files["site/" + rel.as_posix()] = path
    for name, digest in assets.items():
        if sha(files["site/dev-assets/" + name]) != digest:
            raise ValueError(name)
    out = root / "release/wasmdroidx-android17.zip"
    with zipfile.ZipFile(out.with_suffix(".part"), "w") as archive:
        for key, path in files.items():
            archive.write(path, key)
        archive.writestr("SHA256SUMS", "".join(f"{sha(p)}  {k}\n" for k, p in files.items()))
        archive.writestr("README.txt", "Node.js 24+\nnode start.mjs\nhttp://127.0.0.1:8497/\nIncludes Magisk, LSPosed, JsxposedX and JsxposedxFrida. Use a dedicated browser profile for testing.\n")
    out.with_suffix(".part").replace(out)
    print(out)
