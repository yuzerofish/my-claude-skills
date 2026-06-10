import {Audio, AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Sequence} from 'remotion';
import type {CSSProperties} from 'react';
import {useMemo} from 'react';

import type {TreemapVideoProps, TreemapVideoData, TreemapVideoCopy, TreemapVideoTileLayout, TreemapVideoInsight, TreemapVideoTheme, TreemapVideoNode} from '../src/types/treemap-video';
import {getTreemapVideoCopy} from '../src/lib/treemap-video-copy';
import {resolveTreemapVideoDuration, formatTreemapVideoValue, TREEMAP_VIDEO_FPS} from '../src/lib/treemap-video-duration';
import {buildTreemapLayout} from '../src/lib/treemap-video-layout';
import {resolveTreemapVideoTheme} from '../src/lib/treemap-video-theme';

// Re-export for Root.tsx
export {TREEMAP_VIDEO_FPS};
export type {TreemapVideoProps};

// Constants
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const LANDSCAPE_WIDTH = 1920;
export const LANDSCAPE_HEIGHT = 1080;

const FONT_FAMILY = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
const TREEMAP_LEFT = 36;
const TREEMAP_TOP = 350;
const TREEMAP_SIZE = 1008;
const CLOSING_LOGO_SIZE = 132;

const COVER_TARGET_FRAMES = 48; // 1.6s
const CLOSING_TARGET_FRAMES = 48; // 1.6s
const INSIGHT_TARGET_FRAMES = 88; // ~2.9s
const TILE_ENTER_FRAMES = 18; // 0.6s
const STAGGER_PARENT = 10;
const STAGGER_CHILD = 4;
const TITLE_FADE_FRAMES = 12;

const TEXT_STROKE: CSSProperties = {
  textShadow: '0 1px 0 rgba(255,255,255,0.45)',
};
const TEXT_STROKE_THIN: CSSProperties = {
  textShadow: '0 1px 0 rgba(255,255,255,0.35)',
};

