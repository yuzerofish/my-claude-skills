---
name: text-to-video-skill
description: >
  从文本内容到口播同步双视频（Remotion + Hyperframes）的全链路技能。
  输入任意文本（文章/逐字稿/分析报告），自动完成：
  - 文本分镜 → 双路线渲染（Remotion程序化 + Hyperframes超帧）
  - AI语音旁白（edge-tts）逐帧同步
  - 带配乐 + 打包交付
  触发词：「文字转视频」「做视频」「生成视频」「文本视频」「口播视频」「文字→视频」
  「做个视频」「把这段文字做成视频」「文字转口播视频」
  「双视频」「文字可视化」「内容转视频」「自动视频生成」
  Triggers on: text-to-video, 文字视频, content-to-video, narrated video
compatibility:
  requires:
    - ffmpeg (brew install ffmpeg)
    - node (>=18) + npm
    - python3 + pip3
    - edge-tts (pip3 install edge-tts)
    - easyocr (pip3 install easyocr)
    - pillow (pip3 install pillow)
---

# Text-to-Video Skill · 文字转口播双视频

## 概述

本技能将**任意文本内容**转化为两个风格迥异的视频 + AI语音旁白，全流程自动化。

```
文本输入 → 分镜设计 → 双路并行渲染 → 语音同步 → 打包交付
                │
       ┌────────┴────────┐
       ▼                  ▼
  Remotion             Hyperframes
  (程序化动画)          (电影感超帧)
       │                  │
       └────────┬─────────┘
                ▼
         语音旁白同步
          (edge-tts)
                ▼
         最终交付包
```

## 工作流

### Phase 0: 文本分析与分镜设计

输入文本 → 拆分为 **N 个镜头/场景**，每个场景承载一个核心概念。

**分镜原则：**
- 第一帧是 **Hook**（反常识数据/问题/金句）
- 中间帧为**论证/展开**（每帧一句话，巨大字号）
- 最后一帧为**结论 + CTA**
- 文本较长时，每层/每段拆分为独立场景

输出分镜表：
```json
[
  {"scene": 1, "text": "你有没有发现，你说话总带着"我觉得"?", "duration": 3, "visual": "hook"},
  {"scene": 2, "text": "第一层：你在给自己留余地", "duration": 3, "visual": "protective"},
  ...
]
```

### Phase 1: 双路并行渲染

#### 路线 A: Remotion 程序化视频

**适用场景：** 长时间叙事、数据可视化、复杂动画

```bash
cd remotion-输出目录/
npm init -y
npm install remotion @remotion/transitions @remotion/cli @remotion/media
```

**场景组件结构：**
```
src/
├── index.ts                   # registerRoot
├── Root.tsx                   # Composition (1920×1080, 30fps)
├── MainVideo.tsx              # TransitionSeries 编排
├── styles.ts                  # 配色/字体常量
├── scenes/
│   ├── Title.tsx              # 片头
│   ├── Scene01.tsx ~ SceneN   # 每个场景对应一个镜头
│   └── Ending.tsx             # 结尾
└── components/
    ├── TypewriterText.tsx     # 打字机逐字效果
    ├── FadeInText.tsx         # 淡入文字
    └── VisualEffect.tsx       # 视觉隐喻组件
```

**配乐：** 使用 `<Audio>` 组件嵌入 `public/background-music.mp3`
```bash
ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t 180 public/background-music.mp3 -y
```

**渲染：**
```bash
npm start                              # Studio 预览
npx remotion render src/index.ts MainVideo out/output.mp4  # 最终渲染
```

#### 路线 B: Hyperframes 超帧动画

**适用场景：** 快速原型、社交媒体竖屏（可选）、电影感叙事

输出 N 个连续 `<section class="frame">`，每个 `w-[1920px] h-[1080px]`。

**模板结构：**
```html
<!DOCTYPE html>
<html>
<head>
<style>
  .frame { width: 1920px; height: 1080px; ... }
  /* 配色: 深色背景 + 1个霓虹强调色 */
</style>
</head>
<body>
<section class="frame"><!-- frame:1 duration:3000 transition:fade -->
  <div class="content"><!-- 超大字体文字 --></div>
</section>
<!-- ...更多帧... -->
<script>
// 自动播放逻辑 + 键盘/点击控制 + 进度条
</script>
</body>
</html>
```

**每帧底部标记：**
```html
<!-- frame:N duration:3000 transition:fade -->
```

**尾部元数据 (HYPERFRAMES_META)：**
```json
{
  "totalFrames": 12,
  "frameStructure": [{"title": "Hook", "duration": 3}, ...],
  "colorScheme": {"bg": "#0b0d17", "accent": "#e8c547"},
  "voiceoverGuide": {"totalDuration": 38, "ttsTiming": [{"scene": 1, "text": "..."}]}
}
```

**渲染为视频：** Playwright 截帧 + ffmpeg 合成
```bash
npx playwright install chromium
# 打开 HTML → 逐帧截图 → ffmpeg 合成
ffmpeg -framerate 30 -i frame_%02d.png -c:v libx264 -pix_fmt yuv420p out.mp4
```

### Phase 2: AI 语音旁白同步

使用 `edge-tts` 生成旁白，与视频帧精确同步。

#### 2.1 准备旁白文本

从分镜表中提取每帧对应的旁白文本。如文本较长可拆分到多帧。

#### 2.2 生成 TTS

```bash
PATH="/Users/Administrator/Library/Python/3.9/bin:$PATH"

# 推荐的语音: zh-CN-XiaoxiaoNeural (温暖女声)
edge-tts --voice zh-CN-XiaoxiaoNeural \
  --text '场景旁白文字' \
  --write-media scene_01.wav \
  --rate "+10%"  # +10% 更舒缓
```

