"""Download only locked resources and verify before exposing any asset."""
import argparse
import hashlib
import json
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def valid(path, spec):
    return (path.is_file() and path.stat().st_size == spec["size"]
            and hashlib.sha256(path.read_bytes()).hexdigest() == spec["sha256"])


def prepare(core=False):
    resources = json.loads((ROOT / "resources.json").read_text())

    def fetch(name):
        if core and name.startswith(("models/", "runtime/")):
            return
        dest = ROOT / name
        spec = resources[name]
        if valid(dest, spec):
            return
        dest.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=dest.parent) as work:
            temp = Path(work) / "download"
            subprocess.run(["curl", "-fsSL", "--retry", "3", "--max-time", "300",
                            "-o", str(temp), spec["url"]], check=True)
            if not valid(temp, spec):
                raise ValueError("Invalid SHA-256 or size for " + name)
            temp.replace(dest)
            print("Verified", name, flush=True)

    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(fetch, resources))
    return resources


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--core", action="store_true", help="IR and C++ dependencies only")
    prepare(parser.parse_args().core)
