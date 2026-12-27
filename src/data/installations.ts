import type { InstallationProject, RadialGalleryItem } from '../types/portfolio';
import { ASSETS } from './mediaPaths';

export const INSTALLATIONS: InstallationProject[] = [
  {
    id: 0,
    caseKey: 'i0',
    year: '2024',
    title: '数字梦境',
    label: '沉浸式数字艺术装置',
    enSubtitle: 'Interactive Digital Art Installation',
    desc: '沉浸式数字艺术装置 / Interactive Digital Art Installation',
    bgClass: 'inst-bg-1',
    studyImg: ASSETS.studies.study0,
    delay: 0,
  },
  {
    id: 1,
    caseKey: 'i1',
    year: '2023',
    title: '声音建筑',
    label: '声音可视化交互装置',
    enSubtitle: 'Sound Visualization Installation',
    desc: '声音可视化交互装置 / Sound Visualization Installation',
    bgClass: 'inst-bg-2',
    studyImg: ASSETS.studies.study1,
    delay: 0.1,
  },
  {
    id: 2,
    caseKey: 'i2',
    year: '2022',
    title: '数据编织',
    label: '数据可视化艺术装置',
    enSubtitle: 'Data Visualization Art',
    desc: '数据可视化艺术装置 / Data Visualization Art',
    bgClass: 'inst-bg-3',
    studyImg: ASSETS.studies.study2,
    delay: 0.2,
  },
];

export const RADIAL_GALLERY_ITEMS: RadialGalleryItem[] = [
  { deg: 0, kind: 'image', src: './assets/gallery/archive-W.webp', alt: 'Archive Study W' },
  { deg: 45, kind: 'video', poster: ASSETS.studies.study2, alt: 'Interactive Study 03' },
  { deg: 90, kind: 'image', src: './assets/gallery/archive-L.webp', alt: 'Archive Study L' },
  { deg: 135, kind: 'video', poster: ASSETS.studies.study0, alt: 'Interactive Study 01' },
  { deg: 180, kind: 'image', src: './assets/gallery/archive-R.webp', alt: 'Archive Study R' },
  { deg: 225, kind: 'image', src: './assets/gallery/archive-D.webp', alt: 'Archive Study D' },
  { deg: 270, kind: 'video', poster: ASSETS.studies.study1, alt: 'Interactive Study 02' },
  { deg: 315, kind: 'image', src: './assets/gallery/archive-O.webp', alt: 'Archive Study O' },
];