为每个场景生成独立的 WAV。

#### 2.3 用 OCR 验证实际帧内容 (关键步骤)

**原则：永远以实际视频画面为准，不信任源文件。**

```python
import easyocr
reader = easyocr.Reader(['ch_sim', 'en'], gpu=False)

# 每秒抽取一帧做 OCR
for sec in range(duration):
    results = reader.readtext(f"frame_{sec:02d}s.png")
    texts = [r[1] for r in results]
```

对比 OCR 结果与分镜表，调整不一致的场景。

#### 2.4 视频段拉伸同步

对每个场景，用 `setpts` 将视频段拉伸/压缩到与 TTS 音频完全对齐：

```bash
# 计算拉伸因子
pts_factor = tts_duration / original_duration

ffmpeg -y -i input.mp4 \
  -vf "trim=start={start}:duration={orig},setpts={pts_factor}*PTS" \
  -an -c:v libx264 -preset fast -crf 20 \
  seg_{n}.mp4
```

#### 2.5 合并

```bash
# 拼接视频段
ffmpeg -f concat -i video_concat.txt -c:v libx264 merged_video.mp4

# 合并音频
ffmpeg -i merged_video.mp4 -i voiceover_full.wav \
  -c:v copy -c:a aac -map 0:v:0 -map 1:a:0 -shortest \
  final-口播版.mp4
```

### Phase 3: 打包交付

```bash
DATE=$(date +%Y%m%d)
mkdir ${DATE}-{项目名}-视频输出/

# 双视频 + 口播版
cp remotion/output.mp4     ${DATE}-{项目名}/01-remotion-{项目名}.mp4
cp hyperframes/output.mp4  ${DATE}-{项目名}/02-hyperframes-{项目名}.mp4
cp hyperframes/source.html ${DATE}-{项目名}/03-源码.html
cp -r 口播版.mp4          ${DATE}-{项目名}/口播版/

# README
cat > README.txt << EOF
...
EOF
```

交付到 `/Users/Administrator/Desktop/ai项目/26年/视频生成/`

## 设计规范

| 项目 | Remotion 路线 | Hyperframes 路线 |
|------|-------------|-----------------|
| 分辨率 | 1920×1080 | 1920×1080 |
| 帧率 | 30fps | CSS 3s/帧 |
| 时长 | 按文本量 (10s/场景 × N场景) | 3s/帧 × N帧 |
| 配色 | 深色背景 + 金色强调 | 深色背景 + 霓虹强调色 |
| 字体 | Noto Serif SC | Noto Serif SC |
| 字号 | 视场景设计 | text-9xl+ |
| 配乐 | 内置 `<Audio>` 组件 | 外部同步播放 |
| 口播 | edge-tts + setpts 同步 | edge-tts + setpts 同步 |

## 常用命令速查

```bash
# Remotion
cd project/ && npm start
npx remotion render src/index.ts MainVideo out/output.mp4

# Hyperframes 渲染
npx playwright install chromium
python3 capture_frames.py && ffmpeg -framerate 30 -i frame_%02d.png out.mp4

# TTS 生成
edge-tts --voice zh-CN-XiaoxiaoNeural --text '...' --write-media s.wav --rate "+10%"

# 静音配乐占位
ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t 180 music.mp3 -y

# OCR 验证
python3 -c "import easyocr; r=easyocr.Reader(['ch_sim']); print(r.readtext('frame.png'))"

# 视频段拉伸
ffmpeg -i in.mp4 -vf "trim=start=0:duration=3,setpts=1.5*PTS" -an seg.mp4

# 音频/视频合并
ffmpeg -i video.mp4 -i audio.wav -c:v copy -c:a aac -shortest final.mp4
```

## 依赖安装

```bash
# Python 依赖
pip3 install edge-tts easyocr pillow

# Node 依赖 (Remotion)
npm install remotion @remotion/transitions @remotion/cli @remotion/media

# 系统工具
brew install ffmpeg

# 浏览器自动化 (Hyperframes渲染)
npx playwright install chromium
```

## 输出结构模板

```
YYYYMMDD-项目名-视频输出/
├── 01-remotion-项目名.mp4              # Remotion 渲染版
├── 02-hyperframes-项目名.mp4            # Hyperframes 渲染版
├── 03-源码.html                         # Hyperframes 源代码
├── 口播版/
│   ├── 01-remotion-项目名-口播版.mp4    # Remotion 口播同步版
│   └── 02-hyperframes-项目名-口播版.mp4 # Hyperframes 口播同步版
├── README.txt                           # 说明文件
└── assets/                              # (可选) 素材/配乐
```

## 已知问题与应对

| 问题 | 应对 |
|------|------|
| belt CLI 余额不足无法调用云端模型 | 使用 Python Pillow + ffmpeg 程序化生成动画 |
| 配乐文件缺失 404 | ffmpeg 生成静音MP3占位 |
| TTS 时长 > 视频段 (stretch > 2.0) | 加快 TTS 语速 `--rate "-10%"` 或缩短旁白 |
| OCR 检测文字与源文件不匹配 | 以 OCR 结果为准，调整分镜表 |
| setpts 帧边界取整导致不同步 | 合并时使用 `-shortest` 截断到较短流 |
| Remotion Studio 渲染慢 | 使用 `--concurrency=4` 或降低质量 |


## 参考

- 基于 remotion-best-practices 的 Remotion 视频生成规范
- 基于 video-hyperframes 的超帧动画模板
- 基于 video-voiceover-sync 的口播同步流程
