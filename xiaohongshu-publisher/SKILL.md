---
name: xiaohongshu-publisher
description: 小红书内容发布 Skill — 自动完成内容创作→格式校验→视频/图文上传→存草稿的完整流程。支持 AI 辅助文案、多种发布方案、安全铁律（只存草稿不自动发布）。
tags:
  - xiaohongshu
  - 小红书
  - rednote
  - social-media
  - content-publishing
  - 内容发布
  - 自媒体
trigger:
  - 发小红书
  - 小红书发布
  - 发笔记
  - 小红书笔记
  - publish xiaohongshu
  - 小红书发帖
  - 小红书视频
  - 小红书图文
  - 发布小红书
  - xiaohongshu post
---

# 小红书发布 Skill

## 技能觸發

用戶說以下任一意圖即觸發：
- 发小红书 / 发笔记 / 发一篇小红书
- 发布到小红书 / 小红书发布
- 帮我写一篇小红书笔记 / 小红书文案
- 这个视频/图片发小红书
- 小红书发帖 / 小红书投稿
- publish to xiaohongshu / xiaohongshu post

## 前置檢查

**小红书项目目录**：`/Users/Administrator/projects/xiaohongshu-skill/`

**已安装的相关技能**：
- `rednote-skill` — Playwright 自动化操作小红书（~/.agents/skills/rednote-skill/）
- `xhs-cli` — 小红书 CLI 工具（~/.agents/skills/xhs-cli/）
- `social-push` — 多平台内容推送（~/.agents/skills/social-push/）
- `xiaohongshu-content` — 小红书内容创作 Skill（~/projects/xiaohongshu-skill/skills/xiaohongshu-content/SKILL.md）

**依赖检查**：

```bash
# 检查必要工具
which python3 || echo "需要安装 Python 3"
npx playwright --version 2>/dev/null || echo "需要安装 Playwright"
npm list -g agent-browser 2>/dev/null || echo "agent-browser 可选安装"
```

**项目脚本目录**：`/Users/Administrator/projects/xiaohongshu-skill/scripts/`

---

## 插件与扩展（参考 history-video-publisher 设计）

### Tampermonkey 脚本（推荐）

一键填入小红书发布表单，配合 publish.json 使用。

```bash
# 打开 Tampermonkey 仪表盘 → 实用工具 → 导入
# 选择文件：
open ~/projects/xiaohongshu-skill/extensions/tampermonkey/xhs-publisher.user.js
```

**功能**：
- 在 `creator.xiaohongshu.com/*` 页面显示浮动面板
- 支持上传 `publish.json` 或直接粘贴 JSON
- 一键填入标题 + 正文 + 话题标签
- 查找并点击「暂存草稿」按钮
- 拖曳面板位置

**首次安装**：打开 Chrome → Tampermonkey 扩展 → 创建新脚本 → 粘贴内容 → 保存

### Chrome 扩展（完整版）

```bash
# 加载扩展：
# 1. 打开 chrome://extensions/
# 2. 开启右上角「开发者模式」
# 3. 点击「加载已解压的扩展程序」
# 4. 选择目录：
open ~/projects/xiaohongshu-skill/extensions/chrome/
```

**功能**：
- `manifest.json` — Manifest V3 规格
- `background.js` — Cookie 导入/导出、登录状态检查
- `content.js` — 注入发布页面，处理表单填写、暂存草稿
- `popup.html` + `popup.js` — 扩展弹窗界面

### JSON 数据格式（publish.json）

发布数据的标准格式，供 Tampermonkey 脚本和 Chrome 扩展读取：

```json
{
  "slug": "adhd-radial-thinking",
  "platform": "xiaohongshu",
  "contentType": "video",
  "title": "作为 ADHD，我的脑子终于被 AI 可视化了一次 🧠💥",
  "content": "正文内容…",
  "hashtags": ["#ADHD", "#ADHDer", "#神经多样性"],
  "files": {
    "video": "radial-thinking-with-music.mp4",
    "images": []
  }
}
```

**完整 schema** 见：`data/templates/publish.schema.json`
**内容模板库** 见：`data/templates/content-template.json`

---

## 工作流（嚴格按此順序執行）

### Step 0: 需求确认

先确认用户要发布的内容类型：

```json
// AskUserQuestion 收集以下信息
{
  "内容类型": "视频笔记 | 图文笔记 | 纯文字笔记",
  "发布方式": "AI 辅助创作 | 用户有现成内容",
  "是否有素材": "有视频/图片 | 纯文字 | 需要 AI 生成"
}
```

- 如果用户只说"发这个"但没给标题/正文 → 进入 **Step 1 内容创作**
- 如果用户给了完整素材 → 跳到 **Step 2 内容校验**

---

