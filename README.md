# Yushi Yan — Portfolio / Island Index (React + TypeScript + Vite)

由原 110 MB 单文件 HTML 作品集（`Yushi-Yan-Portfolio-v11.1.html`）重构为模块化 **React 19 + TypeScript + Vite + GSAP** 前端工程，所有内嵌资源已自动抽离至 `public/`，代码结构清晰、易于二次开发与长期维护。

## 核心亮点

- **极致轻量与性能优化**：告别 110.4 MB 单体 HTML，所有静态图、67 张作品集原页与双份重复贴图均转为高质量 **WebP** 并去重，两段开场视频经 H.264 + `faststart` 压制，整体静态资产由 ~83 MB 降至 **20.17 MB**（降幅超 75%）。
- **零首屏资源争抢 & 低空闲开销**：
  - Vite 独立拆分 `vendor-react` / `vendor-gsap` 长期缓存包，5 个全屏弹层与详情页均采用 `React.lazy` 按需懒加载（主入口 JS 仅 98 KB / gzip 36.8 KB）。
  - 非首屏图片/视频与预加载均由 `IntersectionObserver` 视口懒触发，自定义光标使用 GPU `translate` 并在鼠标静止时自动休眠 `rAF`，向导组件改为事件驱动更新。
- **完整视觉与交互还原**：
  - `EyeLoader`：UNIT/0 机械眼 ASCII Canvas 开场动画（支持点击/按键跳过，尊重 `prefers-reduced-motion`）。
  - `IslandHero`：Three.js 3D Island Index 交互小岛（支持拖拽旋转、双击复位、地标点击直达各章节）。
  - `PhilosophySection`：理念宣言 + 橙色关键词悬停卡片轨迹交互。
  - `AboutSection` & `AboutModal`：5 张 3D 扇面塔罗牌翻转 + 多页 SVG 详情弹窗。
  - `BookshelfSection` & `BookDetailOverlay`：4K 书房推进镜头的 3D 书架、7 本定制矢量书脊、双页 3D 展开书页、全屏项目详情与 67 张原作品集画册页按需懒加载。
  - `GameIntroOverlay`、`GameProjectsSection` & `GameDetailOverlay`：CRT 工作室双幕开场转场、01–04 滚轮吸顶控制台与二进制解码动效、游戏详情页。
  - `InstallationSection`、`InstallationModal` & `RadialGallerySection`：3 个装置作品卡片与专属主题弹窗、360° 滚动旋转实验画廊。
  - `IslandCompanion`：可拖拽贴边的 YUSHI & 小猫向导（含快捷返回 `ISLAND INDEX` 按钮）。
- **配置与视图分离**：项目文案、标签、章节目录、配色方案、媒体路径全部集中在 `src/data/`，无需改组件即可增删作品。

## 快速开始

```bash
npm install
npm run dev
```

生产构建与预览：

```bash
npm run build
npm run preview
```

## 目录结构

```text
├── public/
│   ├── island/          # 3D Island Index 独立页面与海面贴图
│   ├── assets/          # 解包抽离的静态资源（about / shelf / games / gallery / guide / sheets）
│   └── media/           # 预留外部视频与悬停图集路径（放入对应文件即自动生效，见 public/media/README.md）
├── src/
│   ├── components/      # 各章节与交互弹层 React 组件
│   ├── data/            # 全部文案、项目、画册页码、配色皮肤与媒体路径配置
│   ├── hooks/           # GSAP 滚动动画与滚轮步进控制 Hooks
│   ├── styles/          # 按模块拆分的 CSS（base / sections / bookshelf / game-projects / nocturne-theme / companion / case-skins）
│   ├── types/           # TypeScript 类型定义
│   ├── utils/           # 浏览器历史栈管理、矢量书脊生成、二进制乱码解码
│   ├── App.tsx
│   └── main.tsx
└── vite.config.ts
```

## 补充缺失媒体资源（可选）

原 HTML 中引用但未打包的外部视频与悬停图集路径均已保留在 `src/data/mediaPaths.ts` 中。缺失时会自动优雅展示高清海报图；后续只需将对应文件放入 `public/media/` 即可自动播放，无需修改代码：

- 游戏演示视频：`public/media/lost.mp4`、`public/media/echoes.mp4`、`public/media/future.mp4`
- 理念区悬停图集：`public/media/interaction/*`、`public/media/playground/*`

详细文件清单见 [public/media/README.md](./public/media/README.md)。
