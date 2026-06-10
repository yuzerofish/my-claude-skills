import type {TreemapVideoData} from '../types/treemap-video';

export const DEFAULT_MUSIC_ID = 'hd235-bright-life';

type MusicTrack = {
  id: string;
  label: string;
  filename: string;
  keywords: string[];
};

const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'hd235-epic-inspire',
    label: '大气震撼史诗宣传励志',
    filename: 'HD235大气震撼史诗宣传励志.mp3',
    keywords: ['战争', '军事', '冲突', '史诗', '历史'],
  },
  {
    id: 'hd235-bold-forward',
    label: '大气宣传勇往直前',
    filename: 'HD235大气宣传勇往直前.mp3',
    keywords: ['GDP', '经济', '增长', '发展', '财富'],
  },
  {
    id: 'hd235-violin-epic',
    label: '大气宣传小提琴史诗',
    filename: 'HD235大气宣传小提琴史诗.mp3',
    keywords: ['俄罗斯', '苏联', '欧洲', '古典'],
  },
  {
    id: 'hd235-riding-waves',
    label: '大气震撼宣传乘风破浪',
    filename: 'HD235大气震撼宣传乘风破浪.mp3',
    keywords: ['贸易', '航运', '出口', '港口'],
  },
  {
    id: 'hd235-bright-life',
    label: '轻快愉悦美好生活',
    filename: 'HD235轻快愉悦美好生活.mp3',
    keywords: ['生活', '人生', '时间', '快乐', '健康', '日常'],
  },
  {
    id: 'hd235-uplifting-2',
    label: '大气震撼宣传鼓舞人心2',
    filename: 'HD235大气震撼宣传鼓舞人心2.mp3',
    keywords: ['科技', 'AI', '未来', '创新'],
  },
];

export function resolveMusicTrack(data: TreemapVideoData, musicId?: string): MusicTrack {
  if (musicId) {
    const track = MUSIC_TRACKS.find((t) => t.id === musicId);
    if (track) return track;
  }

  const primaryText = [data.slug, data.title, data.titleEn, data.summary]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (/\bai\b|token|人工智能|推理|算力/.test(primaryText)) {
    return MUSIC_TRACKS.find((track) => track.id === 'hd235-uplifting-2') ?? MUSIC_TRACKS[0];
  }

  const searchText = [
    data.slug,
    data.title,
    data.titleEn,
    data.summary,
    ...(data.tree.children?.map((c) => c.name) ?? []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let bestMatch = MUSIC_TRACKS[0];
  let bestScore = 0;

  for (const track of MUSIC_TRACKS) {
    let score = 0;
    for (const kw of track.keywords) {
      if (searchText.includes(kw.toLowerCase())) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = track;
    }
  }

  return bestMatch;
}

export function getMusicSrc(track: MusicTrack): string {
  return `music/${track.filename}`;
}
