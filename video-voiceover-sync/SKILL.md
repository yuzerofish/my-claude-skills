---
name: video-voiceover-sync
description: >
  Add AI voiceover narration to text-based videos (slideshow/animated typography/screencast)
  with frame-accurate audio-video sync. Use when the user wants to:
  - "配口播" "配上旁白" "语音朗读"
  - Add voiceover / narration / dubbing to a text video
  - "给视频配音" "文字转语音视频"
  - Sync AI voice to frame transitions
  - Has a video with text but no narration and wants one
  - Has a video with a voice they don't like and wants to replace it
  - "音画不同步" or audio/video sync issues
  Also triggers for: video post-production involving TTS, adding Chinese voiceover,
  creating narrated videos from text animations, or fixing sync between audio and
  text-on-screen content.
  DOES NOT trigger for: simple music-overlay, general video editing without TTS,
  real-person video dubbing (this is for text-on-screen videos), or creating
  videos from scratch without an existing video file.
compatibility:
  requires:
    - ffmpeg (brew install ffmpeg)
    - edge-tts (pip3 install edge-tts)
    - easyocr (pip3 install easyocr)
    - python3 + PIL (Pillow)
---

# Video Voiceover Sync

## Overview

Add AI voiceover narration to videos where the content is primarily **text on screen** (animated typography, slideshows, hyperframe animations, infographic videos). The skill works by:

1. **Analyzing** the video and any source files to determine text content
2. **OCR**-ing the video frames to verify actual visual content (source files may be stale)
3. **Generating** TTS audio using edge-tts with Chinese healing/female voices
4. **Segmenting** the video at scene boundaries and **stretching** each segment to match TTS timing
5. **Merging** the adjusted segments with the TTS audio into a synchronized final video

## Critical Principle: OCR Before You Trust

**The single most important lesson from production use:** The video file may NOT match the source HTML/script it was generated from. Frames can be missing, duplicated, or mis-timed due to rendering issues, recording timing, or version drift. Always verify what the video actually contains using OCR before generating TTS.

## Step-by-Step Workflow

### Step 1: Analyze the video and source files

```bash
# Get video metadata
ffprobe -v quiet -print_format json -show_format -show_streams "<video.mp4>"

# Check for accompanying source files in the same directory
ls -la "$(dirname "<video.mp4>")/"
```

Look for:
- Total duration and frame rate
- Whether there's an existing audio track
- HTML source files, README, subtitle files, or other materials in the directory
- If HTML source exists, note the frame definitions and text content as a **reference only**

### Step 2: Separate frames from source and verify with OCR

**DO NOT skip this step.** The source HTML/script may not match the actual video.

#### 2a. Sample frames every 1 second
```python
import subprocess, os
from PIL import Image
import numpy as np

video = "<video.mp4>"
outdir = "<work_dir>/frame_analysis"
os.makedirs(outdir, exist_ok=True)

# Extract a frame every 1 second
for sec in range(int(duration) + 1):
    ffmpeg -y -accurate_seek -ss {sec} -i "{video}" -vframes 1 "{outdir}/t_{sec:02d}s.png"
```

#### 2b. OCR each frame to find unique visual scenes
```python
import easyocr
reader = easyocr.Reader(['ch_sim', 'en'], gpu=False)
for i in range(num_frames):
    results = reader.readtext(f"frame_{i:02d}.png")
    texts = [r[1] for r in results]
    print(f'Frame {i}: {texts}')
```

#### 2c. Group frames by content similarity
```python
from PIL import Image
import numpy as np

# Compare frames to find unique scenes
prev_hash = None
scene_boundaries = []
for sec in range(duration + 1):
    img = Image.open(f"t_{sec:02d}s.png")
    arr = np.array(img.resize((64, 36)))
    h = hash(arr.tobytes())
    if h != prev_hash:
        scene_boundaries.append(sec)
    prev_hash = h
```

**Result:** You should have a list of actual visual scenes with their OCR-confirmed text and timestamp boundaries in the original video. Compare this against any source HTML to identify discrepancies.

### Step 3: Map TTS content to actual video scenes

For each actual visual scene in the video, determine the appropriate narration text:

- If the scene matches the HTML source text → use the source text
- If the scene differs from the source → use the OCR-detected text
- If multiple adjacent frames have the same OCR text → they're the same scene; combine them

```python
scenes = [
    # (start_sec, end_sec, narration_text)
    (0, 3, "你有没有发现，你说话总带着我觉得？"),
    (3, 6, "第一层。你在给自己留余地。"),
    # ...
]
```

### Step 4: Generate TTS audio per scene

Use `edge-tts` with `zh-CN-XiaoxiaoNeural` (warm female voice, good for narration).

```bash
PATH="/Users/Administrator/Library/Python/3.9/bin:$PATH"

edge-tts --voice zh-CN-XiaoxiaoNeural \
  --text '旁白文字内容' \
  --write-media "<work_dir>/scene_01.wav" \
  --rate "+10%"  # +10% slower for healing/tranquil feel
```