### Step 1: 内容创作

调用 `xiaohongshu-content` 技能或直接参考其 SKILL.md 来创作内容。

**创作要素**：

1. **标题（≤20 字）**：
   - 从 `skills/xiaohongshu-content/SKILL.md` 中选择标题公式
   - 推荐：数字型、悬念型、痛点型、人设型
   - 先出 3 个版本让用户选择

2. **正文（≤1000 字）**：
   - 开头钩子 → 正文展开 → 结尾引导
   - 内容类型：干货/种草/故事/测评/Vlog
   - 参考范文在 `skills/xiaohongshu-content/references/`

3. **话题标签（≤10 个）**：
   - 分层策略：1-2 个大词 + 2-3 个中词 + 2-3 个长尾词
   - 加上 1-2 个与内容强相关的精准词

4. **封面图（图文笔记必选，视频可选）**：
   - 推荐尺寸 3:4（如 1080×1440）
   - 封面风格建议

**用户确认**：
- 展示标题、正文、标签给用户
- 用户可修改后再进入下一步

---

### Step 2: 内容格式校验

对有素材的内容（视频/图片路径），先校验格式：

```bash
bash /Users/Administrator/projects/xiaohongshu-skill/scripts/validate-content.sh \
  --title "标题" \
  --content content.txt \
  --images <图片数量>
```

**校验项**：
- ✅ 标题 ≤ 20 字
- ✅ 正文 ≤ 1000 字
- ✅ 图片数量 1-9 张
- ✅ 标签 ≤ 10 个
- ✅ 敏感词检测

如果校验不通过，提示用户修改。

---

### Step 3: 环境与登录检查

#### 前置准备：安装插件/扩展

```bash
# ── Tampermonkey 脚本（推荐）──
# 打开 Tampermonkey → 实用工具 → 导入 → 选择文件
open ~/projects/xiaohongshu-skill/extensions/tampermonkey/xhs-publisher.user.js

# ── Chrome 扩展（完整版，需要时加载）──
# 打开 chrome://extensions/ → 开发者模式 → 加载已解压的扩展
# 选择目录：
open ~/projects/xiaohongshu-skill/extensions/chrome/
```

#### 方案选择（按优先级）：

| 优先级 | 方案 | 内容类型 | 插件支持 | 说明 |
|--------|------|----------|----------|------|
| ⭐ | Playwright 独立浏览器 | 视频/图文/文字 | — | 不干扰用户 Chrome，推荐 |
| ⭐⭐ | Chrome 扩展 + 浏览器 | 视频/图文/长文 | ✅ Cookie 管理 + 一键填入 | 直接在用户 Chrome 中操作 |
| ⭐⭐⭐ | agent-browser + Chrome 远程调试 | 图文/长文 | ✅ 需配合 Tampermonkey | 需 Chrome 带调试端口启动 |
| ⭐⭐⭐⭐ | xhs-cli | 图文 | — | CLI 直发，速度最快 |

#### 3.1 Playwright 方案（推荐）

```python
from playwright.async_api import async_playwright
import asyncio

XHS_PROFILE = "/tmp/xhs-chrome-profile"

async def launch_xhs_browser():
    """启动 Playwright 浏览器，使用独立 Profile 保存登录态"""
    async with async_playwright() as p:
        browser = await p.chromium.launch_persistent_context(
            user_data_dir=XHS_PROFILE,
            headless=False,
            args=["--window-size=1400,900"]
        )
        page = browser.pages[0] if browser.pages else await browser.new_page()
        await page.goto("https://creator.xiaohongshu.com/login")
        # 等待用户手动登录
        while "login" in page.url:
            await asyncio.sleep(3)
        print("✅ 登录成功，Cookie 已保存在", XHS_PROFILE)
```

**首次使用**：Playwright 打开登录页面，用户手动扫码登录一次，Cookie 保存在 `/tmp/xhs-chrome-profile`
**后续使用**：Profile 复用，无需重复登录

#### 3.2 Chrome 扩展方案（集成版）

利用 Chrome 扩展的 Cookie 管理和一键填入功能，直接在用户日常 Chrome 中操作。

**步骤**：

```bash
# 1. 启动 Chrome（使用 XHS Publisher 扩展）
#    如果已安装扩展，Chrome 启动后自动加载

# 2. 打开小红书创作者平台
#    在 Chrome 中打开：
open -a "Google Chrome" "https://creator.xiaohongshu.com/publish/publish?source=official&target=video"
```

**Chrome 扩展弹窗功能**：
- 📄 显示当前页面类型（视频/图文/长文/登录）
- ✅ 检查登录状态（Cookie 数量）
- 📝 **一键填入**：从剪贴板读取 publish.json 自动填写表单
- 💾 **暂存草稿**：查找并点击暂存草稿按钮
- 📋 **导出 Cookie**：导出登录态到剪贴板（备份或迁移）

