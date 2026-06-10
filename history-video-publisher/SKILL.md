---
name: history-video-publisher
description: 自動選題+渲染影片+生成發布元數據的 SOP。觸發後從 shapeof.world 挑 3 個主題讓你選，渲染後自動生成 publish.json 和影片放在一起。每次渲染完自動產出抖音發布用 JSON，配合 Tampermonkey 腳本一鍵填入。
---

# History Video Publisher

## 技能觸發

用戶說以下任一意圖即觸發：
- 發布影片 / 發抖音 / 選題發片
- 今天發什麼 / 推薦主題
- 自動選題 / video publisher
- 生成發布素材 / publish

## 前置檢查

技能目錄：`~/.agents/skills/history-video-maker`

shapeof.world 數據目錄：`/Users/Administrator/Documents/GitHub/shapeof.world/src/data/history/`

## 依賴

```bash
# opencli — 全平台熱榜抓取（laohan-redian 依賴）
# 已安裝版本 1.8.3，全局位置
npm install -g @jackwener/opencli

# Chrome 擴展（必裝，否則熱榜 API 回傳 BROWSER_CONNECT 錯誤）
# 已下載到 ~/.claude/opencli-extension/
# 手動安裝：
#   1. 打開 Chrome → chrome://extensions/
#   2. 開啟右上角「Developer mode」
#   3. 點「Load unpacked」→ 選擇 ~/.claude/opencli-extension/
#   4. 確認 extension 已連接：opencli doctor
```

## 工作流（嚴格按此順序執行）

### Step 1: 建立可用 dataset 清單

收集以下兩個來源的所有 `.json` 文件（排除 `.ts` 和非歷史類文件）：

1. **shapeof.world 歷史數據**：`/Users/Administrator/Documents/GitHub/shapeof.world/src/data/history/*.json`
2. **技能自帶數據**：`~/.agents/skills/history-video-maker/data/history/*.json`

對每個文件讀取其 `slug` 和 `title` 字段，構建可用清單。

### Step 1.5 (可选)：热点搜索 — 走热点模式

**入口**：在 Step 1 完成后，先询问用户是否要走热点模式。

> 询问话术：「要结合今日热点来选题吗？输入 **H** 走热点模式，或直接按 **Enter** 跳过走常规随机选题流程。」

**用户输入 H** 时执行以下流程：

#### 1.5.1 调用 laohan-redian 获取当日热点

触发技能对话抓取热点：

```bash
# 调用 laohan-redian skill 获取当日热点简报
# 直接调用它会输出到 output/热点-YYYY-MM-DD.md
```

读取热点文件：
```bash
TODAY=$(date +%Y-%m-%d)
REDIAN_FILE="$PWD/output/热点-${TODAY}.md"

if [ -f "$REDIAN_FILE" ]; then
  echo "✅ 热点简报已存在：$REDIAN_FILE"
else
  echo "⚠️ 热点简报未生成，提示用户手动运行"抓热点"或跳过"
fi
```

抓取完成后，读取热点文件的 **🔥 高价值热点（多平台共振）** 和 **⭐ 值得关注（2 来源）** 两个章节的内容。

#### 1.5.2 AI 分析热点与历史 dataset 的关联度

将热点列表与 Step 1 建立的可用 dataset 清单进行交叉分析，判断每个 dataset 是否与热点话题相关：

1. **热点话题的关键词**：提取每个热点话题的关键实体词汇
2. **dataset 标题/摘要匹配**：将热点关键词与 dataset 的 `title`、`summary`、`entities` 进行余弦相似度匹配
3. **匹配阈值**：至少有一个热点关键词与 dataset 描述的实体/地区/时间段重叠

**交叉匹配示例**：
- 如果热点中有"中美芯片""科技竞争" → 匹配 dataset 中关于中美GDP、科技排位赛等历史数据
- 如果热点中有"汽车销量""新能源汽车" → 匹配 car-sales-race 等数据集
- 如果热点中有"人口""老龄化" → 匹配人口相关的历史排位数据

#### 1.5.3 推荐匹配的热点主题（双路线）

**路线 A：匹配已有 dataset（匹配度 ≥ 1 条）**
- 按匹配度排序，取前 3 个推荐
- 展示格式与之前一致，标注 🔗 关联热点

**路线 B：匹配度为 0 或用户想创作新内容 → 生成新排位赛视频**
- 当匹配度为 0 时自动启用路线 B
- 当有匹配但用户输入 **N** 时也可进入路线 B

