#!/usr/bin/env python3
r"""
Fractured Blueprint - Episode 1 (ITC Deer Park Fire): merge Part 1-3 into the YouTube master.

Media folder: the path in media_path.txt (see README). Run:   python merge_final_video.py

- Joins Part1_Final.mp4, Part2_Final.mp4, Part3_Final.mp4 in order with FFmpeg's concat
  demuxer and re-encodes once, so picture and sound share one timeline across the joins.
- If bgm.mp3 exists (in this folder or in Audio\), it is looped to the video's length,
  set to -24 dB, faded in over 2 s and out over 3 s, and mixed under the narration
  without lowering the narration. A limiter only catches peaks above -1 dBFS.
  No bgm.mp3: the narration is used as it is.
- Output: Fractured_Blueprint_EP01_FINAL.mp4 (1920x1080, 30 fps, yuv420p, H.264 CRF 18,
  AAC 192k 48 kHz stereo, +faststart).
"""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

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
PARTS = ["Part1_Final.mp4", "Part2_Final.mp4", "Part3_Final.mp4"]
BGM_NAME = "bgm.mp3"
OUTPUT = ROOT / "Fractured_Blueprint_EP01_FINAL.mp4"

W, H, FPS = 1920, 1080, 30
CRF, PRESET = 18, "medium"
AUDIO_BITRATE = "192k"
BGM_GAIN_DB = -24
BGM_FADE_IN, BGM_FADE_OUT = 2.0, 3.0


def fail(msg):
    print(f"\nERROR: {msg}")
    sys.exit(1)


def run(cmd):
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        print(result.stderr[-3000:])
        fail("ffmpeg failed (see the message above).")
    return result.stdout


def duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)])
    return float(json.loads(out)["format"]["duration"])


def has_audio(path):
    out = run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
               "-of", "csv=p=0", str(path)])
    return bool(out.strip())


def find_bgm():
    for d in (ROOT, ROOT / "Audio"):
        p = d / BGM_NAME
        if p.is_file():
            return p
    return None


def main():
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            fail(f"'{tool}' is not installed or not on PATH. Install FFmpeg first.")

    parts = []
    for name in PARTS:
        p = ROOT / name
        if not p.is_file():
            fail(f"'{name}' not found in {ROOT}")
        if not has_audio(p):
            fail(f"'{name}' has no audio track")
        parts.append(p)

    lengths = [duration(p) for p in parts]
    total = sum(lengths)
    for p, d in zip(parts, lengths):
        print(f"  {p.name}: {d:.2f} s")
    print(f"  total: {total:.2f} s")

    # The parts are joined with FFmpeg's concat demuxer, which lays them end to end on one
    # timeline (tested: all 8853 frames, 295.36 s). The concat *filter* dropped Part 1's time
    # with these files and produced a 203 s master, so it is not used here.
    listfile = Path(tempfile.gettempdir()) / "fb_ep01_parts.txt"
    listfile.write_text("".join("file '{}'\n".format(p.as_posix().replace("'", "'\\''")) for p in parts),
                        encoding="utf-8")

    # -nostdin: ffmpeg must not read the console, or a stray key/EOF can stop the render early
    cmd = ["ffmpeg", "-nostdin", "-y", "-hide_banner", "-loglevel", "error", "-stats",
           "-f", "concat", "-safe", "0", "-i", str(listfile)]
    chains = [
        f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,"
        f"setsar=1,fps={FPS},format=yuv420p[vout]",
        "[0:a]aresample=48000:async=1,aformat=sample_fmts=fltp:channel_layouts=stereo[narr]",
    ]

    bgm = find_bgm()
    if bgm:
        print(f"Background music: {bgm.name} (looped, {BGM_GAIN_DB} dB, fade in {BGM_FADE_IN:.0f} s / out {BGM_FADE_OUT:.0f} s)")
        cmd += ["-stream_loop", "-1", "-i", str(bgm)]
        b = 1
        chains.append(
            f"[{b}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"atrim=0:{total:.3f},asetpts=PTS-STARTPTS,volume={BGM_GAIN_DB}dB,"
            f"afade=t=in:st=0:d={BGM_FADE_IN},afade=t=out:st={max(0.0, total - BGM_FADE_OUT):.3f}:d={BGM_FADE_OUT}[bgm]")
        # normalize=0 keeps the narration at full level; the limiter only touches peaks
        chains.append("[narr][bgm]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,"
                      "alimiter=limit=0.891:level=false[aout]")
    else:
        print("Background music: none (bgm.mp3 not found, narration only)")
        chains.append("[narr]anull[aout]")

    cmd += [
        "-filter_complex", ";".join(chains),
        "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", PRESET, "-crf", str(CRF), "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "aac", "-b:a", AUDIO_BITRATE, "-ar", "48000", "-ac", "2",
        "-t", f"{total:.3f}",
        "-movflags", "+faststart",
        str(OUTPUT),
    ]
    print("Rendering master...")
    result = subprocess.run(cmd, stdin=subprocess.DEVNULL, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        fail("ffmpeg failed while rendering the master.")

    final = duration(OUTPUT)
    if abs(final - total) > 1.0:
        fail(f"the master is {final:.2f} s but the parts add up to {total:.2f} s - the render stopped early")
    size_mb = OUTPUT.stat().st_size / (1024 * 1024)
    mins, secs = divmod(final, 60)
    print(f"\nDone: {OUTPUT}")
    print(f"Duration: {int(mins)}:{secs:05.2f} ({final:.2f} s)")
    print(f"Size: {size_mb:.1f} MB")


if __name__ == "__main__":
    main()