type TreemapVideoTimeline = {
  coverFrames: number;
  buildStartFrame: number;
  buildEndFrame: number;
  insightStartFrame: number;
  insightFrames: number;
  closingStartFrame: number;
  closingFrames: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function resolveTreemapVideoTimeline(totalFrames: number, insightCount: number): TreemapVideoTimeline {
  const coverFrames = clamp(Math.round(totalFrames * 0.14), 36, COVER_TARGET_FRAMES);
  const closingFrames = clamp(Math.round(totalFrames * 0.13), 36, CLOSING_TARGET_FRAMES);
  const hasInsights = insightCount > 0;
  const insightFrames = hasInsights
    ? clamp(Math.round(totalFrames * 0.25), 58, INSIGHT_TARGET_FRAMES)
    : 0;

  const closingStartFrame = Math.max(coverFrames + 1, totalFrames - closingFrames);
  const insightStartFrame = Math.max(coverFrames + 1, closingStartFrame - insightFrames);
  const buildEndFrame = hasInsights ? insightStartFrame : closingStartFrame;

  return {
    coverFrames,
    buildStartFrame: coverFrames,
    buildEndFrame: Math.max(coverFrames + 1, buildEndFrame),
    insightStartFrame,
    insightFrames,
    closingStartFrame,
    closingFrames,
  };
}

function withAlpha(hex: string, alpha: string) {
  return `${hex}${alpha}`;
}

function mixHex(hex: string, target: string, amount: number) {
  const source = parseHexColor(hex);
  const destination = parseHexColor(target);
  if (!source || !destination) return hex;

  const mix = (a: number, b: number) => Math.round(a + (b - a) * amount);
  return `#${[mix(source.r, destination.r), mix(source.g, destination.g), mix(source.b, destination.b)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

function parseHexColor(hex: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!match) return null;
  const value = parseInt(match[1]!, 16);
  return {
    r: (value >> 16) & 0xff,
    g: (value >> 8) & 0xff,
    b: value & 0xff,
  };
}

function colorLuminance(hex: string) {
  const rgb = parseHexColor(hex);
  if (!rgb) return 0;

  const channel = (value: number) => {
    const normalized = value / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  };

  return channel(rgb.r) * 0.2126 + channel(rgb.g) * 0.7152 + channel(rgb.b) * 0.0722;
}

function isDarkTheme(theme: TreemapVideoTheme) {
  return colorLuminance(theme.background) < 0.28;
}

function getTextStrokeStyle(theme: TreemapVideoTheme): CSSProperties {
  return {
    textShadow: isDarkTheme(theme)
      ? '0 2px 20px rgba(0,0,0,0.45)'
      : '0 1px 0 rgba(255,255,255,0.45)',
  };
}

function getThinTextStrokeStyle(theme: TreemapVideoTheme): CSSProperties {
  return {
    textShadow: isDarkTheme(theme)
      ? '0 1px 12px rgba(0,0,0,0.42)'
      : '0 1px 0 rgba(255,255,255,0.35)',
  };
}

function getPanelBorder(theme: TreemapVideoTheme, alpha = 0.24) {
  return isDarkTheme(theme)
    ? `rgba(255,255,255,${alpha})`
    : `rgba(43,36,25,${Math.min(0.58, alpha + 0.18)})`;
}

function getPanelShadow(theme: TreemapVideoTheme) {
  return isDarkTheme(theme)
    ? `0 26px 70px ${withAlpha(theme.accentDeep, '24')}, 0 18px 46px rgba(0,0,0,0.40)`
    : '0 18px 42px rgba(73,60,38,0.18)';
}

function getGridBackground(theme: TreemapVideoTheme, size: number, alpha = 0.08) {
  const color = isDarkTheme(theme)
    ? `rgba(190,220,255,${alpha})`
    : `rgba(43,36,25,${alpha})`;

  return {
    backgroundImage: [
      `linear-gradient(${color} 1px, transparent 1px)`,
      `linear-gradient(90deg, ${color} 1px, transparent 1px)`,
    ].join(', '),
    backgroundSize: `${size}px ${size}px`,
  };
}

function getTileTextColor(baseColor: string, theme: TreemapVideoTheme) {
  return colorLuminance(baseColor) > 0.52 ? '#10141a' : theme.text;
}

function getTileSecondaryColor(baseColor: string, theme: TreemapVideoTheme) {
  return colorLuminance(baseColor) > 0.52
    ? 'rgba(16,20,26,0.74)'
    : withAlpha(theme.text, 'cc');
}

function getLogoFilter(theme: TreemapVideoTheme, shadow = false) {
  const base = isDarkTheme(theme) ? 'brightness(0) invert(1)' : 'none';
  return shadow ? `${base} drop-shadow(0 4px 14px rgba(0,0,0,0.35))` : base;
}

function resolveCoverMetric(data: TreemapVideoData, copy: TreemapVideoCopy) {
  const candidate = copy.coverBadge ?? data.totalDisplay;
  const match = candidate?.match(/([\d,.]+)\s*(.*)$/);

  if (match) {
    return {
      value: match[1]!,
      unit: match[2] || data.unitShort || data.unit,
    };
  }

  const fallback = formatTreemapVideoValue(data.total, data.valueKind);
  const fallbackMatch = fallback.match(/([\d,.]+)\s*(.*)$/);
  return {
    value: fallbackMatch?.[1] ?? String(data.total),
    unit: fallbackMatch?.[2] || data.unitShort || data.unit,
  };
}

function resolveMetricCaption(data: TreemapVideoData, copy: TreemapVideoCopy) {
  if (copy.metricCaption) return copy.metricCaption;
  if (data.valueKind === 'percentage' || data.unitShort === '%') return '面积越大，占整体比例越高';
  return '面积越大，对整体贡献越高';
}

function resolveInsightMeta(data: TreemapVideoData, copy: TreemapVideoCopy) {
  const badge = copy.insightBadge ??
    (data.valueKind === 'percentage' || data.unitShort === '%'
      ? '100%'
      : copy.coverBadge ?? data.totalDisplay ?? formatTreemapVideoValue(data.total, data.valueKind));

  return {
    eyebrow: copy.insightEyebrow ?? '三个关键结论',
    headline: copy.insightHeadline ?? '数据背后，真正拉开差距的是这些',
    badge,
  };
}

function formatTileValue(value: number, unitShort?: string) {
  const normalized = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return unitShort ? `${normalized}${unitShort}` : normalized;
}

function percentLabel(value: number, total: number) {
  if (total <= 0) return '';
  const percent = (value / total) * 100;
  return percent >= 10 ? `${percent.toFixed(0)}%` : `${percent.toFixed(1)}%`;
}

function isHumanLifetimeHighlight(tile: TreemapVideoTileLayout) {
  const text = `${tile.name} ${tile.nameEn ?? ''}`.toLowerCase();
  return ['睡', 'sleep', '手机', 'phone', '开心', 'happy'].some((keyword) => text.includes(keyword));
}

function isContextualHighlight(data: TreemapVideoData, tile: TreemapVideoTileLayout, maxLeafValue: number) {
  const searchText = `${data.slug} ${data.title} ${data.summary ?? ''}`.toLowerCase();
  if (maxLeafValue > 0 && tile.value >= maxLeafValue * 0.85) return true;

  if (searchText.includes('token') || searchText.includes('ai') || searchText.includes('人工智能')) {
    const name = `${tile.name} ${tile.nameEn ?? ''}`.toLowerCase();
    return /中国|china|美国|united states|india|印度/.test(name);
  }

  return isHumanLifetimeHighlight(tile);
}

function getTileAccent(tile: TreemapVideoTileLayout, theme: TreemapVideoTheme) {
  const text = `${tile.name} ${tile.nameEn ?? ''}`.toLowerCase();
  if (/中国|china/.test(text)) return '#ff4ecd';
  if (/美国|united states/.test(text)) return '#00d9ff';
  if (/印度|india/.test(text)) return '#a3ff12';
  if (/开心|快乐|happy/.test(text)) return '#f6c85f';
  if (/手机|phone|digital/.test(text)) return '#c084fc';
  if (/睡|sleep/.test(text)) return '#7dd3fc';
  if (/工作|通勤|work|commute/.test(text)) return '#fb923c';
  return theme.accentSoft;
}

function collectLeafNodes(node: TreemapVideoNode): TreemapVideoNode[] {
  if (!node.children || node.children.length === 0) return [node];
  return node.children.flatMap(collectLeafNodes);
}

// Default data for preview
const DEFAULT_DATA: TreemapVideoData = {
  slug: 'sample-treemap-dataset',
  title: '义乌市场销售额大拆解',
  sourceLabel: '义乌指数',
  sourceUrl: 'https://shapeof.world',
  unit: '亿元',
  unitShort: '亿',
  total: 279800000000,
  totalDisplay: '2,798 亿',
  tree: {
    name: '义乌国际商贸城',
    children: [
      {
        name: '日用百货', value: 48000000000,
        children: [
          {name: '厨具', value: 8000000000},
          {name: '清洁用品', value: 7000000000},
          {name: '收纳用品', value: 6500000000},
          {name: '餐具', value: 6000000000},
          {name: '家居杂货', value: 5500000000},
        ],
      },
      {
        name: '饰品玩具', value: 32600000000,
        children: [
          {name: '饰品', value: 12000000000},
          {name: '玩具', value: 9000000000},
          {name: '工艺品', value: 7000000000},
        ],
      },
      {
        name: '五金电子', value: 31100000000,
        children: [
          {name: '五金', value: 14000000000},
          {name: '电子', value: 10000000000},
          {name: '箱包', value: 7100000000},
        ],
      },
      {
        name: '家纺进口', value: 26300000000,
        children: [
          {name: '家纺', value: 15000000000},
          {name: '进口商品', value: 11300000000},
        ],
      },
      {
        name: '文体化妆', value: 22800000000,
        children: [
          {name: '文体用品', value: 9000000000},
          {name: '化妆品', value: 7800000000},
          {name: '辅料', value: 6000000000},
        ],
      },
    ],
  },
  insights: [
    {title: '日用百货是最大品类', detail: '四区贡献 480 亿，占总销售额 17.2%'},
    {title: '五大区域差距明显', detail: '从 228 亿到 480 亿，四区规模远超三区'},
  ],
};

export const DEFAULT_TREEMAP_VIDEO_PROPS: TreemapVideoProps = {
  slug: 'sample-treemap-dataset',
  data: DEFAULT_DATA,
};

export function resolveTreemapVideoDurationFromProps(props: Pick<TreemapVideoProps, 'data' | 'durationSeconds'>) {
  return resolveTreemapVideoDuration(props.data, props.durationSeconds);
}

// ========== MAIN COMPONENT ==========
export function TreemapVideo(props: TreemapVideoProps) {
  const {data, musicSrc, themeId, durationSeconds} = props;
  const copy = useMemo(() => props.copy ?? getTreemapVideoCopy(data), [data, props.copy]);
  const {theme, palette} = useMemo(() => resolveTreemapVideoTheme(data, themeId), [data, themeId]);
  const tiles = useMemo(() => buildTreemapLayout(data.tree, data.total, {
    width: TREEMAP_SIZE, height: TREEMAP_SIZE, maxDepth: 2,
  }, palette), [data.tree, data.total, palette]);
  const totalDuration = useMemo(() => resolveTreemapVideoDuration(data, durationSeconds), [data, durationSeconds]);
  const totalFrames = totalDuration * TREEMAP_VIDEO_FPS;
  const regionTiles = useMemo(() => tiles.filter(t => t.depth === 1), [tiles]);
  const leafTiles = useMemo(() => tiles.filter(t => t.depth === 2), [tiles]);
  const insights = useMemo(
    () => (copy.insightCards ?? data.insights ?? []).slice(0, 3),
    [copy.insightCards, data.insights],
  );
  const timeline = useMemo(
    () => resolveTreemapVideoTimeline(totalFrames, insights.length),
    [totalFrames, insights.length],
  );

  return (
    <AbsoluteFill style={{
      backgroundColor: theme.background,
      fontFamily: FONT_FAMILY,
      color: theme.text,
      overflow: 'hidden',
    }}>
      {musicSrc && <Audio src={staticFile(musicSrc)} />}

      <CinematicBackdrop theme={theme} />

      {/* Logo watermark */}
      <div style={{position: 'absolute', top: 28, left: 36, opacity: 0.42}}>
        <Img src={staticFile('logo-horizontal.svg')} style={{height: 24, filter: getLogoFilter(theme, true)}} />
      </div>

      {/* COVER - Sequence 0 */}
      <Sequence from={0} durationInFrames={timeline.coverFrames}>
        <CoverSection data={data} copy={copy} theme={theme} durationFrames={timeline.coverFrames} />
      </Sequence>

      {/* TREEMAP BUILD */}
      <Sequence from={timeline.buildStartFrame} durationInFrames={Math.max(1, timeline.buildEndFrame - timeline.buildStartFrame)}>
        <TreemapBuildSection
          data={data}
          copy={copy}
          theme={theme}
          regionTiles={regionTiles}
          leafTiles={leafTiles}
          durationFrames={Math.max(1, timeline.buildEndFrame - timeline.buildStartFrame)}
        />
      </Sequence>

      {/* INSIGHT BOARD */}
      {insights.length > 0 && (
        <Sequence from={timeline.insightStartFrame} durationInFrames={timeline.insightFrames}>
          <InsightBoardSection data={data} copy={copy} insights={insights} theme={theme} durationFrames={timeline.insightFrames} />
        </Sequence>
      )}

      {/* CLOSING */}
      <Sequence from={timeline.closingStartFrame} durationInFrames={timeline.closingFrames}>
        <ClosingSection data={data} copy={copy} theme={theme} durationFrames={timeline.closingFrames} />
      </Sequence>
    </AbsoluteFill>
  );
}

// ========== BACKDROP ==========
function CinematicBackdrop({theme}: {theme: TreemapVideoTheme}) {
  const dark = isDarkTheme(theme);
  return (
    <AbsoluteFill>
      <div style={{
        position: 'absolute',
        inset: 0,
        background: dark
          ? `linear-gradient(135deg, ${mixHex(theme.background, '#000000', 0.10)} 0%, ${mixHex(theme.background, theme.accentDeep, 0.20)} 50%, ${theme.background} 100%)`
          : `linear-gradient(180deg, ${theme.background} 0%, ${mixHex(theme.background, '#ffffff', 0.24)} 54%, ${theme.background} 100%)`,
      }} />
      <div style={{
        position: 'absolute',
        inset: 0,
        ...getGridBackground(theme, 54, dark ? 0.055 : 0.14),
        opacity: dark ? 0.86 : 0.62,
      }} />
      <div style={{
        position: 'absolute',
        inset: 0,
        background: dark
          ? `radial-gradient(circle at 16% 12%, ${withAlpha(theme.accent, '26')}, transparent 30%), radial-gradient(circle at 86% 74%, ${withAlpha(theme.accentSoft, '18')}, transparent 34%)`
          : `radial-gradient(circle at 18% 8%, ${withAlpha(theme.accent, '1e')}, transparent 28%), radial-gradient(circle at 82% 72%, ${withAlpha(theme.accentSoft, '1c')}, transparent 32%)`,
      }} />
      <div style={{
        position: 'absolute',
        inset: 0,
        boxShadow: dark ? 'inset 0 0 160px rgba(0,0,0,0.58)' : 'inset 0 0 120px rgba(79,70,55,0.14)',
      }} />
    </AbsoluteFill>
  );
}

// ========== COVER ==========
function CoverSection({data, copy, theme, durationFrames}: {
  data: TreemapVideoData;
  copy: TreemapVideoCopy;
  theme: TreemapVideoTheme;
  durationFrames: number;
}) {
  const frame = useCurrentFrame();
  const dark = isDarkTheme(theme);
  const fadeIn = interpolate(frame, [0, 18], [0, 1], {extrapolateRight: 'clamp'});
  const exitOut = interpolate(frame, [durationFrames - 12, durationFrames], [1, 0], {extrapolateLeft: 'clamp'});
  const opacity = Math.min(fadeIn, exitOut);
  const slideUp = interpolate(frame, [0, 18], [42, 0], {extrapolateRight: 'clamp'});
  const numberScale = interpolate(frame, [3, 26], [0.82, 1], {extrapolateRight: 'clamp'});
  const titleLines = copy.coverHeadline.split('/').map((line) => line.trim());
  const coverMetric = resolveCoverMetric(data, copy);
  const leafStats = collectLeafNodes(data.tree)
    .filter((node) => typeof node.value === 'number')
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
    .slice(0, 3);

  return (
    <AbsoluteFill style={{opacity, transform: `translateY(${slideUp}px)`}}>
      <div style={{
        position: 'absolute',
        top: 126,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: theme.muted,
        fontSize: 22,
        letterSpacing: 2,
        textTransform: 'uppercase',
      }}>
        <span>{copy.coverKicker ?? data.sourceLabel}</span>
        <span style={{color: theme.accentSoft}}>Shape of World</span>
      </div>

      <div style={{
        position: 'absolute',
        top: 188,
        left: 72,
        width: 130,
        height: 3,
        background: `linear-gradient(90deg, ${theme.accentSoft}, ${theme.accent}, transparent)`,
      }} />

      <div style={{
        position: 'absolute',
        top: 250,
        left: 72,
        right: 72,
      }}>
        {titleLines.map((line, i) => (
          <div key={i} style={{
            fontSize: i === 0 ? 76 : 88,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: 0,
            color: theme.text,
            ...getTextStrokeStyle(theme),
          }}>
            {line}
          </div>
        ))}
      </div>

      <div style={{
        position: 'absolute',
        top: 548,
        left: 72,
        display: 'flex',
        alignItems: 'flex-end',
        gap: 18,
        transform: `scale(${numberScale})`,
        transformOrigin: 'left bottom',
      }}>
        <span style={{
          fontSize: 198,
          fontWeight: 950,
          lineHeight: 0.82,
          color: theme.accentSoft,
          textShadow: `0 18px 55px ${withAlpha(theme.accent, '45')}`,
        }}>
          {coverMetric.value}
        </span>
        <span style={{
          fontSize: 58,
          fontWeight: 850,
          color: theme.text,
          marginBottom: 16,
          ...getThinTextStrokeStyle(theme),
        }}>
          {coverMetric.unit}
        </span>
      </div>

      {copy.coverSubline && (
        <div style={{
          position: 'absolute',
          top: 758,
          left: 76,
          right: 96,
          fontSize: 36,
          color: theme.text,
          lineHeight: 1.42,
          fontWeight: 700,
          ...getThinTextStrokeStyle(theme),
        }}>
          {copy.coverSubline}
        </div>
      )}

      <div style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 900,
        display: 'flex',
        gap: 14,
      }}>
        {leafStats.map((node, i) => (
          <div key={`${node.name}-${i}`} style={{
            flex: 1,
            minHeight: 120,
            borderRadius: 18,
            padding: '18px 18px 16px',
            background: dark
              ? `linear-gradient(150deg, rgba(255,255,255,0.08), ${withAlpha(theme.paper, 'dd')})`
              : `linear-gradient(150deg, rgba(255,255,255,0.13), ${withAlpha(theme.paper, 'cc')})`,
            border: `1px solid ${i === 0 ? withAlpha(theme.accentSoft, '88') : (dark ? 'rgba(255,255,255,0.13)' : 'rgba(43,36,25,0.12)')}`,
            boxShadow: i === 0 ? `0 20px 48px ${withAlpha(theme.accent, dark ? '34' : '26')}` : '0 14px 34px rgba(0,0,0,0.24)',
          }}>
            <div style={{fontSize: 23, color: theme.muted, marginBottom: 12, fontWeight: 700}}>
              {node.name}
            </div>
            <div style={{fontSize: 38, color: i === 0 ? theme.accentSoft : theme.text, fontWeight: 900}}>
              {formatTileValue(node.value ?? 0, data.unitShort)}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        position: 'absolute',
        left: 72,
        right: 72,
        bottom: 130,
        height: 9,
        borderRadius: 999,
        background: dark ? 'rgba(255,255,255,0.10)' : 'rgba(23,19,13,0.09)',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${interpolate(frame, [0, durationFrames - 10], [0, 100], {extrapolateRight: 'clamp'})}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${theme.accentSoft}, ${theme.accent}, #f6c85f)`,
        }} />
      </div>
    </AbsoluteFill>
  );
}

