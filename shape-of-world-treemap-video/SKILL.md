---
name: shape-of-world-treemap-video
description: >-
  生成世界的形状 Treemap 知识短视频（7-15s）。当用户说"做知识视频""拆解数据""数据可视化短视频""占比分布视频""世界的形状""Treemap 视频""数据结构动画""市场份额""行业构成""时间分配"时触发。
  Generate polished treemap short videos from JSON datasets using the local Remotion project.
  Use this skill whenever the user asks to create, render, improve, restyle, or batch-generate a treemap/data-breakdown video,
  especially for knowledge videos, data journalism, lifetime/time allocation, market share, GDP, population, rankings, or "世界的形状" visual content.
---

# Shape of World Treemap Video

生成数据驱动的 Treemap 竖屏知识短视频（7-15 秒），风格：干净信息图印刷风（浅色纸张背景、低饱和填充瓦片、深色字、对角线纹理、粗边框、克制动效）。

> 项目路径：`/Users/Administrator/.claude/skills/shape-of-world-treemap-video`

## 📋 目录

- [输出产物](#输出产物)
- [视觉规范](#视觉规范)
- [数据结构（数据契约）](#数据结构数据契约)
- [文案系统](#文案系统)
- [工作流程](#工作流程)
  - [Step 1 — 热点获取与选题](#step-1--热点获取与选题)
  - [Step 2 — 生成或准备数据集](#step-2--生成或准备数据集)
  - [Step 3 — 预览渲染](#step-3--预览渲染)
  - [Step 4 — 正式渲染](#step-4--正式渲染)
  - [Step 5 — 验证](#step-5--验证)
- [质量检查清单](#质量检查清单)
- [已知问题](#已知问题)

---

## 输出产物

| 文件 | 尺寸 | 用途 |
|------|------|------|
| `output/<slug>.mp4` | 1080×1920 (9:16) | 抖音 / TikTok |
| `output/<slug>-padded-1080x2400.mp4` | 1080×2400 (9:20) | 微信视频号 |
| `output/<slug>-landscape-1920x1080.mp4` | 1920×1080 (16:9) | B站 / 电脑端 |
| `output/props/<slug>.json` | — | 渲染属性快照 |

---

## 视觉规范

视觉实现分为 5 个主题，默认主题为 `human-rhythm`（浅色暖纸风），`--theme` 参数可切换。

### 5 个主题一览

| 主题 ID | 名称 | 风格 | 背景色 | 文字 | 适用场景 |
|---------|------|------|--------|------|----------|
| `human-rhythm`（默认） | 人生节奏 | 暖纸印刷风 | #f3ead8 米色 | 深色 #17130d | 人生/时间/生活类 |
| `ocean-deep` | 深海蓝调 | 深色科技风 | #0f1a2e 深蓝 | 白色 | 通用数据 |
| `tech-blue` | 科技蓝 | 冷色高对比 | #1a2744 深蓝 | 白色 | AI/科技/数据类 |
| `mineral-slate` | 岩板灰 | 工业低调风 | #263238 石板灰 | 浅色 #eceff1 | 工业/制造类 |
| `mist-green` | 雾霾绿 | 自然低饱和 | #1a2e24 墨绿 | 浅色 #e0e8e0 | 能源/环保类 |

### 默认主题（human-rhythm）视觉特征

**整体风格：** 干净信息图印刷风，模拟纸质出版物质感。

**背景：**
- 暖米色基底 `#f3ead8` + 轻微渐变色差
- 54px 网格纹理（`rgba(79,70,55,0.14)`，不透明度 0.62）
- 两角柔光晕 + 120px 内阴影叠加
- Treemap 区域有 3px 深色边框 `rgba(43,36,25,0.46)` + 30px 网格纹理

**封面：**
- 左上角：来源标签 + Shape of World 品牌字
- 标题：76pt→88pt 递进，950 字重，深色
- 数值：**198pt 超大数字** + 阴影光晕，字体 `accentSoft` 色
- 副标题：36pt，700 字重，带文字阴影
- 底部：前三名卡片（圆角 18px，半透明玻璃底 + 边框）
- 进度条：底部渐变进度条
- 动画：向上滑入 42px + 弹性缩放

**Treemap 瓦片：**
- 颜色来自主题调色板（默认 8 色：薄荷绿、米黄、鲑鱼粉、淡蓝、丁香紫、橄榄绿、琥珀、青蓝）
- 深色文字，**不用白字或发光**
- 父级区域：粗边框 + 标题 + 总值 + 百分比
- 叶子瓦片：名称 + 数值 + 百分比（空间足够时）+ 底部渐变色条
- 大字优先显示，小字自适应隐藏
- 入口动画：弹性弹跳（0→1.08→0.95→1.0），交错延迟
- 特殊高亮瓦片按内容着色：开心→金色，手机→紫色，睡觉→天蓝，工作→橙色

**排版：**
- 字体栈：`"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`
- 标题 950 字重，正文 700-800 字重
- 文字阴影：白底时用 `0 1px 0 rgba(255,255,255,0.45)` 提亮
- 留白充足，依赖瓦片面积传达信息

**尾卡：**
- 与封面同色背景
- Logo + "可游玩的知识宇宙" + 来源 + ShapeOf.World
- 左对齐排列，在白底上须确保黑色文字可见（logo 使用 `currentColor`）

## Data Contract

Datasets live in `data/<slug>.json` and conform to `TreemapVideoData` in `src/types/treemap-video.ts`.

Required fields:

```json
{
  "slug": "human-lifetime-75-years-breakdown",
  "title": "人的一生75年时间都去哪了",
  "sourceLabel": "AI 估算 / 生活时间统计",
  "sourceUrl": "https://shapeof.world",
  "unit": "年",
  "unitShort": "年",
  "total": 75,
  "totalDisplay": "75年人生",
  "tree": {
    "name": "人的一生75年",
    "children": []
  },
  "insights": []
}
```

Important layout rule:

- If a parent node has `children`, its own `value` is treated as display/context only; layout area should be computed from leaf values to avoid double-counting.
- This is why `src/lib/treemap-video-layout.ts` uses a leaf-only sum for d3 hierarchy layout.

## Copy

Write dataset-specific copy in `src/lib/treemap-video-copy.ts` under `COPY_OVERRIDES`.

For each dataset, provide:

- `platformTitle`: social/video title
- `coverHeadline`: use `/` to split into cover lines
- `coverSubline`: short data teaser
- `coverKicker`: source/context badge
- `coverBadge`: total value badge
- `hook`: title above treemap
- `insightCards`: up to 3 short insights
- `sourceDisclosure`: closing source line

## Rendering Workflow

Start in the project directory:

```bash
cd /Users/Administrator/.claude/skills/shape-of-world-treemap-video
pnpm install
```

### Step 1 — 热点获取与选题（可选）

在制作视频之前，可以通过调用 `laohan-redian` 技能获取当前热点，从中筛选适合做 Treemap 知识视频的主题。

**具体调用方式：**

当用户没有指定具体数据集时：

1. 在当前会话中调用 Skill 工具执行 `laohan-redian` 技能，传入参数"抓取今天的热点"
2. laohan-redian 会在 `output/热点-YYYY-MM-DD.md` 输出热点简报
3. 读取该简报，从中筛选适合 Treemap 视频的主题

**三路并行抓取来源（由 laohan-redian 内部执行）：**

| 路数 | 来源 | 方法 |
|------|------|------|
| ① AIHOT 精选 | `https://aihot.virxact.com` AI 圈精选 | curl REST API，失败降级 Scrapling MCP |
| ② 全平台热榜 | 知乎、微博、36氪、B站、抖音、头条、贴吧、虎扑、HackerNews | `opencli <platform> hot` |
| ③ 抖音 AI 筛选 | 抖音 tag=6000 热点 + 关键词过滤 | 内置 `douyin-ai.js` |

**筛选标准：**

- ✅ 有明确的数据结构（占比、排名、分布、构成）
- ✅ 视觉上适合用矩形展示对比
- ✅ 7-15 秒能讲清楚一个数据洞察
- ✅ 优先：消费结构、市场份额、时间分配、行业构成
- ❌ 避免：纯事件新闻、政治评论、持续演进型话题

---

### Step 2 — 准备数据集和文案

#### 2a. 从已有数据匹配

```bash
# 查找 shapeof.world 已有的 54 个 AI 生成数据集
ls /Users/Administrator/Documents/GitHub/shapeof.world/src/data/generated/ai/*.json | xargs -I{} basename {} .json

# 或查看手动数据集
ls /Users/Administrator/Documents/GitHub/shapeof.world/src/data/manual/
```

匹配到的数据可能需从 DatasetRecord 转为 TreemapVideoData 格式（主要是 `total` 和 `valueKind` 字段差异）。

#### 2b. AI 生成新数据集

如无可匹配的数据，使用该 prompt 模板让 AI 生成数据集 JSON：

```
为我生成一个 Treemap 知识视频的数据集 JSON。

主题：[填入主题]
要求：
- 3-5 个大类，每个大类 2-6 个子类
- 所有子类 value 之和 = total
- 数据最好反常识或有冲击力
- 中英双语字段
- 2-3 条 insights（title + detail）

输出直接写入 data/<slug>.json，格式参考 data/human-lifetime-75-years-breakdown.json。
```

#### 2c. 写文案

在 `src/lib/treemap-video-copy.ts` 的 `COPY_OVERRIDES` 中为每个新数据集提供手写文案。

---

### Step 3 — 预览渲染

Render a quick half-resolution vertical preview before overwriting final outputs:

```bash
pnpm video:treemap -- --slug <slug> --duration 12 --output-dir output/preview --scale 0.5 --no-landscape --no-pad
```

Extract a contact sheet:

```bash
ffmpeg -y -i output/preview/<slug>.mp4 \
  -vf "fps=1,scale=180:-1,tile=6x2" \
  -frames:v 1 output/preview/<slug>-sheet.jpg
```

Extract the main treemap frame:

```bash
ffmpeg -y -i output/preview/<slug>.mp4 \
  -vf "select='eq(n,120)',scale=540:-1" \
  -frames:v 1 output/preview/<slug>-main.jpg
```

Check that:

- The treemap fills its framed area.
- Tile colors are readable and not too saturated.
- Big labels are not covered by region headers.
- Small tiles do not contain cramped text.
- Closing logo text is visible.

### Step 4 — 正式渲染

```bash
pnpm video:treemap -- --slug <slug> --duration 12
```

This writes:

```bash
output/<slug>.mp4
output/<slug>-padded-1080x2400.mp4
output/<slug>-landscape-1920x1080.mp4
output/props/<slug>.json
```

### Step 5 — 验证

Run typecheck:

```bash
pnpm typecheck
```

Confirm dimensions and duration:

```bash
for f in output/<slug>.mp4 output/<slug>-padded-1080x2400.mp4 output/<slug>-landscape-1920x1080.mp4; do
  printf '%s\n' "$f"
  ffprobe -v error -select_streams v:0 \
    -show_entries stream=width,height \
    -show_entries format=duration \
    -of default=noprint_wrappers=1 "$f"
done
```

Generate final review frames:

```bash
ffmpeg -y -i output/<slug>.mp4 \
  -vf "fps=1,scale=180:-1,tile=6x2" \
  -frames:v 1 output/<slug>-final-sheet.jpg

ffmpeg -y -i output/<slug>.mp4 \
  -vf "select='eq(n,330)',scale=540:-1" \
  -frames:v 1 output/<slug>-logo.jpg
```

## Quality Checklist

Before telling the user it is done:

- `pnpm typecheck` passes.
- Final vertical video is `1080x1920`.
- Padded video is `1080x2400`.
- Landscape video is `1920x1080`.
- Treemap tile area is filled, with no unexplained blank regions.
- Largest tiles have readable large labels.
- Medium tiles show value and percent where space allows.
- Color palette is light, low-saturation, and varied.
- Closing logo/card is visible and left-aligned.
- Mention any Remotion warnings that appeared, especially the known `zod` version warning.

## Known Warning

The current install may emit:

```text
Version mismatch: zod installed 3.23.8, required 4.3.6
```

If rendering succeeds, this warning is non-blocking. If rendering fails with Remotion/package errors, fix the Remotion dependency versions before changing video code.