**publish.json 准备**：
```bash
# 生成 publish.json（Step 1/2 完成后自动生成）
# 格式见 data/templates/publish.schema.json
# 内容包含：title, content, hashtags, files

# 复制到剪贴板供扩展使用
cat output/publish.json | pbcopy
```

#### 3.3 agent-browser 方案

```bash
# 1. 确保 Chrome 已关闭，然后重新启动（必须带调试端口）
pkill -9 -f "Google Chrome" 2>/dev/null
open -na "Google Chrome" --args --remote-debugging-port=9222

# 2. 等待 Chrome 启动
sleep 5

# 3. 连接并对接到小红书创作者平台
agent-browser --auto-connect open "https://creator.xiaohongshu.com/publish"

# 4. 如果需要登录（首次），手动完成
agent-browser --auto-connect snapshot -i

# 5. 配合 Tampermonkey 脚本使用
#    打开 Tampermonkey 面板 → 上传 JSON → 一键填入
```

> ⚠️ **注意**：此方案需要用户关闭所有 Chrome 窗口再重启，会打断用户当前工作。优先推荐无干扰的 Playwright 方案。

#### 3.4 xhs-cli 方案（图文专用）

```bash
# 检查登录状态
xhs status

# 如未登录
xhs login          # 自动提取 Chrome Cookie
# 或
xhs login --qrcode # QR 扫码
```

---

### Step 4: 发布（根据内容类型选择路径）

#### 路径 A：视频笔记发布（推荐用 Playwright）

```python
# 核心逻辑（伪代码）
async def publish_video_note(video_path, title, content, tags):
    # 1. 打开视频发布页面
    await page.goto("https://creator.xiaohongshu.com/publish/publish?source=official&target=video")
    
    # 2. 上传视频
    file_input = await page.query_selector('input[type="file"]')
    await file_input.set_input_files(video_path)
    
    # 3. 等待视频上传完成（小红书处理视频需要时间）
    await asyncio.sleep(15)  # 实际需要通过轮询检测上传状态
    
    # 4. 填写标题
    title_input = await page.query_selector('[placeholder*="标题"]')
    await title_input.fill(title)
    
    # 5. 填写正文
    content_area = await page.query_selector('[contenteditable="true"]')
    await content_area.fill(content)
    
    # 6. 添加话题标签
    for tag in tags[:10]:
        await content_area.type(f" #{tag}")
        await asyncio.sleep(0.5)
    
    # 7. ⚠️ 安全铁律：检查是否有暂存草稿按钮
    draft_btn = await page.query_selector('text="暂存"')
    if draft_btn:
        await draft_btn.click()
    else:
        # 没有暂存按钮 → 让用户手动决定
        print("⚠️ 未找到暂存按钮，已填写完毕请用户手动确认")
```

**操作要点**：
- 用 `set_input_files()` 上传视频
- 视频上传后等 10-20 秒让小红书处理
- 标题用 `fill()`，正文用 `fill()` 或 `type()`
- 标签以 `#标签` 格式在正文末尾添加

#### 路径 B：图文笔记发布（Playwright / agent-browser / xhs-cli 三选一）

**方案 1：Playwright（推荐）**

```python
async def publish_image_note(image_paths, title, content, tags):
    await page.goto("https://creator.xiaohongshu.com/publish/publish?source=official&target=image")
    
    # 上传图片（支持多张）
    for img_path in image_paths:
        file_input = await page.query_selector('input[type="file"]')
        await file_input.set_input_files(img_path)
        await asyncio.sleep(2)
    
    # 填写标题和正文
    await page.fill('[placeholder*="标题"]', title)
    await page.fill('[contenteditable="true"]', content)
    
    # 添加话题
    for tag in tags[:10]:
        await page.type('[contenteditable="true"]', f" #{tag}")
        await asyncio.sleep(0.5)
    
    # 暂存草稿
    draft_btn = await page.query_selector('text="暂存草稿"')
    if draft_btn:
        await draft_btn.click()
```

**方案 2：agent-browser**

```bash
# 按照 social-push 的小红书图文 workflow
agent-browser --auto-connect open "https://creator.xiaohongshu.com/publish/publish?source=official&target=image"
agent-browser --auto-connect snapshot -i
agent-browser --auto-connect upload @e1 "{图片路径}"
agent-browser --auto-connect fill @e11 "{标题}"
agent-browser --auto-connect fill ".ProseMirror" "{正文内容}"
agent-browser --auto-connect type ".ProseMirror" "#{话题}"
agent-browser --auto-connect press "Enter"
agent-browser --auto-connect click @e14  # 暂存草稿
```

