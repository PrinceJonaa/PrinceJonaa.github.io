"""Package an already-built RhythmCut distribution; never rebuild the app."""
import argparse, hashlib, json, pathlib, re, zipfile

def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

def package(root, out):
    root, out = root.resolve(), out.resolve()
    if out == root or root in out.parents:
        raise ValueError("Output must be outside the build directory")
    release = json.loads((root / "release.json").read_text())
    info = json.loads((root / "release-info.json").read_text())
    sha, version = release["commit"], release["version"]
    if not re.fullmatch(r"[a-f0-9]{40}", sha) or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:[-+][A-Za-z0-9.-]+)?", version):
        raise ValueError("Invalid release identity")
    if release.get("app") != "RhythmCut" or release.get("sourceRef") != "main" or release.get("path") != "/rhythmcut/" or any(info.get(k) != release.get(k) for k in ("app", "commit", "version", "sourceRef", "path")):
        raise ValueError("Not a matching main web release")
    required = ["index.html", "coi-serviceworker.js", "site.webmanifest", "rust/rhythmcut_audio.wasm", "vision/wasm/vision_wasm_module_internal.wasm", "onnx/ort-wasm-simd-threaded.wasm"]
    for name in required:
        if not (root / name).is_file() or not (root / name).stat().st_size:
            raise ValueError("Missing asset: " + name)
    out.mkdir(parents=True, exist_ok=True)
    name = f"rhythmcut-web-{version}-{sha}.zip"
    archive = out / name
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zip_out:
        for path in sorted(root.rglob("*")):
            rel = path.relative_to(root)
            if path.is_symlink() or any(p in (".git", "node_modules", ".env") or p.startswith(".env.") for p in rel.parts):
                raise ValueError("Unsafe build member: " + str(rel))
            if not path.is_file() or path.name == "rhythmcut-release.tar.gz" or path.suffix == ".map":
                continue
            zip_out.write(path, (pathlib.PurePosixPath("rhythmcut") / rel).as_posix())
        zip_out.writestr("README.txt", "RhythmCut static web build\nServe the rhythmcut/ folder at /rhythmcut/ using HTTPS (or localhost for local testing). Do not open index.html with file://. Camera and service workers require a secure context. Optional server-backed features may require the hosted API. Browser project data stays on its original origin; keep your original media and project backups.\n")
    with zipfile.ZipFile(archive) as check:
        if check.testzip() is not None:
            raise ValueError("ZIP integrity check failed")
        for name_required in required:
            check.getinfo("rhythmcut/" + name_required)
    (out / "release.json").write_bytes((root / "release.json").read_bytes())
    (out / "release-info.json").write_bytes((root / "release-info.json").read_bytes())
    (out / "SHA256SUMS.txt").write_text("".join(f"{digest(out / f)}  {f}\n" for f in [name, "release.json", "release-info.json"]))
    print(f"Packaged {name} ({archive.stat().st_size} bytes)")
    return name

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("root", type=pathlib.Path)
    parser.add_argument("out", type=pathlib.Path)
    args = parser.parse_args()
    package(args.root, args.out)
