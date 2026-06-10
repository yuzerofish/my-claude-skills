import type {TreemapVideoCopy, TreemapVideoData} from '../types/treemap-video';

const COPY_OVERRIDES: Record<string, TreemapVideoCopy> = {
  'sample-treemap-dataset': {
    platformTitle: '义乌市场销售额排名，哪个品类最赚钱？',
    coverHeadline: '义乌市场 / 销售额大拆解',
    coverSubline: '日用百货独占鳌头，五大区域销售额揭秘',
    coverKicker: '2024 · 义乌指数',
    coverBadge: '2,798 亿',
    hook: '义乌国际商贸城 2,798 亿销售额，都来自哪些品类？',
    insightCards: [
      {title: '日用百货是最大品类', detail: '四区日用百货贡献 480 亿，占总销售额 17.2%'},
      {title: '五大区域差距明显', detail: '销售额从 228 亿到 480 亿，四区规模远超三区'},
    ],
    sourceDisclosure: '数据来源：义乌指数 / 市场调研 / 2024年估算',
  },
  'human-lifetime-75-years-breakdown': {
    platformTitle: '人的一生75年，你花最多时间在做什么？',
    coverHeadline: '人的一生 / 时间都去哪了',
    coverSubline: '睡觉25年、刷手机6年、真正开心只有3年',
    coverKicker: '75年人生时间分配',
    coverBadge: '75 年',
    hook: '一个普通人75年的人生，时间都分配给了什么？',
    insightCards: [
      {title: '你睡了整整25年', detail: '占人生的三分之一，比工作+通勤加起来还多一倍'},
      {title: '真正开心只有3年', detail: '75年里只有3年真正感到快乐，仅占人生的4%'},
      {title: '刷手机6年超过通勤', detail: '智能手机普及后，刷手机时间（6年）已远超通勤（3年）'},
    ],
    sourceDisclosure: '数据来源：AI 估算 / 生活时间统计',
  },
  'global-ai-inference-token-consumption-by-model-series': {
    platformTitle: '全球AI模型Token消耗排名，ChatGPT独霸近半',
    coverHeadline: '全球1万亿Token / 都喂给了谁',
    coverSubline: 'GPT每天4500亿、Claude 1800亿、中国模型合计1000亿',
    coverKicker: '2026 · AI推理Token分布',
    coverBadge: '1 万亿/日',
    hook: '全球每天 AI 模型处理 1 万亿 Token，都来自哪些模型家族？',
    insightCards: [
      {title: 'GPT系列独占近半壁江山', detail: 'GPT系列每天处理 4500 亿 Token，占全球 AI 推理的 45%'},
      {title: 'Claude排第三', detail: 'Claude 系列每天 1800 亿 Token，仅次于 GPT 和 Gemini'},
      {title: '中国模型正在追赶', detail: 'Qwen + DeepSeek 合计每天 1000 亿 Token，占比 10%'},
    ],
    sourceDisclosure: '数据来源：AI 估算 / 2026年',
  },
  'claude-managed-agents-use-cases': {
    platformTitle: '企业AI Agent都在做什么？数据报表和搜索占了七成',
    coverHeadline: '企业AI Agent / 都在做什么',
    coverSubline: '数据报表38%、搜索与合规32%、运营自动化30%',
    coverKicker: '2026 · Claude Managed Agents',
    coverBadge: '企业AI用例',
    hook: 'Claude Managed Agents 三大应用场景，企业最需要什么？',
    insightCards: [
      {title: '数据报表是最热场景', detail: '定时报表+每日摘要合计 38%，企业最需要自动化信息汇总'},
      {title: '搜索与合规占32%', detail: '跨账户搜索和合规扫描是企业第二大刚需'},
      {title: '招聘自动化正在兴起', detail: 'Rakuten 等团队已用 Agent 实现自动招聘提醒'},
    ],
    sourceDisclosure: '数据来源：Claude Blog / 2026年6月',
  },
  'ai-token-consumption-by-country': {
    platformTitle: '全球AI Token消耗地图：中美两国拿走60%',
    coverHeadline: 'AI Token 热力图 / 谁在消耗算力',
    coverSubline: '中国32%、美国28%，全球推理流量正在向少数国家集中',
    coverKicker: '2026 · 全球AI推理Token',
    coverBadge: '60%',
    hook: '全球 AI Token 消耗，正在被哪些国家和地区拉开差距？',
    metricCaption: '面积越大，AI Token 消耗占比越高',
    insightEyebrow: '三条算力流向',
    insightHeadline: 'AI 的使用热力，正在向中美和亚洲集中',
    insightBadge: 'AI',
    insightCards: [
      {title: '中美合计超六成', detail: '中国32% + 美国28%，两国占了全球AI推理Token的60%'},
      {title: '印度人口红利尚未释放', detail: '印度虽拥有全球最多的ChatGPT月活，但人均消耗仅为美国的1/16'},
      {title: '亚洲主导全球AI推理', detail: '中国+亚太其他合计49%，亚洲已占全球AI推理的半壁江山'},
    ],
    sourceDisclosure: '数据来源：AI 估算 / OpenRouter / Anthropic / 多源综合 / 2026年',
  },
};