Generate ONE WAV file per scene. Note the actual duration of each.

For adjusting voice style:
- `--rate "+10%"` → slower, more deliberate (healing/tranquil)
- `--rate "+0%"` → normal speed
- `--rate "-10%"` → slightly faster (for shorter scenes)
- `--pitch "+0Hz"` → natural pitch (default)

### Step 5: Concatenate TTS segments into one audio file

```bash
for i in 01 02 03 ... ; do
  echo "file '<work_dir>/scene_${i}.wav'" >> concat.txt
done

ffmpeg -y -f concat -safe 0 -i concat.txt -c copy voiceover_full.wav
```

### Step 6: Segment the original video and stretch to match TTS

For each scene, extract the original video segment and use `setpts` to stretch/shrink it to exactly match the TTS segment duration:

```python
import subprocess

for i, (start, end, text) in enumerate(scenes):
    orig_dur = end - start
    target_dur = tts_durations[i]  # from step 4
    pts_factor = target_dur / orig_dur
    
    subprocess.run([
        ffmpeg, '-y', '-i', video,
        '-vf', f"trim=start={start}:duration={orig_dur},setpts={pts_factor}*PTS",
        '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'fast', '-crf', '20',
        f"<work_dir>/seg_{i+1:02d}.mp4"
    ])
```

**Important notes on setpts:**
- `pts_factor > 1.0` = video plays slower (stretches to fill longer narration)
- `pts_factor < 1.0` = video plays faster (compresses to fit shorter narration)
- At 30fps source, the minimum PTS granularity is ~0.033s per frame
- Expect small duration discrepancies (±0.05s) due to frame boundary rounding
- For very long TTS segments (factor > 1.8), the animation may look noticeably slow

### Step 7: Concatenate stretched segments and merge with audio

```bash
# Create concat file
for i in $(seq -w 1 $num_scenes); do
  echo "file '<work_dir>/seg_${i}.mp4'" >> video_concat.txt
done

# Concat video segments
ffmpeg -y -f concat -safe 0 -i video_concat.txt \
  -c:v libx264 -pix_fmt yuv420p -preset fast -crf 20 \
  merged_video.mp4

# Merge with TTS audio
ffmpeg -y -i merged_video.mp4 -i voiceover_full.wav \
  -c:v copy -c:a aac -b:a 128k \
  -map 0:v:0 -map 1:a:0 -shortest \
  "<output_dir>/<output_filename>.mp4"
```

### Step 8: Verify the output

```bash
# Check final duration and streams
ffprobe -i output.mp4 2>&1 | grep -E "Stream|Duration"

# Verify that video duration ≈ audio duration (within 0.1s)
```

## Handling Common Issues

### Issue: OCR shows frames that don't match the HTML source

**Cause:** The video was rendered from a different version of the HTML, or recording missed some frames.

**Fix:** Always use OCR text as the ground truth. Skip TTS generation for scenes that exist in HTML but not in the video. Adjust scene boundaries to match what the video actually contains.

### Issue: Multiple adjacent video frames have the same OCR text but different visual elements

**Cause:** These are animation states (text appearing line by line, glow effects) of the same scene.

**Fix:** Merge them into a single scene. The total duration equals the sum of the merged frames. Generate ONE TTS segment for the merged scene.

### Issue: TTS segment much longer than original video segment (stretch factor > 2.0)

**Effect:** Video animations become very slow (fade transitions stretch from 1.2s to 2.4s+).

**Options:**
1. Regenerate TTS at faster speed (`--rate "-10%"` or faster)
2. Accept the slow animation (still better than audio-visual desync)
3. Use a shorter narration text (omit redundant phrases)

### Issue: TTS segment shorter than original video segment (stretch factor < 1.0)

**Effect:** Video plays faster, animations look rushed.

**Fix:** Accept it — for text-based videos, slightly faster animation is usually fine. The sync is more important than exact animation speed.

### Issue: Final video duration doesn't match TTS audio duration

**Cause:** `setpts` rounding to nearest frame boundary at the source frame rate.

**Fix:** Use `-shortest` when merging video and audio (the `-shortest` flag truncates to the shorter stream). The discrepancy is typically < 0.1s, which is imperceptible.

## Output file naming convention

Place the output video in the same directory as the input, with the suffix `-口播版`:

```
<input_dir>/<basename>-口播版.mp4
```

## Example Workflow (from real usage)

See the conversation at `/Users/Administrator/Desktop/ai项目/26年/视频生成/20260609-我觉得-视频输出/` for a complete worked example. The key files are:
- `03-hyperframes-源码.html` — source HTML (reference only, not authoritative)
- `02-hyperframes-我觉得-心理分析.mp4` — original video
- `02-hyperframes-我觉得-心理分析-口播版.mp4` — final output with voiceover

## Dependencies

Install as needed:
```bash
pip3 install edge-tts easyocr pillow
```