将两条路线合并展示给用户：

```
📋 基于今日热点推荐以下主题：

🔥 热点关联：今日热点话题 — [热点标题]

① 【匹配的已有 Dataset】
   ...

② 【匹配的已有 Dataset】
   ...

🆕 新创作路线（基于热点生成新视频）：
    
③ 人形机器人落地部署 → 生成「全球机器人保有量排位赛」
④ OpenAI IPO → 生成「全球AI公司估值排位赛」
⑤ 中国2万亿AI基建 → 生成「全球AI基础设施投资排位赛」

提示：输入编号选择已有数据 1/2，或输入新路线编号 3/4/5 生成新视频，
或直接按 Enter 跳过走常规随机选题
```

#### 1.5.4 用户选择

- 用户选择已有 dataset 编号 → 跳转到 Step 5（常规渲染流程）
- 用户选择新路线编号 → 进入 **Step 1.5.5 热点调研生成新视频**
- 用户按 Enter 跳过 → 回退到 Step 2 常规随机选题

---

#### Step 1.5.5：热点调研 → 生成新 dataset → 渲染新视频

**适用场景**：用户选择了基于热点创作新排位赛视频。

**执行流程**：

**① 热点调研**
- 对选取的热点话题进行 WebSearch 深度搜索
- 搜索该话题相关的排位/排名/竞赛类数据
- 至少要搜索 3 组不同关键词，确保数据覆盖面和准确性
- 搜索来源优先：Wikipedia、权威统计机构(IFR/OICA/IMF/WB等)、行业报告、公司年报

**② 生成 dataset JSON**
- 根据调研结果，按照 shapeof.world 标准数据格式编写 dataset JSON
- JSON 结构参考已有数据集（如 `nev-sales-race.json`）
- 关键字段：`slug`、`title`、`titleEn`、`summary`、`sourceLabel`、`sourceUrl`
- `frames`：按年份排列的 { year, total, items: [{ code, name, region, value, rank }] }
- `entities`：每个实体附配色（用标准配色模板生成）
- 数据年份范围至少 5 年以上，最好 10 年+ 有趋势感
- 保存到 `~/.agents/skills/history-video-maker/data/history/<slug>.json`

**③ 自动渲染视频**
- 跳转 Step 5（确保 dataset 存在）→ Step 6（渲染）→ 后续流程
- 渲染完成后按常规流程生成 publish.json 和发布素材

**数据质量标准**：
- 引用的数据需注明来源（sourceUrl）
- 对于无法精确获取的历史数据，可使用权威机构估算值，并标注含 AI 估算
- 每个年份的 entities 数量不低于 3 个、不超过 25 个
- rank 字段必须连续且与 value 排序一致

---

### Step 2: 隨機挑選 3 個主題

從 Step 1 的清單中隨機選取 3 個不重複的 dataset。

對每個 dataset，讀取其 `title`、`summary`、`startYear`、`endYear`、`unit`、`valueKind` 和 `entities` 數量。

### Step 3: 展示給用戶

用以下格式展示 3 個選項：

```
📋 今天推薦發布這 3 個主題：

① 【標題】
   摘要：xxx
   時間跨度：1950 → 2024
   實體數量：24
   單位：輛

② 【標題】
   摘要：xxx
   ...

③ 【標題】
   ...

請輸入編號 1/2/3 選擇，或輸入 N 跳過（換一批），或 Q 取消。
```

### Step 4: 處理用戶選擇

- **用戶輸入 1/2/3**：選中對應 dataset，進入 Step 5
- **用戶輸入 N**：回到 Step 2，重新選 3 個
- **用戶輸入 Q**：取消，結束
- **其他輸入**：提示重新輸入

### Step 5: 確保 dataset 存在於技能目錄

檢查選中的 dataset 是否存在於 `~/.agents/skills/history-video-maker/data/history/<slug>.json`

- 如果不存在：從 shapeof.world 複製過去
  ```bash
  cp "/Users/Administrator/Documents/GitHub/shapeof.world/src/data/history/<slug>.json" ~/.agents/skills/history-video-maker/data/history/
  ```
- 如果已存在：跳過

### Step 6: 渲染影片

在技能目錄執行渲染：

```bash
cd ~/.agents/skills/history-video-maker
pnpm install 2>/dev/null  # 確保依賴安裝
pnpm video:history -- --slug <slug>
```

等待渲染完成，輸出文件在 `./output/` 目錄。

### Step 7: 生成 publish.json

渲染完成後，讀取 dataset 的元數據，生成發布用 JSON。