export function buildDefaultTreemapCopy(data: TreemapVideoData): TreemapVideoCopy {
  const topTwo = data.tree.children?.slice(0, 2).map((c) => c.name) ?? [];
  return {
    platformTitle: data.title,
    coverHeadline: `${data.title} / 数据拆解`,
    coverSubline: topTwo.length >= 2 ? `${topTwo[0]}与${topTwo[1]}领跑` : undefined,
    coverKicker: data.summary ?? data.sourceLabel,
    coverBadge: data.totalDisplay ?? formatFallbackTotal(data),
    hook: buildDefaultHook(data),
    metricCaption: buildMetricCaption(data),
    insightEyebrow: '三个关键结论',
    insightHeadline: buildInsightHeadline(data),
  };
}

export function getTreemapVideoCopy(data: TreemapVideoData): TreemapVideoCopy {
  const override = COPY_OVERRIDES[data.slug];
  if (override) return override;
  return buildDefaultTreemapCopy(data);
}

function formatFallbackTotal(data: TreemapVideoData): string {
  if (data.totalDisplay) return data.totalDisplay;
  if (data.total >= 1_0000_0000) return `约${Math.round(data.total / 1_0000_0000)}亿`;
  if (data.total >= 1_0000) return `约${Math.round(data.total / 1_0000)}万`;
  return String(data.total);
}

function buildDefaultHook(data: TreemapVideoData): string {
  if (data.valueKind === 'percentage' || data.unitShort === '%') {
    return `${data.title}，各部分分别占多少？`;
  }

  return `${data.title}，最大的部分在哪里？`;
}

function buildMetricCaption(data: TreemapVideoData): string {
  const searchText = `${data.slug} ${data.title} ${data.summary ?? ''}`.toLowerCase();

  if (searchText.includes('token') || searchText.includes('ai') || searchText.includes('人工智能')) {
    return '面积越大，AI Token 消耗占比越高';
  }

  if (searchText.includes('人生') || searchText.includes('时间') || searchText.includes('lifetime')) {
    return '面积越大，花掉的时间越多';
  }

  if (data.valueKind === 'percentage' || data.unitShort === '%') {
    return '面积越大，占整体比例越高';
  }

  if (data.valueKind === 'currency-usd' || data.valueKind === 'currency-cny') {
    return '面积越大，市场规模越高';
  }

  if (data.valueKind === 'people') {
    return '面积越大，人数规模越高';
  }

  return '面积越大，对整体贡献越高';
}

function buildInsightHeadline(data: TreemapVideoData): string {
  const searchText = `${data.slug} ${data.title} ${data.summary ?? ''}`.toLowerCase();

  if (searchText.includes('token') || searchText.includes('ai') || searchText.includes('人工智能')) {
    return 'AI 的使用热力，正在向少数节点集中';
  }

  if (searchText.includes('人生') || searchText.includes('时间') || searchText.includes('lifetime')) {
    return '你以为很长的人生，其实被几件事分走了';
  }

  return '数据背后，真正拉开差距的是这些';
}

export function buildTreemapVideoMarkdown(data: TreemapVideoData, copy: TreemapVideoCopy): string {
  return [
    `## ${data.title}`,
    '',
    `**Slug:** ${data.slug}`,
    `**平台标题：** ${copy.platformTitle ?? copy.coverHeadline}`,
    `**封面标题：** ${copy.coverHeadline}`,
    `**封面副标题：** ${copy.coverSubline ?? ''}`,
    `**数据来源：** ${data.sourceLabel}`,
    `**来源链接：** ${data.sourceUrl}`,
    '',
    copy.insightCards?.map((c) => `- **${c.title}**：${c.detail}`).join('\n') ?? '',
    '',
    '---',
  ].join('\n');
}
