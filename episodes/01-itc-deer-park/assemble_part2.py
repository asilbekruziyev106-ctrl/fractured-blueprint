#!/usr/bin/env python3
r"""
Fractured Blueprint - ITC Deer Park: assemble Part 2 (scenes 7-12).

Media folder: the path in media_path.txt (see README). Run:   python assemble_part2.py
Files are looked up in the folder itself and in its Audio\ and Video\ subfolders.
Each scene = its video (original audio removed) stretched or trimmed to
narration length + 0.5 s, normalized to 1920x1080 / 30 fps / H.264,
with 0.3 s fades. Result: Part2_Final.mp4 next to this script.

Options:
  --keep     keep the per-scene temp clips (folder _part2_build)
  --smooth   motion-interpolated slow motion for stretched clips (much slower render)
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

# ------------------------------------------------------------------ settings
HERE = Path(__file__).resolve().parent


def media_root():
    """Episode media folder (Audio, Video, outputs). Its path is in media_path.txt next to this
    script, one line, set separately on each computer. Without that file: this script's folder."""
    cfg = HERE / "media_path.txt"
    if not cfg.is_file():
        return HERE
    p = Path(cfg.read_text(encoding="utf-8-sig").strip().strip('"'))
    if not p.is_dir():
        print(f"ERROR: media folder from media_path.txt not found: {p}")
        raise SystemExit(1)
    return p


ROOT = media_root()
OUTPUT = ROOT / "Part2_Final.mp4"
BUILD = ROOT / "_part2_build"

W, H, FPS = 1920, 1080, 30
TAIL = 0.5          # silence after each narration, seconds
FADE = 0.3          # video fade in/out per scene, seconds
CRF = 18            # 16-20 = high quality; lower = bigger file
PRESET = "medium"   # "slow" = slightly better quality, slower
AUDIO_BITRATE = "192k"
LOUDNESS = -14      # final loudness in LUFS (YouTube plays at about -14)

# start / end are optional cut points (seconds) inside the video file.
SCENES = [
    {"n": 7, "video": "claude_anim.mp4", "start": 40.0, "end": 54.0, "audio": "07_audio"},   # bearing & seal failure
    {"n": 8, "video": "08_video.mp4", "audio": "08_audio"},    # naphtha leak
    {"n": 9, "video": "09_video.mp4", "audio": "09_audio"},    # ignition
    {"n": 10, "video": "10_video.mp4", "audio": "10_audio"},   # no remote valve (Scene 10 animation)
    {"n": 11, "video": "11_video.mp4", "audio": "11_audio"},   # fire spreads
    {"n": 12, "video": "12_video.mp4", "audio": "12_audio"},   # toxic smoke plume
]

AUDIO_EXTS = (".wav", ".mp3", ".m4a", ".aac", ".flac")
SEARCH_DIRS = [ROOT, ROOT / "Video", ROOT / "Audio"]


# ------------------------------------------------------------------ helpers
def fail(msg):
    print(f"\nERROR: {msg}")
    sys.exit(1)


def run(cmd):
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        print(result.stderr[-3000:])
        fail("ffmpeg failed (see the message above).")
    return result.stdout


def find_file(name):
    for d in SEARCH_DIRS:
        p = d / name
        if p.is_file():
            return p
    fail(f"'{name}' not found in {', '.join(str(d) for d in SEARCH_DIRS)}")


def find_audio(stem):
    for d in SEARCH_DIRS:
        for ext in AUDIO_EXTS:
            p = d / f"{stem}{ext}"
            if p.is_file():
                return p
    fail(f"audio '{stem}' (.wav/.mp3/...) not found")


def duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)])
    return float(json.loads(out)["format"]["duration"])


# ------------------------------------------------------------------ one scene
def build_scene(sc, smooth):
    vpath, apath = find_file(sc["video"]), find_audio(sc["audio"])
    total = round(duration(apath) + TAIL, 3)

    vlen = duration(vpath)
    start = float(sc.get("start", 0.0))
    end = min(float(sc.get("end", vlen)), vlen)
    src = end - start
    if src <= 0.2:
        fail(f"scene {sc['n']}: cut {start}-{end}s is outside '{vpath.name}' ({vlen:.2f}s)")

    speed = min(1.0, src / total)            # <1 = slowed down, 1 = trimmed / untouched
    if speed > 0.995:
        speed = 1.0                          # within a few frames: just trim, no stretch
    vf = [
        "setpts=PTS-STARTPTS",
        f"scale={W}:{H}:force_original_aspect_ratio=decrease",
        f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=black",
        "setsar=1",
    ]
    if speed < 1.0:
        vf.append(f"setpts={1 / speed:.6f}*PTS")
        if smooth:
            vf.append(f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:vsbmc=1")
    vf += [
        f"fps={FPS}",
        "tpad=stop_mode=clone:stop_duration=1",   # guards against a short last frame
        f"trim=duration={total}",
        "setpts=PTS-STARTPTS",
        f"fade=t=in:st=0:d={FADE}",
        f"fade=t=out:st={total - FADE:.3f}:d={FADE}",
        "format=yuv420p",
    ]
    af = [
        "aresample=48000",
        "aformat=channel_layouts=stereo",
        f"apad=whole_dur={total}",
        f"atrim=0:{total}",
        "asetpts=PTS-STARTPTS",
        "afade=t=in:st=0:d=0.03",
        f"afade=t=out:st={total - 0.2:.3f}:d=0.2",
    ]
    out = BUILD / f"scene_{sc['n']:02d}.mp4"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-ss", f"{start}", "-t", f"{src}", "-i", str(vpath),
        "-i", str(apath),
        "-filter_complex", f"[0:v]{','.join(vf)}[v];[1:a]{','.join(af)}[a]",
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", PRESET, "-crf", str(CRF), "-r", str(FPS), "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", AUDIO_BITRATE, "-ar", "48000",
        "-t", f"{total}", str(out),
    ])
    note = "trimmed" if src > total else ("slowed to " + f"{speed * 100:.0f}%" if speed < 1 else "exact")
    print(f"  Scene {sc['n']}: {vpath.name} [{start:.1f}-{end:.1f}s] + {apath.name} "
          f"-> {total:.2f}s ({note})")
    return out


# ------------------------------------------------------------------ main
def main():
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            fail(f"'{tool}' is not installed or not on PATH. Install FFmpeg first (see instructions).")
    keep, smooth = "--keep" in sys.argv, "--smooth" in sys.argv

    BUILD.mkdir(exist_ok=True)
    print(f"Building {len(SCENES)} scenes in {ROOT}")
    parts = [build_scene(sc, smooth) for sc in SCENES]

    listfile = BUILD / "concat.txt"
    listfile.write_text("".join("file '{}'\n".format(p.as_posix().replace("'", "'\\''")) for p in parts),
                        encoding="utf-8")
    print("Joining scenes...")
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "concat", "-safe", "0", "-i", str(listfile),
        "-c:v", "copy",
        "-af", f"loudnorm=I={LOUDNESS}:TP=-1.5:LRA=11,aresample=48000",
        "-c:a", "aac", "-b:a", AUDIO_BITRATE, "-ar", "48000",
        "-movflags", "+faststart", str(OUTPUT),
    ])
    if not keep:
        shutil.rmtree(BUILD, ignore_errors=True)
    print(f"\nDone: {OUTPUT}  ({duration(OUTPUT):.1f} s)")


if __name__ == "__main__":
    main()
