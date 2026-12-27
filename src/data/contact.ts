import type { GuideMood } from '../types/portfolio';

export const CONTACT_INFO = [
  { label: 'EMAIL', value: 'yanyushi.design@email.com', delay: 0 },
  { label: 'PHONE', value: '+86 138-xxxx-xxxx', delay: 0.1 },
  { label: 'WECHAT', value: 'yanyushi_design', delay: 0.2 },
];

export const SOCIAL_LINKS = [
  { label: 'Behance', href: '#' },
  { label: 'Dribbble', href: '#' },
  { label: 'LinkedIn', href: '#' },
  { label: 'Instagram', href: '#' },
];

export const FOOTER_META = {
  name: 'YAN YUSHI',
  year: '2024',
  tagline: 'DESIGN IS A DIGITAL EXPERIENCE',
  status: 'AVAILABLE FOR WORK',
};

export const ISLAND_SPOTS = ['灯塔', '天文台', '码头小屋', '艺术馆', '摩天轮'] as const;
export const ISLAND_TITLES = ['我的故事', '产品项目', '游戏项目', '互动装置', '实验画廊'] as const;

export const GUIDE_MOOD_SCRIPTS: Record<GuideMood, [number, number, number]> = {
  hello: [1, 0, 1],
  tour: [2, 0, 2],
  joy: [1, 3, 0],
  flip: [5, 0, 5],
  read: [0, 4, 4],
  look: [2, 4, 4],
  thanks: [3, 1, 3],
  show: [0, 2, 2],
  picked: [3, 5, 5],
  turn: [0, 3, 3],
};

export const GUIDE_SCENE_HOLD_POSE: Record<string, number> = {
  home: 1,
  map: 2,
  about: 5,
  books: 4,
  spread: 4,
  games: 2,
  gallery: 3,
};
