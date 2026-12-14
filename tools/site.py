"""Build static site from allowlisted files. Never expose local workspace files."""
import hashlib
import json
import shutil
from prepare import ROOT, prepare


def stage():
    resources = prepare()
    target = ROOT / "site"
    if target.exists():
        shutil.rmtree(target)
    target.mkdir()
    names = [s for s in resources if not s.startswith("native/")]
    names += ["index.html", "manifest.webmanifest", "reading.html", "NOTICE.txt", "LICENSE", "resources.json",
              "vendor/cvnss4_0_converter.v5.js", "assets/speech.css", "assets/g2p-runtime.mjs",
              "src/core.js", "src/audio.js", "src/speech-ir.js"]
    for folder in ("speech", "app", "sdk"):
        names += [p.relative_to(ROOT).as_posix() for p in (ROOT / folder).rglob("*")
                  if p.suffix in {".css", ".js", ".mjs", ".svg", ".html"} or p.name == "LICENSE"]
    # Only copy fixed, generated public samples. Never publish arbitrary audio/text.
    for name in ("manifest.json", "hoaimy.mp3", "namminh.mp3"):
        path = ROOT / "app" / "edge-samples" / name
        if path.is_file():
            names.append(path.relative_to(ROOT).as_posix())
    for name in set(names):
        dest = target / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, dest)
    # Keep the unmodified upstream file in the checkout.
    (target / "runtime/g2p.js").rename(target / "runtime/vi.mjs")
    with (target / "runtime/vi.mjs").open("a", encoding="utf-8") as f:
        f.write("\nexport { textToPhonemes, addBlanks };\n")
    files = {}
    for path in sorted(target.rglob("*")):
        if path.is_file():
            files[path.relative_to(target).as_posix()] = dict(
                sha256=hashlib.sha256(path.read_bytes()).hexdigest(), size=path.stat().st_size)
    manifest = json.dumps(files, sort_keys=True, indent=2).encode()
    (target / "files.json").write_bytes(manifest)
    sw = (ROOT / "sw.js").read_text(encoding="utf-8")
    build = hashlib.sha256(manifest + sw.encode()).hexdigest()[:20]
    (target / "sw.js").write_text(sw.replace("__BUILD__", build), encoding="utf-8")
    print("BilaVoice", build, sum(x["size"] for x in files.values()), "bytes")


if __name__ == "__main__":
    stage()