**publish.json 格式**：

```json
{
  "slug": "car-sales-race",
  "platformTitle": "車企銷售排位賽：全球汽車巨頭沉浮錄",
  "title": "全球汽車銷量排名重新洗牌",
  "hashtags": ["#汽车", "#销量", "#全球排名", "#数据可视化"],
  "description": "從 1950 年到 2025 年，看全球各大汽車製造商銷量排位的驚人變化。",
  "coverHeadline": "全球車企銷量 / 重新洗牌",
  "coverKicker": "1950 → 2025 · 全球汽車銷量",
  "summary": "追蹤全球各大汽車製造商從 1950 年至今的銷量排位變化。數據來源包括 OICA、公司年報及行業歷史記錄。",
  "sourceLabel": "OICA · 公司年報 · 行業歷史數據",
  "sourceUrl": "https://www.oica.net/category/production-statistics/",
  "files": {
    "video": "car-sales-race-padded-1080x2400.mp4",
    "landscape": "car-sales-race-landscape-1920x1080.mp4",
    "json": "car-sales-race-publish.json"
  }
}
```

**hashtags 生成規則**（**严格控制在 5 个以内**）：
- 從 dataset 的 entities 中提取 1-2 個代表性實體/區域名作為話題
- **🔥 如果该视频是由热点触发生成的（路线B）**：必须包含触发热点的相关标签（1-2 个）
  - 例如：热点"人形机器人落地部署" → 添加 `#人形机器人`
  - 例如：热点"OpenAI IPO" → 添加 `#OpenAI`
- 加上 1 個數據類別通用话题（如「#数据可视化」「#排名」）
- **每個 hashtag 以 `#` 開頭**，**总计不超过 5 个**

**platformTitle 生成規則**：
- 使用 dataset 的 `title` 字段
- 如果 title 太長（>25字），可適當縮短
- 確保包含具體實體名+指標

將 publish.json 寫入 `./output/<slug>-publish.json`。

### Step 8: 組織歸檔 — 按影片名+日期建立資料夾

將所有產出檔案整理到專用目錄：

```bash
# 目標基礎目錄
BASE_DIR="/Users/Administrator/Desktop/ai项目/26年/视频生成"

# 資料夾名稱：影片名_YYYY-MM-DD
SLUG="<slug>"
DATE=$(date +%Y-%m-%d)
DEST="$BASE_DIR/${SLUG}_${DATE}"

# 建立資料夾
mkdir -p "$DEST"

# 搬移所有產出檔案
cp "output/${SLUG}.mp4" "$DEST/"
cp "output/${SLUG}-publish.json" "$DEST/"
cp "output/${SLUG}-publish.md" "$DEST/"

echo "✅ 檔案已歸檔至：$DEST"
```

流程：
1. 在 `~/Desktop/ai项目/26年/视频生成/` 下建立 `${slug}_YYYY-MM-DD` 資料夾
2. 將影片、publish.json、publish.md **複製**到該資料夾（保留 output/ 原始檔）
3. 記錄目標路徑供彙報

### Step 9: 自動打開抖音創作者平台

渲染完成後，用 macOS 命令自動在 Chrome 中打開抖音上傳頁面：

```bash
open -a "Google Chrome" https://creator.douyin.com/
```

如果 Chrome 未運行則啟動它，已運行則新建標籤頁打開。

### Step 10: 彙報結果

向用戶彙報最終結果：

```
✅ 渲染完成！

主題：【標題】

📂 檔案已歸檔至：
   /Desktop/ai项目/26年/视频生成/<slug>_YYYY-MM-DD/
   ├── 🎬 <slug>.mp4
   ├── 📋 <slug>-publish.json
   └── 📝 <slug>-publish.md

🌐 Chrome 已自動打開 creator.douyin.com

下一步操作：
1. 在抖音頁面拖入影片（從上面資料夾拖入）
2. 打開 publish.json，複製全文
3. 貼到 Tampermonkey 面板 → 一鍵填入
4. 檢查後發布
```

### Step 11: 也生成 MD 版本（便於查看）

同時輸出 publish.md，內容為人類可讀的發布文案，方便直接複製貼上：

```markdown
# 發布文案

## 標題
全球汽車銷量排名重新洗牌

## 話題
#汽車 #銷量 #全球排名 #數據可視化

## 簡介
從 1950 年到 2025 年，看全球各大汽車製造商銷量排位的驚人變化。
資料來源：OICA · 公司年報 · 行業歷史數據
```
