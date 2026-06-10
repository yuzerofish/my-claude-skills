import type {TreemapVideoData, TreemapVideoNode} from '../types/treemap-video';

export const TREEMAP_VIDEO_FPS = 30;
export const TREEMAP_VIDEO_COVER_SECONDS = 1.5;
export const TREEMAP_VIDEO_INSIGHT_SECONDS = 3;
export const TREEMAP_VIDEO_CLOSING_SECONDS = 2;
export const TREEMAP_VIDEO_MIN_SECONDS = 7;
export const TREEMAP_VIDEO_MAX_SECONDS = 30;
export const TREEMAP_VIDEO_DEFAULT_SECONDS = 12;

export const TREEMAP_VIDEO_TILE_ANIMATION_SECONDS = 0.45;
export const TREEMAP_VIDEO_TILE_STAGGER_SECONDS = 0.12;
export const TREEMAP_VIDEO_ROOT_ANIMATION_SECONDS = 1.8;

export function estimateTreemapVideoDuration(data: TreemapVideoData): number {
  const leafCount = countLeaves(data.tree);
  const tileAnimDuration = leafCount * TREEMAP_VIDEO_TILE_STAGGER_SECONDS + TREEMAP_VIDEO_TILE_ANIMATION_SECONDS;
  const hasInsights = data.insights && data.insights.length > 0;
  const total =
    TREEMAP_VIDEO_COVER_SECONDS +
    Math.max(TREEMAP_VIDEO_ROOT_ANIMATION_SECONDS, tileAnimDuration) +
    (hasInsights ? TREEMAP_VIDEO_INSIGHT_SECONDS : 0) +
    TREEMAP_VIDEO_CLOSING_SECONDS;
  return Math.max(TREEMAP_VIDEO_MIN_SECONDS, Math.min(TREEMAP_VIDEO_MAX_SECONDS, Math.round(total)));
}

export function resolveTreemapVideoDuration(
  data: TreemapVideoData,
  durationSeconds?: number,
): number {
  if (durationSeconds !== undefined) {
    return Math.max(TREEMAP_VIDEO_MIN_SECONDS, Math.min(TREEMAP_VIDEO_MAX_SECONDS, durationSeconds));
  }
  return estimateTreemapVideoDuration(data);
}

function countLeaves(node: TreemapVideoNode): number {
  if (!node.children || node.children.length === 0) return 1;
  return node.children.reduce((sum, child) => sum + countLeaves(child), 0);
}

export function formatTreemapVideoValue(value: number, valueKind?: string): string {
  if (valueKind === 'currency-usd') {
    if (value >= 1_000_000_000_000) return `$${(value / 1_000_000_000_000).toFixed(1)}T`;
    if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
    return `$${value.toLocaleString()}`;
  }
  if (valueKind === 'currency-cny') {
    if (value >= 1_0000_0000) return `${(value / 1_0000_0000).toFixed(0)}亿`;
    if (value >= 1_0000) return `${(value / 1_0000).toFixed(1)}万`;
    return `${value}元`;
  }
  if (valueKind === 'people') {
    if (value >= 1_0000_0000) return `${(value / 1_0000_0000).toFixed(1)}亿人`;
    if (value >= 1_0000) return `${(value / 1_0000).toFixed(1)}万人`;
    return `${value}人`;
  }
  if (valueKind === 'percentage') {
    return `${value.toFixed(1)}%`;
  }
  if (valueKind === 'steel-mt') {
    return `${value.toFixed(0)}百万吨`;
  }
  // Default: format with Chinese units
  if (value >= 1_0000_0000) return `${(value / 1_0000_0000).toFixed(1)}亿`;
  if (value >= 1_0000) return `${(value / 1_0000).toFixed(1)}万`;
  return value.toLocaleString();
}