// ========== TREEMAP BUILD ==========
function TreemapBuildSection({data, copy, theme, regionTiles, leafTiles, durationFrames}: {
  data: TreemapVideoData;
  copy: TreemapVideoCopy;
  theme: TreemapVideoTheme;
  regionTiles: TreemapVideoTileLayout[];
  leafTiles: TreemapVideoTileLayout[];
  durationFrames: number;
}) {
  const frame = useCurrentFrame();
  const hookOpacity = interpolate(frame, [0, TITLE_FADE_FRAMES], [0, 1], {extrapolateRight: 'clamp'});
  const headerY = interpolate(frame, [0, 18], [24, 0], {extrapolateRight: 'clamp'});
  const maxLeafValue = Math.max(...leafTiles.map((tile) => tile.value), 0);

  return (
    <>
      <div style={{
        position: 'absolute',
        top: 94,
        left: 44,
        right: 44,
        opacity: hookOpacity,
        transform: `translateY(${headerY}px)`,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
          color: theme.muted,
          fontSize: 23,
          letterSpacing: 0,
          fontWeight: 800,
        }}>
          <span>{data.sourceLabel}</span>
          <span style={{color: theme.text}}>
            {data.totalDisplay ?? formatTreemapVideoValue(data.total, data.valueKind)}
          </span>
        </div>

        <div style={{
          fontSize: 50,
          lineHeight: 1.12,
        fontWeight: 950,
        color: theme.text,
        ...getTextStrokeStyle(theme),
      }}>
        {copy.hook ?? data.title}
      </div>
      </div>

      <div style={{
        position: 'absolute', left: TREEMAP_LEFT, top: TREEMAP_TOP,
        width: TREEMAP_SIZE, height: TREEMAP_SIZE,
        borderRadius: 8,
        background: theme.paper,
        border: `3px solid ${getPanelBorder(theme, 0.24)}`,
        boxShadow: getPanelShadow(theme),
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          ...getGridBackground(theme, 30, isDarkTheme(theme) ? 0.055 : 0.08),
          opacity: isDarkTheme(theme) ? 0.78 : 0.4,
        }} />

        {regionTiles.map((tile, i) => {
          const delay = 10 + i * STAGGER_PARENT;
          return (
            <AnimatedTile
              key={tile.id}
              tile={tile}
              frame={frame}
              delay={delay}
              theme={theme}
              canvasWidth={TREEMAP_SIZE}
              canvasHeight={TREEMAP_SIZE}
              isRegion
              totalValue={data.total}
              unitShort={data.unitShort}
              isHighlighted={false}
            />
          );
        })}

        {leafTiles.map((tile, tileIndex) => {
          const parentIndex = regionTiles.findIndex(r =>
            tile.x >= r.x && tile.x < r.x + r.width &&
            tile.y >= r.y && tile.y < r.y + r.height
          );
          const parent = parentIndex >= 0 ? regionTiles[parentIndex] : undefined;
          const siblingIndex = parent
            ? leafTiles
                .slice(0, tileIndex)
                .filter((other) =>
                  other.x >= parent.x &&
                  other.x < parent.x + parent.width &&
                  other.y >= parent.y &&
                  other.y < parent.y + parent.height
                ).length
            : tileIndex;
          const delay = 16 + Math.max(0, parentIndex) * STAGGER_PARENT + siblingIndex * STAGGER_CHILD;
          return (
            <AnimatedTile
              key={tile.id}
              tile={tile}
              frame={frame}
              delay={delay}
              theme={theme}
              canvasWidth={TREEMAP_SIZE}
              canvasHeight={TREEMAP_SIZE}
              isRegion={false}
              totalValue={data.total}
              unitShort={data.unitShort}
              isHighlighted={isContextualHighlight(data, tile, maxLeafValue)}
            />
          );
        })}

        {regionTiles.map((tile, i) => (
          <RegionFrame
            key={`frame-${tile.id}`}
            tile={tile}
            frame={frame}
            delay={18 + i * STAGGER_PARENT}
            theme={theme}
            canvasWidth={TREEMAP_SIZE}
            canvasHeight={TREEMAP_SIZE}
            unitShort={data.unitShort}
            totalValue={data.total}
          />
        ))}
      </div>

      <div style={{
        position: 'absolute',
        left: 64,
        right: 64,
        top: TREEMAP_TOP + TREEMAP_SIZE + 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        opacity: interpolate(frame, [durationFrames - 35, durationFrames - 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
      }}>
        <div style={{fontSize: 25, color: theme.muted, ...getThinTextStrokeStyle(theme)}}>
          {resolveMetricCaption(data, copy)}
        </div>
        <div style={{
          height: 8,
          width: 220,
          borderRadius: 999,
          background: `linear-gradient(90deg, ${theme.accentSoft}, ${theme.accent}, #f6c85f)`,
          boxShadow: `0 0 28px ${withAlpha(theme.accent, '36')}`,
        }} />
      </div>
    </>
  );
}

// ========== ANIMATED TILE ==========
function AnimatedTile({tile, frame, delay, theme, canvasWidth, canvasHeight, isRegion, totalValue, unitShort, isHighlighted}: {
  tile: TreemapVideoTileLayout;
  frame: number;
  delay: number;
  theme: TreemapVideoTheme;
  canvasWidth: number;
  canvasHeight: number;
  isRegion: boolean;
  totalValue: number;
  unitShort?: string;
  isHighlighted: boolean;
}) {
  const localFrame = Math.max(0, frame - delay);
  if (localFrame <= 0) return null;

  const enterProgress = clamp(localFrame / TILE_ENTER_FRAMES, 0, 1);
  const scale = isRegion ? easeOutCubic(enterProgress) : clamp(easeOutBack(enterProgress), 0, 1.04);
  const opacity = interpolate(localFrame, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
  const labelOpacity = interpolate(localFrame, [TILE_ENTER_FRAMES - 4, TILE_ENTER_FRAMES + 10], [0, 1], {extrapolateRight: 'clamp'});
  const accent = getTileAccent(tile, theme);
  const baseColor = isHighlighted ? mixHex(tile.color, accent, 0.08) : tile.color;
  const dark = isDarkTheme(theme);
  const labelColor = getTileTextColor(baseColor, theme);
  const secondaryColor = getTileSecondaryColor(baseColor, theme);
  const largeEnough = tile.width > 210 && tile.height > 145;
  const mediumEnough = tile.width > 112 && tile.height > 74;
  const tinyLabel = tile.width > 72 && tile.height > 42;
  const labelFont = largeEnough
    ? clamp(Math.min(tile.width / 4.7, tile.height / 2.25), 34, 78)
    : clamp(Math.min(tile.width / 5.7, tile.height / 2.7), 17, 34);
  const valueFont = largeEnough
    ? clamp(Math.min(tile.width / 8, tile.height / 5), 28, 44)
    : clamp(Math.min(tile.width / 7.4, tile.height / 4), 15, 27);
  const percentFont = largeEnough
    ? clamp(Math.min(tile.width / 9, tile.height / 6), 24, 42)
    : clamp(Math.min(tile.width / 7.8, tile.height / 4.8), 14, 26);

  const tileStyle: CSSProperties = {
    position: 'absolute',
    left: `${tile.x / canvasWidth * 100}%`,
    top: `${tile.y / canvasHeight * 100}%`,
    width: `${tile.width / canvasWidth * 100}%`,
    height: `${tile.height / canvasHeight * 100}%`,
    background: isRegion
      ? mixHex(baseColor, dark ? theme.paper : '#fff7e8', dark ? 0.50 : 0.42)
      : baseColor,
    backgroundImage: isRegion
      ? 'none'
      : `repeating-linear-gradient(135deg, ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.18)'} 0px, ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.18)'} 2px, transparent 2px, transparent 24px)`,
    borderRadius: isRegion ? 5 : 2,
    border: isRegion
      ? `2px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(43,36,25,0.34)'}`
      : `2px solid ${isHighlighted ? (dark ? withAlpha(theme.accentSoft, 'aa') : 'rgba(20,16,10,0.72)') : (dark ? 'rgba(255,255,255,0.16)' : 'rgba(43,36,25,0.50)')}`,
    transform: `scale(${scale})`,
    opacity,
    transformOrigin: 'center center',
    overflow: 'hidden',
    transition: 'none',
    zIndex: isRegion ? 1 : 3,
    boxShadow: isRegion
      ? 'none'
      : isHighlighted
        ? 'inset 0 0 0 2px rgba(255,255,255,0.24)'
        : 'none',
  };

  return (
    <div style={tileStyle}>
      {!isRegion && (
        <>
          <div style={{
            position: 'absolute',
            inset: largeEnough ? '58px 28px auto 28px' : '16px 14px auto 14px',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 8,
            opacity: labelOpacity,
          }}>
            {(mediumEnough || tinyLabel) && (
              <div style={{
                minWidth: 0,
                flex: 1,
                fontSize: labelFont,
                lineHeight: 1.02,
                fontWeight: 950,
                color: labelColor,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: largeEnough ? 2 : 1,
                WebkitBoxOrient: 'vertical',
                textShadow: dark ? '0 2px 14px rgba(0,0,0,0.42)' : '0 1px 0 rgba(255,255,255,0.24)',
              }}>
                {tile.name}
              </div>
            )}
          </div>

          <div style={{
            position: 'absolute',
            left: largeEnough ? 28 : 14,
            right: largeEnough ? 24 : 12,
            bottom: largeEnough ? 26 : 12,
            opacity: labelOpacity,
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 10,
          }}>
            <span style={{
              fontSize: valueFont,
              fontWeight: largeEnough ? 850 : 800,
              color: secondaryColor,
              whiteSpace: 'nowrap',
              textShadow: dark ? '0 1px 10px rgba(0,0,0,0.38)' : '0 1px 0 rgba(255,255,255,0.28)',
            }}>
              {mediumEnough ? formatTileValue(tile.value, unitShort) : ''}
            </span>
            {mediumEnough && (
              <span style={{
                fontSize: percentFont,
                fontWeight: 950,
                color: secondaryColor,
                whiteSpace: 'nowrap',
                textShadow: dark ? '0 1px 10px rgba(0,0,0,0.38)' : '0 1px 0 rgba(255,255,255,0.22)',
              }}>
                {percentLabel(tile.value, totalValue)}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function RegionFrame({tile, frame, delay, theme, canvasWidth, canvasHeight, unitShort, totalValue}: {
  tile: TreemapVideoTileLayout;
  frame: number;
  delay: number;
  theme: TreemapVideoTheme;
  canvasWidth: number;
  canvasHeight: number;
  unitShort?: string;
  totalValue: number;
}) {
  const localFrame = Math.max(0, frame - delay);
  if (localFrame <= 0) return null;

  const opacity = interpolate(localFrame, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const showLabel = tile.width > 190 && tile.height > 110;
  const dark = isDarkTheme(theme);

  return (
    <div style={{
      position: 'absolute',
      left: `${tile.x / canvasWidth * 100}%`,
      top: `${tile.y / canvasHeight * 100}%`,
      width: `${tile.width / canvasWidth * 100}%`,
      height: `${tile.height / canvasHeight * 100}%`,
      borderRadius: 5,
      border: `3px solid ${dark ? 'rgba(255,255,255,0.34)' : 'rgba(43,36,25,0.58)'}`,
      boxShadow: dark ? `inset 0 0 0 1px ${withAlpha(theme.accentSoft, '44')}` : 'inset 0 0 0 1px rgba(255,255,255,0.30)',
      opacity,
      zIndex: 6,
      pointerEvents: 'none',
    }}>
      {showLabel && (
        <div style={{
          position: 'absolute',
          left: 8,
          top: 8,
          right: 8,
          borderRadius: 3,
          padding: '8px 12px',
          background: dark ? 'rgba(5,10,18,0.76)' : 'rgba(255,250,240,0.88)',
          border: `1px solid ${dark ? 'rgba(255,255,255,0.18)' : 'rgba(43,36,25,0.24)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          overflow: 'hidden',
        }}>
          <span style={{fontSize: 20, fontWeight: 950, color: theme.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
            {tile.name}
          </span>
          <span style={{fontSize: 18, fontWeight: 950, color: dark ? withAlpha(theme.text, 'cc') : 'rgba(23,19,13,0.72)', flex: '0 0 auto'}}>
            {formatTileValue(tile.value, unitShort)}
          </span>
        </div>
      )}
    </div>
  );
}

// ========== INSIGHT BOARD ==========
function InsightBoardSection({data, copy, insights, theme, durationFrames}: {
  data: TreemapVideoData;
  copy: TreemapVideoCopy;
  insights: TreemapVideoInsight[];
  theme: TreemapVideoTheme;
  durationFrames: number;
}) {
  const frame = useCurrentFrame();
  const progress = clamp(frame / 22, 0, 1);
  const translateY = interpolate(progress, [0, 1], [38, 0], {extrapolateRight: 'clamp'});
  const opacity = interpolate(progress, [0, 1], [0, 1], {extrapolateRight: 'clamp'});
  const exitFade = interpolate(frame, [durationFrames - 14, durationFrames], [1, 0], {extrapolateLeft: 'clamp'});
  const meta = resolveInsightMeta(data, copy);
  const dark = isDarkTheme(theme);

  return (
    <AbsoluteFill style={{opacity: Math.min(opacity, exitFade), display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{
        width: 900,
        minHeight: 690,
        padding: '48px 50px',
        borderRadius: 10,
        background: theme.paper,
        border: `3px solid ${getPanelBorder(theme, 0.24)}`,
        transform: `translateY(${translateY}px)`,
        boxShadow: getPanelShadow(theme),
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 34,
        }}>
          <div>
            <div style={{fontSize: 24, color: theme.accentSoft, fontWeight: 900, letterSpacing: 2}}>
              {meta.eyebrow}
            </div>
            <div style={{fontSize: 54, lineHeight: 1.12, marginTop: 10, fontWeight: 950, color: theme.text, ...getTextStrokeStyle(theme)}}>
              {meta.headline}
            </div>
          </div>
          <div style={{
            width: 92,
            height: 92,
            borderRadius: 24,
            background: `linear-gradient(135deg, ${theme.accentSoft}, ${theme.accent})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0b0d12',
            fontSize: 34,
            fontWeight: 950,
            boxShadow: 'inset 0 0 0 2px rgba(43,36,25,0.16)',
          }}>
            {meta.badge}
          </div>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}>
          {insights.map((insight, index) => {
            const rowOpacity = interpolate(frame, [16 + index * 8, 26 + index * 8], [0, 1], {extrapolateRight: 'clamp'});
            const rowX = interpolate(frame, [16 + index * 8, 28 + index * 8], [28, 0], {extrapolateRight: 'clamp'});
            return (
              <div key={`${insight.title}-${index}`} style={{
                opacity: rowOpacity,
                transform: `translateX(${rowX}px)`,
                display: 'grid',
                gridTemplateColumns: '72px 1fr',
                gap: 18,
                alignItems: 'start',
                padding: '22px 22px',
                borderRadius: 20,
                background: dark
                  ? (index === 1 ? withAlpha(theme.accent, '26') : 'rgba(255,255,255,0.055)')
                  : (index === 1 ? 'rgba(232,207,122,0.28)' : 'rgba(43,36,25,0.055)'),
                border: `2px solid ${dark ? (index === 1 ? withAlpha(theme.accentSoft, '66') : 'rgba(255,255,255,0.12)') : (index === 1 ? 'rgba(43,36,25,0.32)' : 'rgba(43,36,25,0.16)')}`,
              }}>
                <div style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: index === 1 ? '#f6c85f' : withAlpha(theme.accentSoft, 'de'),
                  color: '#0b0d12',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 950,
                }}>
                  {String(index + 1).padStart(2, '0')}
                </div>
                <div>
                  <div style={{fontSize: 34, fontWeight: 950, color: theme.text, lineHeight: 1.18, ...getThinTextStrokeStyle(theme)}}>
                    {insight.title}
                  </div>
                  <div style={{fontSize: 25, color: theme.muted, lineHeight: 1.42, marginTop: 8}}>
                    {insight.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ========== CLOSING CARD ==========
function ClosingSection({data, copy, theme, durationFrames}: {
  data: TreemapVideoData;
  copy: TreemapVideoCopy;
  theme: TreemapVideoTheme;
  durationFrames: number;
}) {
  const frame = useCurrentFrame();
  const progress = Math.min(1, frame / 20);
  const opacity = interpolate(progress, [0, 1], [0, 1], {extrapolateRight: 'clamp'});
  const exitFade = interpolate(frame, [durationFrames - 10, durationFrames], [1, 0], {extrapolateLeft: 'clamp'});
  const dark = isDarkTheme(theme);

  return (
    <AbsoluteFill style={{
      opacity: Math.min(opacity, exitFade),
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: 58,
    }}>
      <div style={{
        width: 760,
        minHeight: 460,
        borderRadius: 10,
        padding: '54px 46px',
        background: theme.paper,
        border: `3px solid ${getPanelBorder(theme, 0.24)}`,
        boxShadow: getPanelShadow(theme),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}>
        <Img
          src={staticFile('logo-horizontal.svg')}
          style={{height: CLOSING_LOGO_SIZE, marginBottom: 30, filter: getLogoFilter(theme)}}
        />

        <div style={{
          fontSize: 32,
          color: theme.text,
          letterSpacing: 0,
          fontWeight: 900,
          marginBottom: 20,
          ...getThinTextStrokeStyle(theme),
        }}>
          可游玩的知识宇宙
        </div>

        <div style={{
          fontSize: 23,
          color: theme.muted,
          textAlign: 'left',
          lineHeight: 1.58,
          maxWidth: 620,
        }}>
          {copy.sourceDisclosure ?? `数据来源：${data.sourceLabel}`}
        </div>

        <div style={{
          marginTop: 34,
          fontSize: 23,
          color: theme.text,
          letterSpacing: 1,
          fontWeight: 900,
        }}>
          ShapeOf.World
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ========== LANDSCAPE VARIANT ==========
export function TreemapVideoLandscape(props: TreemapVideoProps) {
  const {data, musicSrc, themeId, copy: copyOverride} = props;
  const copy = useMemo(() => copyOverride ?? getTreemapVideoCopy(data), [data, copyOverride]);
  const {theme, palette} = useMemo(() => resolveTreemapVideoTheme(data, themeId), [data, themeId]);
  const mapWidth = 1120;
  const mapHeight = 760;
  const tiles = useMemo(() => buildTreemapLayout(data.tree, data.total, {
    width: mapWidth, height: mapHeight, maxDepth: 2,
  }, palette), [data.tree, data.total, palette]);
  const frame = useCurrentFrame();
  const regionTiles = useMemo(() => tiles.filter(t => t.depth === 1), [tiles]);
  const leafTiles = useMemo(() => tiles.filter(t => t.depth === 2), [tiles]);
  const insights = useMemo(
    () => (copy.insightCards ?? data.insights ?? []).slice(0, 3),
    [copy.insightCards, data.insights],
  );
  const meta = resolveInsightMeta(data, copy);
  const coverMetric = resolveCoverMetric(data, copy);
  const maxLeafValue = Math.max(...leafTiles.map((tile) => tile.value), 0);
  const dark = isDarkTheme(theme);
  const intro = clamp(frame / 24, 0, 1);
  const slideX = interpolate(intro, [0, 1], [-34, 0], {extrapolateRight: 'clamp'});
  const mapY = interpolate(intro, [0, 1], [28, 0], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{
      backgroundColor: theme.background,
      fontFamily: FONT_FAMILY,
      color: theme.text,
      overflow: 'hidden',
    }}>
      {musicSrc && <Audio src={staticFile(musicSrc)} />}
      <CinematicBackdrop theme={theme} />

      <div style={{
        position: 'absolute',
        left: 64,
        top: 64,
        width: 548,
        bottom: 64,
        borderRadius: 10,
        padding: '40px 38px',
        background: dark ? withAlpha(theme.paper, 'ee') : theme.paper,
        border: `3px solid ${getPanelBorder(theme, 0.24)}`,
        boxShadow: getPanelShadow(theme),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transform: `translateX(${slideX}px)`,
        opacity: intro,
      }}>
        <div>
          <Img src={staticFile('logo-horizontal.svg')} style={{height: 38, width: 156, objectFit: 'contain', objectPosition: 'left', marginBottom: 46, filter: getLogoFilter(theme)}} />
          <div style={{fontSize: 22, color: theme.accentSoft, fontWeight: 900, letterSpacing: 2, marginBottom: 18}}>
            {copy.coverKicker ?? data.sourceLabel}
          </div>
          <div style={{...getTextStrokeStyle(theme), fontSize: 54, fontWeight: 950, marginBottom: 22, lineHeight: 1.1, color: theme.text}}>
            {copy.coverHeadline.split('/').map((line, index) => <div key={index}>{line.trim()}</div>)}
          </div>
          {copy.coverSubline && (
            <div style={{fontSize: 25, lineHeight: 1.44, color: theme.muted, marginBottom: 30, fontWeight: 700}}>
              {copy.coverSubline}
            </div>
          )}
          <div style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 12,
            padding: '18px 22px',
            borderRadius: 8,
            background: dark ? `linear-gradient(135deg, ${withAlpha(theme.accentDeep, '55')}, ${withAlpha(theme.accent, '24')})` : mixHex(theme.accent, '#fff7e8', 0.48),
            border: `2px solid ${dark ? withAlpha(theme.accentSoft, '64') : 'rgba(43,36,25,0.35)'}`,
            width: 'fit-content',
            boxShadow: `0 18px 46px ${withAlpha(theme.accent, dark ? '24' : '16')}`,
          }}>
            <span style={{fontSize: 64, fontWeight: 950, color: theme.accentSoft, lineHeight: 0.92, ...getTextStrokeStyle(theme)}}>
              {coverMetric.value}
            </span>
            <span style={{fontSize: 28, fontWeight: 900, color: theme.text}}>
              {coverMetric.unit}
            </span>
          </div>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
          <div style={{fontSize: 22, color: theme.accentSoft, fontWeight: 950, letterSpacing: 1.4}}>
            {meta.eyebrow}
          </div>
          {insights.map((insight, index) => {
            const rowOpacity = interpolate(frame, [28 + index * 8, 40 + index * 8], [0, 1], {extrapolateRight: 'clamp'});
            const rowX = interpolate(frame, [28 + index * 8, 42 + index * 8], [22, 0], {extrapolateRight: 'clamp'});

            return (
              <div key={`${insight.title}-${index}`} style={{
                opacity: rowOpacity,
                transform: `translateX(${rowX}px)`,
                display: 'grid',
                gridTemplateColumns: '44px 1fr',
                gap: 12,
                alignItems: 'start',
                padding: '14px 14px',
                borderRadius: 8,
                background: dark ? 'rgba(255,255,255,0.055)' : 'rgba(43,36,25,0.055)',
                border: `1px solid ${dark ? 'rgba(255,255,255,0.11)' : 'rgba(43,36,25,0.14)'}`,
              }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: index === 0 ? theme.accentSoft : withAlpha(theme.accent, 'dd'),
                  color: '#071016',
                  fontSize: 16,
                  fontWeight: 950,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {index + 1}
                </div>
                <div>
                  <div style={{fontSize: 24, lineHeight: 1.16, fontWeight: 950, color: theme.text, ...getThinTextStrokeStyle(theme)}}>
                    {insight.title}
                  </div>
                  <div style={{fontSize: 18, lineHeight: 1.34, color: theme.muted, marginTop: 5, fontWeight: 650}}>
                    {insight.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{
        position: 'absolute',
        left: 676,
        top: 100,
        width: mapWidth,
        height: mapHeight,
        borderRadius: 8,
        background: theme.paper,
        border: `3px solid ${getPanelBorder(theme, 0.24)}`,
        boxShadow: getPanelShadow(theme),
        overflow: 'hidden',
        transform: `translateY(${mapY}px)`,
        opacity: intro,
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          ...getGridBackground(theme, 32, dark ? 0.055 : 0.08),
          opacity: dark ? 0.76 : 0.4,
        }} />

        {regionTiles.map((tile, i) => {
          const delay = 10 + i * STAGGER_PARENT;
          return (
            <AnimatedTile
              key={tile.id}
              tile={tile}
              frame={frame}
              delay={delay}
              theme={theme}
              canvasWidth={mapWidth}
              canvasHeight={mapHeight}
              isRegion
              totalValue={data.total}
              unitShort={data.unitShort}
              isHighlighted={false}
            />
          );
        })}
        {leafTiles.map((tile, tileIndex) => {
          const parentIndex = regionTiles.findIndex(r =>
            tile.x >= r.x && tile.x < r.x + r.width &&
            tile.y >= r.y && tile.y < r.y + r.height
          );
          const parent = parentIndex >= 0 ? regionTiles[parentIndex] : undefined;
          const siblingIndex = parent
            ? leafTiles
                .slice(0, tileIndex)
                .filter((other) =>
                  other.x >= parent.x &&
                  other.x < parent.x + parent.width &&
                  other.y >= parent.y &&
                  other.y < parent.y + parent.height
                ).length
            : tileIndex;
          const delay = 16 + Math.max(0, parentIndex) * STAGGER_PARENT + siblingIndex * STAGGER_CHILD;
          return (
            <AnimatedTile
              key={tile.id}
              tile={tile}
              frame={frame}
              delay={delay}
              theme={theme}
              canvasWidth={mapWidth}
              canvasHeight={mapHeight}
              isRegion={false}
              totalValue={data.total}
              unitShort={data.unitShort}
              isHighlighted={isContextualHighlight(data, tile, maxLeafValue)}
            />
          );
        })}
        {regionTiles.map((tile, i) => (
          <RegionFrame
            key={`landscape-frame-${tile.id}`}
            tile={tile}
            frame={frame}
            delay={18 + i * STAGGER_PARENT}
            theme={theme}
            canvasWidth={mapWidth}
            canvasHeight={mapHeight}
            unitShort={data.unitShort}
            totalValue={data.total}
          />
        ))}
      </div>

      <div style={{
        position: 'absolute',
        bottom: 76,
        left: 676,
        right: 124,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 22,
        color: theme.muted,
      }}>
        <span>{resolveMetricCaption(data, copy)} · {data.sourceLabel}</span>
        <span style={{color: theme.accentSoft, fontWeight: 900}}>ShapeOf.World</span>
      </div>
    </AbsoluteFill>
  );
}
