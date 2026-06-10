// TreemapVideoProps — main props passed to Remotion composition
export type TreemapVideoProps = {
  slug: string;
  data: TreemapVideoData;
  copy?: TreemapVideoCopy;
  durationSeconds?: number;
  musicId?: string;
  musicSrc?: string;
  themeId?: string;
};

// TreemapVideoData — a simplified dataset record for video consumption
export type TreemapVideoData = {
  slug: string;
  title: string;
  titleEn?: string;
  summary?: string;
  summaryEn?: string;
  sourceLabel: string;
  sourceLabelEn?: string;
  sourceUrl: string;
  sourceNote?: string;
  valueKind?: TreemapVideoValueKind;
  unit: string;
  unitShort: string;
  total: number;
  totalDisplay?: string;
  tree: TreemapVideoNode;
  insights?: TreemapVideoInsight[];
};

export type TreemapVideoValueKind =
  | 'currency-usd'
  | 'currency-cny'
  | 'people'
  | 'count'
  | 'percentage'
  | 'area-sqkm'
  | 'steel-mt';

export type TreemapVideoNode = {
  name: string;
  nameEn?: string;
  description?: string;
  value?: number;
  color?: string;
  children?: TreemapVideoNode[];
};

export type TreemapVideoInsight = {
  title: string;
  detail: string;
  path?: string[];
};

// TreemapVideoCopy — manually written copy for the video
export type TreemapVideoCopy = {
  platformTitle?: string;
  coverHeadline: string;
  coverSubline?: string;
  coverKicker?: string;
  coverBadge?: string;
  hook?: string;
  metricCaption?: string;
  insightEyebrow?: string;
  insightHeadline?: string;
  insightBadge?: string;
  insightCards?: TreemapVideoInsight[];
  sourceDisclosure?: string;
};

// TreemapVideoTheme — visual theme definition
export type TreemapVideoTheme = {
  id: string;
  label: string;
  accent: string;
  accentSoft: string;
  accentDeep: string;
  background: string;
  paper: string;
  text: string;
  muted: string;
  barBg: string;
};

// TreemapVideoTileLayout — computed tile position from d3-hierarchy
export type TreemapVideoTileLayout = {
  id: string;
  name: string;
  nameEn?: string;
  value: number;
  depth: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width: number; // percentage
  height: number; // percentage
  children: TreemapVideoTileLayout[];
  color: string;
};
