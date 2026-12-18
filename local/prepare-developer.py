# SPDX-License-Identifier: MIT
# Copyright (C) 2026 wasmdroidx contributors
"""Prepare local-only browser resources from verified upstream distributions."""
import hashlib
import io
import lzma
from pathlib import Path
import struct
import sys
import zipfile


def verified(file, digest):
    data = file.read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected SHA-256 for {file.name}")
    return data


def repack(raw):
    # The upstream module uses ZIP method 95 (XZ). Preserve all member bytes.
    buf = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(raw)) as src, zipfile.ZipFile(buf, "w") as dest:
        for item in src.infolist():
            if item.compress_type == 95:
                off = item.header_offset
                start = off + 30 + sum(struct.unpack_from("<HH", raw, off + 26))
                data = lzma.decompress(raw[start:start + item.compress_size])
            else:
                data = src.read(item)
            if len(data) != item.file_size or zipfile.crc32(data) != item.CRC:
                raise ValueError(item.filename)
            info = zipfile.ZipInfo(item.filename, (2026, 12, 18, 17, 31, 32))
            info.create_system = 0
            if info.is_dir():
                info.external_attr = (0o40775 << 16) | 0x10
            dest.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)
    return buf.getvalue()


def main(folder):
    apk = verified(folder / "Magisk-v31.1.apk", "89cefac0a318afa39fb3880c45c87b036c05bc1ebf02a7a715b7f8d7c26ac6e7")
    module = folder / "LSPosed-v2.2.2-7954-release.zip"
    if not module.exists():
        module = folder / "LSPosed-v2.2.2.zip"
    archive = repack(verified(module, "ecbb8070ef7e8cf3b4fda7fdb0d9c514407bec2edbaa24dde984a3d61ed7e935"))
    if hashlib.sha256(archive).hexdigest() != "c31825dfe63571bd033990135a81cac814bb08e079e0d0cd46709d168e911bba":
        raise ValueError("Repacked module differs from tested build")
    dest = Path(__file__).resolve().parents[1] / "unkernel/web/public/dev-assets"
    dest.mkdir(parents=True, exist_ok=True)
    (dest / "Magisk-v31.1.apk").write_bytes(apk)
    (dest / "LSPosed-v2.2.2-deflate.zip").write_bytes(archive)
    for name, digest in (
        ("app-api101-release.apk", "310a7e4f53d26c099611da8e470bb4e200dbbb316102f3b5b57852faf6697dfd"),
        ("JsxposedxFrida-v2.0.1-zygisk-release.zip", "c79f14ef445d63d574be819260bd84ba8783513f05164c508ba38a9ee19c50ef"),
    ):
        if (folder / name).exists():
            (dest / name).write_bytes(verified(folder / name, digest))
    print(dest)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
