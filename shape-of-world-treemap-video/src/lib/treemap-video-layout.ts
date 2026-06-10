import {hierarchy, treemap, treemapSquarify} from 'd3-hierarchy';
import type {HierarchyRectangularNode} from 'd3-hierarchy';
import type {TreemapVideoNode, TreemapVideoTileLayout} from '../types/treemap-video';

export type LayoutOptions = {
  width: number;
  height: number;
  paddingOuter?: number;
  paddingInner?: number;
  maxDepth?: number;
  maxTiles?: number;
};

const DEFAULT_OPTIONS: Required<Pick<LayoutOptions, 'paddingOuter' | 'paddingInner' | 'maxDepth' | 'maxTiles'>> = {
  paddingOuter: 0,
  paddingInner: 4,
  maxDepth: 2,
  maxTiles: 30,
};

/**
 * Build a flat array of tile layouts from a TreemapVideoNode tree.
 * Only renders down to `maxDepth` levels.
 * Returns tile layouts in order of appearance (parent first, then children).
 */
export function buildTreemapLayout(
  root: TreemapVideoNode,
  total: number,
  options: LayoutOptions,
  colorPalette: string[],
): TreemapVideoTileLayout[] {
  const opts = {...DEFAULT_OPTIONS, ...options};

  // Build d3 hierarchy
  const d3Root = hierarchy(root)
    .sum((d) => (d.children && d.children.length > 0 ? 0 : d.value ?? 0))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

  // Apply treemap layout
  treemap<TreemapVideoNode>()
    .size([options.width, options.height])
    .paddingOuter(opts.paddingOuter)
    .paddingInner(opts.paddingInner)
    .tile(treemapSquarify.ratio(1.12))(d3Root);

  // Flatten into TileLayout array, limiting depth and count
  const tiles: TreemapVideoTileLayout[] = [];
  let colorIndex = 0;

  // Process children (depth 1 - regions)
  for (const child of d3Root.children ?? []) {
    if (tiles.length >= opts.maxTiles) break;
    const tile = nodeToTile(child as HierarchyRectangularNode<TreemapVideoNode>, 1, colorPalette, colorIndex);
    tiles.push(tile);
    colorIndex += 1;

    // Process grandchildren (depth 2 - sub-categories)
    if (opts.maxDepth >= 2) {
      let subColorIndex = 0;
      for (const grandchild of child.children ?? []) {
        if (tiles.length >= opts.maxTiles) break;
        const subTile = nodeToTile(grandchild as HierarchyRectangularNode<TreemapVideoNode>, 2, colorPalette, colorIndex - 1, subColorIndex);
        tiles.push(subTile);
        tile.children.push(subTile);
        subColorIndex += 1;
      }
    }
  }

  return tiles;
}

function nodeToTile(
  node: HierarchyRectangularNode<TreemapVideoNode>,
  depth: number,
  palette: string[],
  colorIndex: number,
  subIndex: number = 0,
): TreemapVideoTileLayout {
  const data = node.data;
  const tile: TreemapVideoTileLayout = {
    id: depth === 1 ? `region-${colorIndex}` : `leaf-${colorIndex}-${subIndex}`,
    name: data.name,
    nameEn: data.nameEn,
    value: node.value ?? 0,
    depth,
    x: node.x0,
    y: node.y0,
    width: node.x1 - node.x0,
    height: node.y1 - node.y0,
    children: [],
    color: depth === 1
      ? palette[colorIndex % palette.length]
      : adjustBrightness(palette[colorIndex % palette.length], subIndex),
  };
  return tile;
}

function adjustBrightness(hex: string, offset: number): string {
  const num = parseInt(hex.slice(1), 16);
  const delta = (offset % 5) * 18;
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + delta));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + delta));
  const b = Math.min(255, Math.max(0, (num & 0xff) + delta));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
