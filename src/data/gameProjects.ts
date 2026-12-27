import type { GameProject } from '../types/portfolio';
import { RESERVED_GAME_VIDEOS } from './mediaPaths';

export const GAME_PROJECTS: GameProject[] = [
  {
    id: 0,
    caseKey: 'g0',
    num: '01',
    title: 'THE LOST LAND',
    year: '2024',
    discipline: '3D Environment',
    tag: '2024 · 3D WORLD',
    subtitle: '遗落之地 · 废墟中的能源危机',
    summary:
      'A drifter enters an abandoned industrial city in search of the mineral that once powered it.',
    scope: 'Terrain & materials',
    status: 'Case Study',
    role: 'Environment Designer',
    overview:
      '在《遗落之地》中，能源短缺让人类把希望寄托在一种矿石上。开采留下的污染迫使居民离开。多年后，一位拾荒者回到这座工业城，在废墟中寻找能源的线索。',
    process:
      '我先在 Gaea 中塑造山脊、沟壑和侵蚀痕迹，再用建筑灰模确定镜头从荒原进入城区的路线。材质蒙版控制岩层和地表的过渡。最后让机械的橙光穿过灰绿色雾气，引导观众发现废墟中的动静。',
    poster: './assets/games/gp0.webp',
    video: RESERVED_GAME_VIDEOS.lost,
  },
  {
    id: 1,
    caseKey: 'g1',
    num: '02',
    title: 'NUO OPERA',
    year: '2025',
    discipline: 'VR Experience',
    tag: '2025 · IMMERSIVE VR',
    subtitle: '傩戏 · 用身体参与一场仪式',
    summary:
      'A visitor puts on a headset and steps into a Nuo ritual, where movement brings a masked deity to life.',
    scope: 'Motion capture & VR',
    status: 'Graduate Project',
    role: 'VR Interaction Designer',
    overview:
      '傩戏里的一个手势代表什么？我把庙宇、面具和仪式道具带进虚拟空间。参与者戴上头显，跟随傩神的动作，在三个场景中通过模仿、节奏和道具交互理解仪式。',
    process:
      '我从傩神的面具、服饰与身段中提取角色特征，用分镜安排每次动作提示出现的时机。Perception Neuron 记录表演动作，Unity 的粒子系统勾勒傩神的轮廓，让参与者看清动作的方向和停顿。',
    poster: './assets/games/gp1.webp',
    video: RESERVED_GAME_VIDEOS.nuoOpera,
  },
  {
    id: 2,
    caseKey: 'g2',
    num: '03',
    title: 'ECHOES OF AWAKENING',
    year: '2023',
    discipline: 'Interactive 3D',
    tag: '2023 · SCI-FI / CYBERPUNK',
    subtitle: '觉醒回声 · 循环中的自我意识',
    summary:
      'An AI retraces fragments of human memory through a laboratory, a settlement and a city of neon signs.',
    scope: 'Story & interaction',
    status: 'Case Study',
    role: 'Environment & Interaction Designer',
    overview:
      'Gandharva 从实验室醒来，沿着记忆碎片追寻自己的来历。随着探索深入，它发现自己也是实验的一部分。玩家以第一人称经历这段循环，逐渐怀疑眼前的记忆究竟属于谁。',
    process:
      '我用分镜串起实验室、聚落与霓虹街区。靠近容器时，气泡从液面升起。抓取、放下、进食和进入载具等动作，让玩家通过物体的反馈摸清世界的规则。',
    poster: './assets/games/gp2.webp',
    video: RESERVED_GAME_VIDEOS.echoes,
  },
  {
    id: 3,
    caseKey: 'g3',
    num: '04',
    title: 'FUTURE POOR CITY',
    year: '2024',
    discipline: '3D Environment',
    tag: '2024 · 3D WORLD',
    subtitle: '未来贫民城 · 工业聚落与生物设定',
    summary:
      'Rusting walkways frame an industrial settlement. In its shadows lives Crysorg, a creature with luminous mineral growths.',
    scope: 'Scene & character',
    status: 'Case Study',
    role: 'Environment & Character Designer',
    overview:
      '城市的住处嵌在管道、钢架和悬空步道之间。狭窄的通道限制了视线，远处的炉火和窗口透出的暖光，透露出这座工业聚落里仍有人生活。',
    process:
      '我先用分镜和灰模确定建筑的高度、连廊的走向和镜头落点，再加入锈迹与烟尘。角色 Crysorg 的皮肤像粗糙的岩石，青色晶体从肩部和手臂生长出来，与场景中的橙色火光形成对照。',
    poster: './assets/games/gp3.webp',
    video: RESERVED_GAME_VIDEOS.future,
  },
];
