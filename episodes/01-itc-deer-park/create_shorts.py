#!/usr/bin/env python3
r"""
Fractured Blueprint - Episode 1 (ITC Deer Park Fire): cut 3 vertical YouTube Shorts from the master.

Media folder: the path in media_path.txt (see README). Run:   python create_shorts.py

- Source: Fractured_Blueprint_EP01_FINAL.mp4 (16:9). Output: Shorts\*.mp4 (1080x1920, 30 fps).
- The 16:9 picture is NOT cropped: it is scaled to 1080x608 and placed at y=656 on a navy
  (#07111E) frame, with a 2 px cyan (#38BDF8) line above and below it.
- A 2-line hook sits above the picture, "FRACTURED BLUEPRINT / WATCH FULL DOCUMENTARY" below it.
  The text frame is drawn once per short with Pillow (pip install pillow), so long hooks are
  shrunk to fit the width and the emoji renders, then FFmpeg lays the video over it.
- 0.3 s fade in/out on picture and sound. H.264 CRF 18, AAC 192k, +faststart.
"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
except ImportError:
    print("ERROR: Pillow is not installed. Run:  pip install pillow")
    sys.exit(1)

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
SOURCE = ROOT / "Fractured_Blueprint_EP01_FINAL.mp4"
OUT_DIR = ROOT / "Shorts"

W, H, FPS = 1080, 1920, 30
VID_W, VID_H, VID_Y = 1080, 608, 656
BG = "#07111E"
CYAN = "#38BDF8"
WHITE, GRAY = "#FFFFFF", "#94A3B8"
YELLOW, RED = "#FACC15", "#EF4444"
FADE = 0.3
CRF, PRESET, AUDIO_BITRATE = 18, "medium", "192k"

# Times are in the master. The requested ranges (00:00-00:35, 02:22-02:58, 03:45-04:35) start or
# end in the middle of a spoken sentence, so each one is moved to the nearest pause in the
# narration (checked against a transcript of the master). The requested range is in the comment.
SHORTS = [
    {   # requested 00:00-00:35; 00:35 cuts "This is the Intercontinental Terminals..." mid-sentence
        "file": "Short1_One_Broken_Seal.mp4",
        "start": "00:00.0", "end": "00:31.9",
        "line1": ("HOW ONE BROKEN SEAL", WHITE),
        "line2": ("BURNED FOR 3 DAYS", YELLOW),
    },
    {   # requested 02:22-02:58; 02:22 starts on the last word of "...a wall of fire",
        # 02:58 cuts "...an inferno that burned for three straight days" before its end
        "file": "Short2_No_Shutoff_Valve.mp4",
        "start": "02:22.9", "end": "03:00.6",
        "line1": ("THE FATAL DESIGN FLAW", WHITE),
        "line2": ("NO SHUTOFF VALVE", RED),
    },
    {   # requested 03:45-04:35; 03:45 starts on "...regional disaster",
        # 04:35 cuts "...and layered gas detection to stop failures before they ignite"
        "file": "Short3_3_Safety_Gaps.mp4",
        "start": "03:45.8", "end": "04:40.7",
        "line1": ("3 MISSING SAFETY LAYERS", WHITE),
        "line2": ("USCSB INVESTIGATION", YELLOW),
    },
]

FONTS_DIR = Path("C:/Windows/Fonts")
HOOK_FONTS = ["arialbd.ttf", "impact.ttf", "seguisb.ttf", "segoeuib.ttf"]
EMOJI_FONT = "seguiemj.ttf"
HOOK_SIZE, HOOK_MIN_SIZE = 72, 52      # a hook line shrinks from 72 px until it fits
TEXT_MAX_W = W - 2 * 60                # 60 px side margin


def fail(msg):
    print(f"\nERROR: {msg}")
    sys.exit(1)


def seconds(ts):
    """'mm:ss.s' or 'hh:mm:ss.s' -> seconds."""
    total = 0.0
    for part in ts.split(":"):
        total = total * 60 + float(part)
    return total


def find_font(names):
    for name in names:
        p = FONTS_DIR / name
        if p.is_file():
            return str(p)
    return None


def load_font(path, size):
    return ImageFont.truetype(path, size) if path else ImageFont.load_default(size)


def text_w(draw, text, font):
    l, _, r, _ = draw.textbbox((0, 0), text, font=font)
    return r - l


def fit_font(draw, text, path):
    size = HOOK_SIZE
    while size > HOOK_MIN_SIZE and text_w(draw, text, load_font(path, size)) > TEXT_MAX_W:
        size -= 2
    return load_font(path, size)


def draw_centered(img, y, text, font, fill, shadow=True):
    """Draws text centered horizontally with its top at y, with a soft black drop shadow."""
    d = ImageDraw.Draw(img)
    x = (W - text_w(d, text, font)) // 2
    if shadow:
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((x + 4, y + 5), text, font=font, fill=(0, 0, 0, 200), anchor="lt")
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
    d.text((x, y), text, font=font, fill=fill, anchor="lt")


def build_frame(short, path):
    """Background frame: navy canvas, cyan lines around the video slot, hook and call to action."""
    img = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([0, VID_Y - 2, W, VID_Y - 1], fill=CYAN)
    d.rectangle([0, VID_Y + VID_H, W, VID_Y + VID_H + 1], fill=CYAN)

    hook_path = find_font(HOOK_FONTS)
    (t1, c1), (t2, c2) = short["line1"], short["line2"]
    f1, f2 = fit_font(d, t1, hook_path), fit_font(d, t2, hook_path)
    gap = 18
    block = f1.size + gap + f2.size
    top = VID_Y - 90 - block              # hook block ends 90 px above the video
    draw_centered(img, top, t1, f1, c1)
    draw_centered(img, top + f1.size + gap, t2, f2, c2)

    y = VID_Y + VID_H + 70
    draw_centered(img, y, "FRACTURED BLUEPRINT", load_font(find_font(HOOK_FONTS), 32), GRAY, shadow=False)
    draw_cta(img, y + 32 + 26)
    img.convert("RGB").save(path)


def draw_cta(img, y):
    """'WATCH FULL DOCUMENTARY' plus the pointing-down emoji, centered as one line."""
    d = ImageDraw.Draw(img)
    font = load_font(find_font(HOOK_FONTS), 38)
    text = "WATCH FULL DOCUMENTARY"
    emoji_path = find_font([EMOJI_FONT])
    tw = text_w(d, text, font)
    if emoji_path:
        # Segoe UI Emoji is drawn in colour; size 38 px to match the text
        efont = ImageFont.truetype(emoji_path, 38)
        emoji = "\U0001F447"
        ew = text_w(d, emoji, efont)
        x = (W - (tw + 12 + ew)) // 2
        d.text((x, y), text, font=font, fill=WHITE, anchor="lt")
        d.text((x + tw + 12, y - 2), emoji, font=efont, embedded_color=True, anchor="lt")
    else:
        draw_centered(img, y, text + "  \u25BC", font, WHITE, shadow=False)


def make_short(short, tmp):
    start = seconds(short["start"])
    dur = round(seconds(short["end"]) - start, 3)
    if dur <= 2 * FADE:
        fail(f"{short['file']}: end must be after start")
    frame = Path(tmp) / (Path(short["file"]).stem + "_frame.png")
    build_frame(short, frame)
    out = OUT_DIR / short["file"]

    fade_out = round(dur - FADE, 3)
    vf = (f"[1:v]scale={VID_W}:{VID_H}:flags=lanczos,setsar=1[clip];"
          f"[0:v][clip]overlay=0:{VID_Y}:shortest=1,fps={FPS},format=yuv420p,"
          f"fade=t=in:st=0:d={FADE},fade=t=out:st={fade_out}:d={FADE}[vout];"
          f"[1:a]aresample=48000,afade=t=in:st=0:d={FADE},afade=t=out:st={fade_out}:d={FADE}[aout]")
    cmd = ["ffmpeg", "-nostdin", "-y", "-hide_banner", "-loglevel", "error", "-stats",
           "-loop", "1", "-framerate", str(FPS), "-i", str(frame),
           "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", str(SOURCE),
           "-filter_complex", vf, "-map", "[vout]", "-map", "[aout]",
           "-c:v", "libx264", "-preset", PRESET, "-crf", str(CRF), "-pix_fmt", "yuv420p", "-r", str(FPS),
           "-c:a", "aac", "-b:a", AUDIO_BITRATE, "-ar", "48000", "-ac", "2",
           "-t", f"{dur:.3f}", "-movflags", "+faststart", str(out)]
    print(f"\n{short['file']}  ({short['start']} - {short['end']}, {dur:.1f} s)")
    if subprocess.run(cmd, stdin=subprocess.DEVNULL).returncode != 0:
        fail(f"ffmpeg failed on {short['file']}")
    return out, dur


def main():
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            fail(f"'{tool}' is not installed or not on PATH. Install FFmpeg first.")
    if not SOURCE.is_file():
        fail(f"'{SOURCE.name}' not found in {ROOT}")
    if not find_font(HOOK_FONTS):
        print("Warning: Arial Bold / Impact not found, using Pillow's built-in font.")
    OUT_DIR.mkdir(exist_ok=True)

    done = []
    with tempfile.TemporaryDirectory() as tmp:
        for short in SHORTS:
            done.append(make_short(short, tmp))

    print("\nDone. Shorts saved in:", OUT_DIR)
    for out, dur in done:
        print(f"  {out.name}: {dur:.1f} s, {out.stat().st_size / (1024 * 1024):.1f} MB")


if __name__ == "__main__":
    main()
