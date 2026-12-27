<div align="center">

# Yushi Yan — Portfolio / Island Index

**Multidisciplinary Designer · Digital Products, Games & Interactive Spaces**

基于 **React 19 + TypeScript + Vite + GSAP + Three.js** 构建的沉浸式个人作品集网站

[在线预览（部署后替换）](#部署上线) · [快速开始](#快速开始) · [内容自定义](#内容维护与自定义) · [补充媒体资源](./public/media/README.md)

</div>

---

## ✨ 作品集亮点

由原 110.4 MB 单文件 HTML 作品集全面重构为组件化、数据驱动的现代 React 前端工程，100% 保留原始视觉美术与沉浸式交互：

- **UNIT/0 机械眼开场**（`EyeLoader`）：纯 Canvas ASCII 字符粒子开场与消散动画，支持点击/按键跳过，自动尊重系统减弱动态偏好。
- **3D Island Index 交互小岛**（`IslandHero`）：基于 Three.js 的黄昏海岛场景，支持拖拽旋转、双击复位与地标点击直达各章节。
- **Philosophy 理念宣言**（`PhilosophySection`）：划过关键词 `interaction` / `playground` 触发漂浮卡片轨迹动效。
- **About Me 塔罗翻牌**（`AboutSection` & `AboutModal`）：5 张 3D 扇面卡牌翻转与多页矢量个人详情弹窗（教育/实习/校园/项目/技能）。
- **Internet Products 4K 3D 书架**（`BookshelfSection` & `BookDetailOverlay`）：滚轮推进镜头拉近书架，7 本定制矢量书脊、3D 双页展开画册、专属配色皮肤与 67 张原作品集画册页按需懒加载。
- **Game Projects 控制台**（`GameIntroOverlay` / `GameProjectsSection` / `GameDetailOverlay`）：双幕 CRT 工作室开场转场、100vh 吸顶 01–04 章节控制台、二进制解码标题动效与全屏详情页。
- **Installation & 360° 实验画廊**（`InstallationSection` & `RadialGallerySection`）：磁吸装置卡片、独立主题弹窗与滚轮驱动的 360° 轨道画廊。
- **可拖拽贴边向导**（`IslandCompanion`）：带表情帧与对话气泡的 YUSHI & 小猫向导，支持自由拖拽贴边、快捷键调整与一键返回 `ISLAND INDEX`。

---

## ⚡ 性能优化成果

| 优化维度 | 优化前（原 HTML / 解包原始资产） | 优化后（当前工程） |
| :--- | :--- | :--- |
| 静态资源总体积 | 110.4 MB 单文件 / ~83 MB 原始资产 | **20.17 MB**（全量 WebP + 贴图去重 + H.264 `faststart` 视频，缩减超 **75%**） |
| JS 产物结构 | 单体脚本内联 | `index.js` **98.3 kB**（gzip **36.7 kB**）+ `vendor-react` / `vendor-gsap` 长期缓存 + 5 个弹窗按需懒加载 |
| 首屏与运行时开销 | 启动抢占预加载 + 135ms 定时轮询 + 空闲 rAF | 视口 `IntersectionObserver` 懒预加载、GPU `translate` 光标静止休眠、事件驱动向导与 `content-visibility` |

---

## 🛠️ 技术栈

- **框架与构建**：React 19 · TypeScript 5.8 · Vite 6
- **动效与 3D**：GSAP 3 + ScrollTrigger · Three.js（3D Island Index）· Web Animations API
- **样式与资产**：模块化原生 CSS（7 层样式隔离 + 分项目 CSS 变量皮肤）· WebP · SVG · H.264 MP4

---

## 🚀 快速开始

### 环境要求
- **Node.js** `>= 18.x`（推荐 v20 / v22+）
- **npm** `>= 9.x`

### 本地运行

```bash
# 1. 克隆仓库
git clone https://github.com/yanysssssss-creator/Yushi-Yan-Portfolio.git
cd Yushi-Yan-Portfolio

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器（默认 http://localhost:5173）
npm run dev
```

### 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动本地热更新开发服务器 |
| `npm run typecheck` | 执行 TypeScript 严格类型检查 |
| `npm run build` | 类型检查并构建生产产物至 `dist/` |
| `npm run preview` | 本地预览 `dist/` 生产构建效果 |

---

## 📁 目录结构

```text
Yushi-Yan-Portfolio/
├── public/
│   ├── island/                 # 3D Island Index 独立页面（共享 ocean.webp）
│   ├── assets/                 # 优化后的静态资产
│   │   ├── about/              # 塔罗牌正反面与 7 页详情 SVG
│   │   ├── shelf/              # 书房场景与 7 本产品封面 WebP
│   │   ├── games/              # 4 张游戏封面 WebP + 2 段 CRT 开场视频
│   │   ├── gallery/            # 360° 画廊图、装置视觉图、海面与罗盘背景
│   │   ├── guide/              # 向导精灵图 atlas.webp
│   │   └── sheets/             # 67 张原作品集高清画册页 WebP
│   └── media/                  # 预留外部视频与悬停图集目录（见内含 README.md）
├── src/
│   ├── components/             # 18 个页面章节与交互弹层组件
│   ├── data/                   # 全部内容、项目、皮肤、联系方式与媒体路径配置
│   ├── hooks/                  # GSAP 滚动动画与滚轮步进控制
│   ├── styles/                 # 7 个按层拆分的 CSS 样式模块
│   ├── types/                  # TypeScript 数据类型定义
│   ├── utils/                  # 浏览器历史栈管理、矢量书脊生成、二进制乱码动效
│   ├── App.tsx                 # 根组件与懒加载弹层编排
│   └── main.tsx                # 入口文件与样式/CSS 变量初始化
├── index.html
├── vite.config.ts              # Vite 配置（已设 base: './' 与 vendor 分包）
└── package.json
```

---

## ✏️ 内容维护与自定义

所有展示文案、作品列表与样式主题都已和 React 组件彻底解耦，日常维护只需编辑 `src/data/` 下的数据文件：

- **修改联系方式与社交链接**：编辑 [`src/data/contact.ts`](./src/data/contact.ts)（邮箱、手机号、微信、Behance / Dribbble / LinkedIn / Instagram 链接与页脚状态）。
- **管理互联网产品（3D 书架）**：编辑 [`src/data/shelfProjects.ts`](./src/data/shelfProjects.ts)。
- **管理游戏项目**：编辑 [`src/data/gameProjects.ts`](./src/data/gameProjects.ts)。
- **管理装置与 360° 画廊**：编辑 [`src/data/installations.ts`](./src/data/installations.ts)。
- **调整画册原页与章节标题**：编辑 [`src/data/projectSheets.ts`](./src/data/projectSheets.ts)。
- **调整各项目详情页配色主题**：编辑 [`src/data/caseSkins.ts`](./src/data/caseSkins.ts)。

### 补充可选外部媒体（视频与悬停图集）

原 HTML 中未内嵌的外部媒体路径已完整保留在 [`src/data/mediaPaths.ts`](./src/data/mediaPaths.ts) 中；缺失时页面会自动展示高清海报，不影响任何交互。只需将对应原文件放入 `public/media/` 即可自动生效：

- **3 段游戏演示视频**：`public/media/lost.mp4`、`public/media/echoes.mp4`、`public/media/future.mp4`
- **理念区悬停轨迹图集**：`public/media/interaction/*`（22 张）、`public/media/playground/*`（15 张）

完整文件名对照表见 [`public/media/README.md`](./public/media/README.md)。

---

## 🌐 部署上线

本项目为纯静态前端构建产物（`dist/`），`vite.config.ts` 已配置 `base: './'`，推荐以下部署方式：

- **Vercel（推荐，原生免费支持 Private 私密仓库）**：
  1. 登录 [Vercel](https://vercel.com) 并授权 GitHub 账号。
  2. 点击 **Add New Project** 导入私密仓库 `Yushi-Yan-Portfolio`。
  3. 框架自动识别为 **Vite**（Build Command: `npm run build`，Output Directory: `dist`），点击 **Deploy** 即可获得 HTTPS 在线链接，后续每次 `git push` 自动更新。
- **Cloudflare Pages（同样免费支持 Private 私密仓库）**：
  - 关联仓库，构建命令填 `npm run build`，输出目录填 `dist` 即可。
- **GitHub Pages**：
  - 注意：GitHub 私密仓库开启 GitHub Pages 需要 GitHub Pro 及以上套餐；若转为公开仓库可免费使用 GitHub Actions 构建部署 `dist/`。

---

<div align="center">

© Yushi Yan · DESIGN IS A DIGITAL EXPERIENCE

</div>
