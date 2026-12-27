import type { TrailImageItem } from '../types/portfolio';

/**
 * Centralized static asset paths (served from `public/`).
 * Using relative `./` paths ensures compatibility both at domain root and sub-path deployments.
 */
export const ASSETS = {
  islandPage: './island/index.html',
  ocean: './assets/gallery/ocean.webp',
  rose: './assets/gallery/rose.svg',
  guideAtlas: './assets/guide/atlas.webp',
  studies: {
    study0: './assets/gallery/study0.svg',
    study1: './assets/gallery/study1.svg',
    study2: './assets/gallery/study2.svg',
  },
  about: {
    bgPattern: './assets/about/bg-pattern.svg',
    overlay: './assets/about/about-overlay.svg',
    cancelIcon: './assets/about/cancel-icon.svg',
    whiteBack: './assets/about/white-back.svg',
    redBack: './assets/about/red-back.svg',
  },
  shelf: {
    scene: './assets/shelf/shelf-scene.webp',
  },
  workshopVideos: {
    loop: './assets/games/workshop1.mp4',
    dive: './assets/games/workshop2.mp4',
  },
  plateUrl: (id: number) => `./assets/sheets/${id}.webp`,
} as const;

/**
 * Reserved external media paths under `public/media/`.
 * Drop the original files into `public/media/` to enable them automatically without code changes.
 */
export const RESERVED_GAME_VIDEOS = {
  lost: './media/lost.mp4',
  nuoOpera: null,
  echoes: './media/echoes.mp4',
  future: './media/future.mp4',
} as const;

/**
 * Reserved hover-trail images for the "interaction" hotspot (22 images).
 * Place files in `public/media/interaction/`.
 */
export const INTERACTION_TRAIL_IMAGES: TrailImageItem[] = [
  { src: './media/interaction/01.jpg', width: 2607, height: 1728 },
  { src: './media/interaction/04.jpg', width: 4800, height: 3200 },
  { src: './media/interaction/05.jpg', width: 3200, height: 4800 },
  { src: './media/interaction/06.jpg', width: 3400, height: 5100 },
  { src: './media/interaction/07.jpg', width: 3200, height: 4800 },
  { src: './media/interaction/10.jpg', width: 4800, height: 3200 },
  { src: './media/interaction/11.jpg', width: 3200, height: 4800 },
  { src: './media/interaction/111.jpg', width: 3072, height: 1728 },
  { src: './media/interaction/15%20%E6%94%B9.jpg', width: 4800, height: 3200 },
  { src: './media/interaction/19.jpg', width: 3840, height: 2160 },
  { src: './media/interaction/20.jpg', width: 6000, height: 4000 },
  { src: './media/interaction/55.jpg', width: 3417, height: 2278 },
  { src: './media/interaction/555.jpg', width: 3200, height: 4800 },
  { src: './media/interaction/IMG_1556.JPG', width: 3984, height: 2656 },
  { src: './media/interaction/IMG_1614.JPG', width: 3984, height: 2656 },
  { src: './media/interaction/IMG_1639.JPG', width: 1992, height: 1328 },
  { src: './media/interaction/IMG_2226.JPG', width: 2656, height: 3984 },
  { src: './media/interaction/IMG_2233.JPG', width: 3984, height: 2656 },
  { src: './media/interaction/IMG_6836-16.jpg', width: 4200, height: 2800 },
  { src: './media/interaction/%E6%B5%B7%E6%8A%A5_%E7%94%BB%E6%9D%BF.jpg', width: 1159, height: 1736 },
  { src: './media/interaction/%E7%A4%BE%E5%8C%BA_2.png', width: 950, height: 2060 },
  { src: './media/interaction/%E9%A6%96%E9%A1%B5_01_2.png', width: 950, height: 2060 },
];

/**
 * Reserved hover-trail images for the "playground" hotspot (15 images).
 * Place files in `public/media/playground/`.
 */
export const PLAYGROUND_TRAIL_IMAGES: TrailImageItem[] = [
  { src: './media/playground/01.png', width: 1920, height: 1080 },
  { src: './media/playground/02.png', width: 1920, height: 1080 },
  { src: './media/playground/03.png', width: 1920, height: 1080 },
  { src: './media/playground/04.png', width: 2107, height: 1181 },
  { src: './media/playground/05.jpg', width: 1280, height: 1280 },
  { src: './media/playground/06.png', width: 3840, height: 2160 },
  { src: './media/playground/Frame%202036083671.png', width: 2340, height: 1080 },
  { src: './media/playground/LV01.0082.png', width: 1920, height: 782 },
  { src: './media/playground/Picture_00038.png', width: 2567, height: 1050 },
  { src: './media/playground/Snipaste_2025-09-27_10-51-15.png', width: 2060, height: 1204 },
  { src: './media/playground/slider-0-611ec9f5.png', width: 1280, height: 720 },
  { src: './media/playground/slider-2-30cf6053.png', width: 1280, height: 720 },
  { src: './media/playground/%E5%9B%BE%E7%89%8771.jpg', width: 933, height: 1187 },
  { src: './media/playground/%E5%9B%BE%E7%89%8779.png', width: 2393, height: 1596 },
  { src: './media/playground/%E5%9B%BE%E7%89%8782.jpg', width: 1091, height: 614 },
];
