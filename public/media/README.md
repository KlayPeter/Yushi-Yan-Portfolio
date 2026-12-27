# Reserved Media Directory (`public/media/`)

This directory preserves the external video and hover-trail photo paths referenced by the original portfolio (`Yushi-Yan-Portfolio-v11.1.html`).
When these files are absent, the UI gracefully displays the extracted high-resolution posters without breaking layout or navigation.
Once you place the original files at the exact paths below, they will activate automatically.

## 1. Game Project Demo Videos (3 files)

Configured in `src/data/gameProjects.ts` / `src/data/mediaPaths.ts`:

- `public/media/lost.mp4` — **01 / THE LOST LAND**
- `public/media/echoes.mp4` — **03 / ECHOES OF AWAKENING**
- `public/media/future.mp4` — **04 / FUTURE POOR CITY**

*(Note: Act 1 & Act 2 CRT workshop intro videos `workshop1.mp4` and `workshop2.mp4` were already embedded in the HTML and have been extracted to `public/assets/games/`.)*

## 2. Philosophy Hover Trail — `interaction` (22 images)

Place in `public/media/interaction/`:

- `01.jpg`, `04.jpg`, `05.jpg`, `06.jpg`, `07.jpg`, `10.jpg`, `11.jpg`, `111.jpg`
- `15 改.jpg`, `19.jpg`, `20.jpg`, `55.jpg`, `555.jpg`
- `IMG_1556.JPG`, `IMG_1614.JPG`, `IMG_1639.JPG`, `IMG_2226.JPG`, `IMG_2233.JPG`, `IMG_6836-16.jpg`
- `海报_画板.jpg`, `社区_2.png`, `首页_01_2.png`

## 3. Philosophy Hover Trail — `playground` (15 images)

Place in `public/media/playground/`:

- `01.png`, `02.png`, `03.png`, `04.png`, `05.jpg`, `06.png`
- `Frame 2036083671.png`, `LV01.0082.png`, `Picture_00038.png`
- `Snipaste_2025-09-27_10-51-15.png`, `slider-0-611ec9f5.png`, `slider-2-30cf6053.png`
- `图片71.jpg`, `图片79.png`, `图片82.jpg`
