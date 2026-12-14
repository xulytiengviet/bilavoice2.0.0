"""Generate fixed public Vietnamese voice samples using the upstream edge-tts CLI.
No Azure key; no user subtitles or private inputs. Fail closed on service errors.
"""
import argparse
import array
import hashlib
import importlib.metadata
import json
import math
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
VOICES = {
    "hoaimy": ("vi-VN-HoaiMyNeural", "Xin chào. Tôi là Hoài My. Đây là giọng nữ tiếng Việt của BilaVoice."),
    "namminh": ("vi-VN-NamMinhNeural", "Xin chào. Tôi là Nam Minh. Đây là giọng nam tiếng Việt của BilaVoice."),
}

def check_audio(path):
    if path.stat().st_size < 1000:
        raise ValueError("MP3 too small")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", "24000", "-"], check=True, capture_output=True, timeout=30).stdout
    if len(raw) < 24000 or len(raw) % 2:
        raise ValueError("Decoded PCM too short")
    data = array.array("h")
    data.frombytes(raw)
    if sys.byteorder != "little":
        data.byteswap()
    rms = math.sqrt(sum((v / 32768)**2 for v in data) / len(data))
    peak = max(abs(v) for v in data) / 32768
    if rms < .001 or peak < .008 or sum(abs(v) > 65 for v in data)/len(data) < .01:
        raise ValueError("Silent audio")
    return {"bytes": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest(), "duration": len(data)/24000, "rms": rms, "peak": peak}

def build(out):
    out.mkdir(parents=True, exist_ok=True)
    for key in VOICES:
        (out / (key+".mp3")).unlink(missing_ok=True)
    manifest = {"schema":"bilavoice.edge-samples.v1","provider":"edge-tts","version":"7.4.2","commit":os.environ.get("GITHUB_SHA","local"),"generatedAt":datetime.now(timezone.utc).isoformat(),"status":"failed","voices":{}}
    try:
        version=importlib.metadata.version("edge-tts")
        if version != manifest["version"]:
            raise ValueError("Unexpected edge-tts version")
        with tempfile.TemporaryDirectory() as td:
            temp=Path(td)
            for key,(voice,text) in VOICES.items():
                file=temp/(key+".mp3")
                for attempt in range(2):
                    try:
                        file.unlink(missing_ok=True)
                        subprocess.run(["edge-tts","--voice",voice,"--text",text,"--write-media",str(file)],check=True,timeout=60)
                        stats=check_audio(file)
                        break
                    except (subprocess.SubprocessError, OSError, ValueError):
                        if attempt == 1:
                            raise
                        time.sleep(2)
                manifest["voices"][key]={"id":voice,"text":text,"file":key+".mp3",**stats}
                print(voice,"PASS",round(stats["duration"],3),"s RMS",round(stats["rms"],5),flush=True)
            for key in VOICES:
                (out/(key+".mp3")).write_bytes((temp/(key+".mp3")).read_bytes())
        manifest["status"]="pass"
    except Exception as exc:
        manifest["voices"]={}
        manifest["error"]=type(exc).__name__
        for key in VOICES:
            (out/(key+".mp3")).unlink(missing_ok=True)
        print("EDGE AUDIO BLOCKED:",type(exc).__name__,file=sys.stderr)
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
    return manifest["status"]=="pass"

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--out",type=Path,default=ROOT/"app"/"edge-samples")
    args=parser.parse_args()
    raise SystemExit(0 if build(args.out) else 1)
