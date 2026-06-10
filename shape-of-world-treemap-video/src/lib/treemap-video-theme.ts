import type {TreemapVideoTheme, TreemapVideoData} from '../types/treemap-video';

export const DEFAULT_THEME_ID = 'human-rhythm';

const TREEMAP_VIDEO_THEMES: TreemapVideoTheme[] = [
  {
    id: 'human-rhythm',
    label: '人生节奏',
    accent: '#b9852e',
    accentSoft: '#2f6f73',
    accentDeep: '#7c6540',
    background: '#f3ead8',
    paper: '#fffaf0',
    text: '#17130d',
    muted: '#5f574b',
    barBg: 'rgba(23,19,13,0.08)',
  },
  {
    id: 'ocean-deep',
    label: '深海蓝调',
    accent: '#2b6fcf',
    accentSoft: '#4a8fe0',
    accentDeep: '#1a3a6a',
    background: '#0f1a2e',
    paper: '#162240',
    text: '#ffffff',
    muted: '#8a9aad',
    barBg: 'rgba(255,255,255,0.08)',
  },
  {
    id: 'tech-blue',
    label: '科技蓝',
    accent: '#2196f3',
    accentSoft: '#64b5f6',
    accentDeep: '#1565c0',
    background: '#1a2744',
    paper: '#1e3355',
    text: '#ffffff',
    muted: '#90a4ae',
    barBg: 'rgba(255,255,255,0.06)',
  },
  {
    id: 'mineral-slate',
    label: '岩板灰',
    accent: '#78909c',
    accentSoft: '#90a4ae',
    accentDeep: '#546e7a',
    background: '#263238',
    paper: '#37474f',
    text: '#eceff1',
    muted: '#b0bec5',
    barBg: 'rgba(255,255,255,0.05)',
  },
  {
    id: 'mist-green',
    label: '雾霾绿',
    accent: '#5c8a72',
    accentSoft: '#7ca389',
    accentDeep: '#3d6b52',
    background: '#1a2e24',
    paper: '#243f32',
    text: '#e0e8e0',
    muted: '#8b9a7a',
    barBg: 'rgba(255,255,255,0.06)',
  },
  {
    id: 'midnight-signal',
    label: '午夜信号',
    accent: '#00d9ff',
    accentSoft: '#7df9ff',
    accentDeep: '#1458ff',
    background: '#060911',
    paper: '#0b1220',
    text: '#f4fbff',
    muted: '#8ea6c7',
    barBg: 'rgba(125,249,255,0.10)',
  },
  {
    id: 'graphite-ember',
    label: '石墨余烬',
    accent: '#ff7a3d',
    accentSoft: '#ffd166',
    accentDeep: '#8f2d16',
    background: '#101112',
    paper: '#191b1f',
    text: '#fff7e8',
    muted: '#b7aa99',
    barBg: 'rgba(255,209,102,0.10)',
  },
  {
    id: 'arctic-radar',
    label: '极夜雷达',
    accent: '#8cffd2',
    accentSoft: '#b8f7ff',
    accentDeep: '#3857ff',
    background: '#071016',
    paper: '#0e1c24',
    text: '#effcff',
    muted: '#91adba',
    barBg: 'rgba(184,247,255,0.09)',
  },
];

// Color palettes (6-8 colors per theme, for treemap tiles)
const THEME_PALETTES: Record<string, string[]> = {
  'human-rhythm': [
    '#a9cfc0', '#e8cf7a', '#d98c7d', '#9eb8d9', '#c4a2c8',
    '#a9bd7b', '#d4a563', '#86b7b2',
  ],
  'ocean-deep': [
    '#2b6fcf', '#4a8fe0', '#6db4f0', '#1a4a8a', '#3a7abf',
    '#5a9ad9', '#8abff5', '#0f3a6a',
  ],
  'tech-blue': [
    '#2196f3', '#42a5f5', '#64b5f6', '#1565c0', '#1e88e5',
    '#48a3f4', '#82c4f8', '#0d47a1',
  ],
  'mineral-slate': [
    '#78909c', '#8ea5b0', '#a4b8c2', '#546e7a', '#6a8694',
    '#849fa8', '#b0c4ce', '#455a64',
  ],
  'mist-green': [
    '#5c8a72', '#73a085', '#8ab598', '#3d6b52', '#4e7b62',
    '#6b9a7e', '#8fb8a0', '#2d503d',
  ],
  'midnight-signal': [
    '#00d9ff', '#7df9ff', '#a3ff12', '#ff4ecd', '#ffd166',
    '#3b82f6', '#ff8a3d', '#18f2b2',
  ],
  'graphite-ember': [
    '#ff7a3d', '#ffd166', '#ef476f', '#2ec4b6', '#7aa2f7',
    '#b8c480', '#f4a261', '#9b5de5',
  ],
  'arctic-radar': [
    '#8cffd2', '#b8f7ff', '#7aa2ff', '#f472b6', '#facc15',
    '#5eead4', '#c4f1be', '#fb7185',
  ],
};

// Accent highlight colors for emphasis
const ACCENT_COLORS = {
  highlight: '#39ff14',
  highlightSoft: '#7aff6b',
  warning: '#ffd700',
  warningSoft: '#ffe54d',
};

// Keywords for auto-theme selection
type ThemeMatchRule = {
  keywords: string[];
  themeId: string;
};

const THEME_MATCH_RULES: ThemeMatchRule[] = [
  {keywords: ['token', '推理', '算力', '人工智能', 'ai'], themeId: 'midnight-signal'},
  {keywords: ['人生', '生命', '时间', '寿命', '睡觉', '开心', '生活'], themeId: 'human-rhythm'},
  {keywords: ['科技', 'AI', '人工智能', '数据', '数字', '互联网', '软件', '芯片'], themeId: 'tech-blue'},
  {keywords: ['能源', '环保', '生态', '农业', '食品', '自然'], themeId: 'mist-green'},
  {keywords: ['工业', '制造', '基建', '建筑', '材料'], themeId: 'mineral-slate'},
];

export function resolveTreemapVideoTheme(
  data: TreemapVideoData,
  themeId?: string,
): {theme: TreemapVideoTheme; palette: string[]} {
  const id = themeId ?? guessThemeId(data);
  const theme = TREEMAP_VIDEO_THEMES.find((t) => t.id === id) ?? TREEMAP_VIDEO_THEMES[0];
  const palette = THEME_PALETTES[theme.id] ?? THEME_PALETTES[DEFAULT_THEME_ID]!;
  return {theme, palette};
}

function guessThemeId(data: TreemapVideoData): string {
  const searchText = [
    data.slug,
    data.title,
    data.titleEn,
    data.summary,
    data.tree.name,
    ...(data.tree.children?.map((c) => c.name) ?? []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const rule of THEME_MATCH_RULES) {
    if (rule.keywords.some((kw) => searchText.includes(kw.toLowerCase()))) {
      return rule.themeId;
    }
  }

  return DEFAULT_THEME_ID;
}

export {TREEMAP_VIDEO_THEMES, THEME_PALETTES, ACCENT_COLORS};