**方案 3：xhs-cli（最快速，仅图文）**

```bash
xhs post "标题" --image photo1.jpg --image photo2.jpg --content "正文"
```

#### 路径 C：纯文字笔记发布

```bash
# 使用 xhs-cli（无图）
xhs post "标题" --content "正文内容"

# 或使用 social-push 长文 workflow
agent-browser open "https://creator.xiaohongshu.com/publish/publish?source=official&target=article"
```

---

### Step 5: ⚠️ 安全铁律（严格执行）

```
🔐 安全铁律 — 永远只存草稿，禁止自动发布

1. 所有自动化操作的最后一步必须是「暂存草稿」
2. 如果发布页面没有「暂存草稿」按钮：
   → 填完所有内容后告知用户
   → 保持浏览器打开让用户手动确认
3. 禁止自动点击「发布笔记」或「发布」按钮
4. 发布前让用户做最后确认
```

**不同发布方式的草稿策略**：

| 发布方式 | 草稿支持 | 策略 |
|----------|----------|------|
| Playwright 图文页 | ✅ 有「暂存草稿」 | 自动存草稿 |
| agent-browser 图文页 | ✅ 有「暂存」按钮 | 点击暂存 |
| Playwright 视频页 | ❌ 无暂存按钮 | 填完通知用户，浏览器不关 |
| xhs-cli | ❌ 直接发布 | 不在自动化中使用，或先改脚本 |
| social-push | ✅ 暂存 | 自动存草稿 |

---

### Step 6: 汇总汇报

向用户汇报最终结果：

```
✅ 小红书发布流程完成！

📋 内容摘要
━━━━━━━━━━━━━━━━━━━━━━━
📌 标题：xxx
📝 正文：xxx 字
🏷️ 标签：#xxx #xxx #xxx
📎 素材：已上传
━━━━━━━━━━━━━━━━━━━━━━━

💾 状态：已存为草稿
📍 位置：小红书创作者平台 → 草稿箱
🔗 链接：https://creator.xiaohongshu.com/draft

下一步：
1. 打开草稿箱检查内容
2. 确认无误后手动点击「发布」
3. 发布后可在「笔记管理」查看数据
```

---

## References

### 内容创作
- `xiaohongshu-content` 技能：`/Users/Administrator/projects/xiaohongshu-skill/skills/xiaohongshu-content/SKILL.md`
- 干货范文：`skills/xiaohongshu-content/references/template-good-stuff.md`
- 种草范文：`skills/xiaohongshu-content/references/template-seed-planting.md`
- 故事范文：`skills/xiaohongshu-content/references/template-storytelling.md`

### 工具脚本
- 环境初始化：`scripts/init-env.sh`
- 内容校验：`scripts/validate-content.sh`
- 一键发布：`scripts/quick-publish.sh`
- 发布前清单：`scripts/publish-checklist.sh`
- 图片处理：`scripts/image-process.sh`

### SOP 文档
- 完整发布 SOP：`docs/publishing-sop.md`

### 扩展与插件
- Tampermonkey 脚本：`extensions/tampermonkey/xhs-publisher.user.js` — 一键填入发布表单
- Chrome 扩展：`extensions/chrome/` — Cookie 管理 + 表单自动填写
- publish.json 格式：`data/templates/publish.schema.json`
- 内容模板库：`data/templates/content-template.json`

### 已安装技能
- rednote-skill：`~/.agents/skills/rednote-skill/` — Playwright 操作小红书
- xhs-cli：`~/.agents/skills/xhs-cli/` — 小红书 CLI
- social-push：`~/.agents/skills/social-push/` — 多平台内容推送
  - 小红书图文 workflow：`references/小红书图文.md`
  - 小红书长文 workflow：`references/小红书长文.md`

---

## FAQ

### Q: 为什么不用 agent-browser 而用 Playwright？
A: agent-browser 需要 Chrome 以 `--remote-debugging-port=9222` 启动，
这会强制关闭用户现有 Chrome 再重启，影响用户体验。
Playwright 启动自己独立的 Chromium 实例，不打扰用户正在使用的 Chrome。

### Q: 视频发布为什么没有暂存草稿？
A: 小红书创作者平台的视频发布页面目前没有「暂存草稿」按钮。
所以视频内容填完后，脚本会保持浏览器打开，让用户手动决定是否发布。

### Q: 登录状态能保持多久？
A: Playwright Profile 模式下，Cookie 保存在 `/tmp/xhs-chrome-profile`，
通常能保持数天到数周。过期后重新扫码登录即可。

### Q: xhs-cli 可以直接发布吗？
A: xhs-cli 的 `post` 命令是直接发布的，没有草稿中间态。
建议只在测试环境使用，正式发布走 Playwright 草稿流程。
