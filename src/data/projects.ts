export type ProjectLink = {
  kind: 'project' | 'repo' | 'release' | 'video';
  label: string;
  href: string;
};

export type DesignPoint = {
  label: string;
  text: string;
};

export type DesignGroup = {
  title: string;
  intro?: string;
  points: DesignPoint[];
};

export type ProjectImage = {
  file: string;
  caption: string;
  alt: string;
  width: number;
  height: number;
  nature: '实机画面' | '设计文档配图';
};

export type ProjectVideo = {
  src: string;
  poster: string;
  duration: string;
  label: string;
  note: string;
  /** 成片本身的倍速：1× 或 2.5× */
  sourceRate: '1×' | '2.5×';
  /** 外部视频页（例如 B 站） */
  externalUrl?: string;
  externalLabel?: string;
};

export type Project = {
  slug: string;
  index: string;
  name: string;
  typeLine: string;
  typeShort: string;
  period: string;
  periodShort: string;
  engine: string;
  role: string;
  summary: string;
  coreGameplay: string;
  groups: DesignGroup[];
  verification: DesignPoint[];
  images: ProjectImage[];
  video?: ProjectVideo;
  /** 浏览器里可直接游玩的独立页面 */
  playUrl?: string;
  playNote?: string;
  accent: string;
  tags: string[];
  links: ProjectLink[];
};

export const PROJECTS: Project[] = [
  {
    slug: 'xunshengzhe',
    index: '01',
    name: '循声者',
    typeLine: 'UE5.8 第三人称战斗解谜 Demo',
    typeShort: 'UE5.8 第三人称战斗解谜',
    period: '2026.11 – 2026.12',
    periodShort: '2026.11–12',
    engine: 'UE5.8；Blender 脚本生成地形与机关，经 FBX 自动组装',
    role: '独立设计与开发',
    summary:
      '参考《最后生还者》系列，学习其怪物设计、关卡动线等内容，加入新的战斗与解密手段并完成 Demo。',
    coreGameplay:
      '玩家观察场景，规划波的发射、转接与命中路线，借场景道具或怪物来接力，解开机关、打通前路。',
    groups: [
      {
        title: '游戏设计',
        points: [
          {
            label: '策略循环',
            text: '先观察距离、遮挡与目标状态，再规划并预览传波路线，接着发波验证后按反馈调整站位或接力点。',
          },
          {
            label: '能力复用',
            text: '逐步加入新规则、组合已学规则，让玩家迁移已有经验反复验证，完成机关解密、破障与应对敌人。',
          },
          {
            label: '怪物巧用',
            text: '视觉敌人追踪冲撞，听声敌人巡逻扑击；玩家可用选择多种手段，利用或者击败敌人完成解密。',
          },
          {
            label: '动线与引导',
            text: '按剧情目标编排区域开放与探索动线，结合 POI 地标、sequencer 镜头展示，引导观察和探索。',
          },
          {
            label: '跨区机关',
            text: '以传递波联动各区机关，让玩家根据水位、浮筏与供电状态推演一处操作如何改变远端通路。',
          },
          {
            label: '任务与剧情',
            text: '由末班车失联引出求援，沿断桥绕湖、井底探索、断崖追查线索，并亲手发出信号完成求救结局。',
          },
        ],
      },
    ],
    verification: [
      {
        label: '设计验证',
        text: '由手绘地图、场景描述推进至白盒搭建，递进设计与验证区域目标、玩家动线与跨区机关解法。',
      },
      {
        label: '技术落地',
        text: '搭建支持场景与机制并行管线，用 Blender 脚本生成地形与机关，经 FBX 导入 UE5.8 自动组装。',
      },
    ],
    images: [
      {
        file: 'media/xunshengzhe/cover.webp',
        caption: '山谷区域总览｜设计文档配图',
        alt: '《循声者》山谷区域俯视总览，可见河道、桥梁、建筑与供电设施',
        width: 1180,
        height: 638,
        nature: '设计文档配图',
      },
      {
        file: 'media/xunshengzhe/01.webp',
        caption: '共鸣门｜实机画面',
        alt: '角色站在共鸣门前，画面右上角显示任务提示「循着喊声，去左边屋檐下找守夜人」',
        width: 1280,
        height: 720,
        nature: '实机画面',
      },
      {
        file: 'media/xunshengzhe/02.webp',
        caption: '浮筏桥｜实机画面',
        alt: '角色背对镜头走在浮筏桥上，桥面铺有铁轨，远处是通往井下的升降梯',
        width: 1280,
        height: 720,
        nature: '实机画面',
      },
    ],
    video: {
      src: 'media/video/xunshengzhe.mp4',
      poster: 'media/xunshengzhe/01.webp',
      duration: '06:16',
      label: '完整流程演示',
      note: '成片 2.5× 速剪',
      sourceRate: '2.5×',
    },
    accent: '#8FD6B4',
    tags: ['战斗解谜', '传波路线', '跨区机关'],
    links: [
      { kind: 'project', label: '独立项目主页', href: 'https://a7t7o.github.io/xunshengzhe/' },
      { kind: 'repo', label: 'GitHub 仓库', href: 'https://github.com/a7T7o/xunshengzhe' },
      {
        kind: 'release',
        label: 'Release · showcase-20261220',
        href: 'https://github.com/a7T7o/xunshengzhe/releases/tag/showcase-20261220',
      },
    ],
  },
  {
    slug: 'quanyuanneigui',
    index: '02',
    name: '全员内鬼',
    typeLine: 'UE5 第三人称办公室潜入解谜 Demo',
    typeShort: 'UE5 办公室潜入解谜',
    period: '2026.11 – 2026.12',
    periodShort: '2026.11–12',
    engine: 'UE5.8 C++；Slate；JSON 驱动；HTML 全量交互原型',
    role: '独立设计与开发',
    summary:
      '借鉴《天国拯救》的自由与剧情穿插节奏、目击质问设计，结合办公室工作与秘密委托构建可玩 Demo。',
    coreGameplay:
      '玩家以策划工作掩护秘密委托，通过聊天与企微通讯，引导或利用同事完成任务、应对目击与质问。',
    groups: [
      {
        title: '剧情与关卡设计',
        points: [
          {
            label: '剧情设定',
            text: '疲惫策划加班入梦，从代人传话卷入身份被冒用的危机，最终由物件线索辨认委托者。',
          },
          {
            label: '任务节奏',
            text: '让交接、催稿、会议等正常工作与秘密委托相互打断，在危机与喘息之间形成紧张起伏。',
          },
          {
            label: '关卡设计',
            text: '复用同一层办公楼的工位、走廊和会议区，随任务、信息与人物关系变化更新目标和风险。',
          },
          {
            label: '失败反馈',
            text: '按超时、目击等失败原因提供针对性提示与重试方向，帮助玩家看懂问题、调整下一步。',
          },
        ],
      },
      {
        title: 'NPC 设计',
        intro: '为策划组及跨岗位同事设计各自的职务背景、关系与个人事务。',
        points: [
          {
            label: '日程与交互',
            text: '按剧情阶段编排工作、会议、离席与回座，玩家通过交付工作产出或企微，支开或引导关键同事。',
          },
          {
            label: '目击与质问',
            text: '依据人物位置、视线与遮挡安排发现条件，借座、取物等秘密行动可能引来质问或报告。',
          },
          {
            label: '聊天与回应系统',
            text: '参考《天国拯救》按目击事实设计回应分支，将获取信息、解释脱身或反击与任务风险相连。',
          },
        ],
      },
    ],
    verification: [
      {
        label: '原型验证',
        text: '以 HTML 制作手机 / 电脑全量交互原型，并设计日程编排器，辅助验证消息流程与 NPC 行动安排。',
      },
      {
        label: '工程实现',
        text: '以 UE5.8 C++ 实现交互与阶段逻辑，用 Slate 搭建设备界面、JSON 驱动主要剧情条件与分支。',
      },
    ],
    images: [
      {
        file: 'media/quanyuanneigui/cover.webp',
        caption: '例会开场｜实机画面',
        alt: '办公室例会场景，同事围坐长桌，右侧投影屏幕显示「星海旅人」',
        width: 1280,
        height: 720,
        nature: '实机画面',
      },
      {
        file: 'media/quanyuanneigui/01.webp',
        caption: '企微聊天界面｜实机画面',
        alt: '游戏内电脑屏幕上的企微聊天窗口，显示开发对接群的对话与附件选项',
        width: 960,
        height: 540,
        nature: '实机画面',
      },
      {
        file: 'media/quanyuanneigui/02.webp',
        caption: '会议桌交付｜实机画面',
        alt: '会议室长桌旁，玩家角色站在同事身边，画面下方显示递交通知和同事对话',
        width: 960,
        height: 540,
        nature: '实机画面',
      },
    ],
    video: {
      src: 'media/video/quanyuanneigui.mp4',
      poster: 'media/quanyuanneigui/cover.webp',
      duration: '05:43',
      label: '完整主线演示',
      note: '成片 2.5× 速剪',
      sourceRate: '2.5×',
    },
    accent: '#FF9270',
    tags: ['潜入解谜', '目击质问', '日程编排'],
    links: [
      { kind: 'project', label: '独立项目主页', href: 'https://a7t7o.github.io/quanyuanneigui/' },
      { kind: 'repo', label: 'GitHub 仓库', href: 'https://github.com/a7T7o/quanyuanneigui' },
      {
        kind: 'release',
        label: 'Release · showcase-20261220',
        href: 'https://github.com/a7T7o/quanyuanneigui/releases/tag/showcase-20261220',
      },
    ],
  },
  {
    slug: 'chalu',
    index: '03',
    name: '最后一帧·岔路',
    typeLine: 'AIGC 互动影游 Demo',
    typeShort: 'AIGC 互动影游',
    period: '2026.10 – 2026.10',
    periodShort: '2026.10',
    engine: 'AI 视频生成管线；HTML / JavaScript 状态机；双视频槽',
    role: '独立设计与开发',
    summary:
      '借鉴《底特律：变人》的限时选择与《暴雨》的动作交互，设计雨夜送药互动影游。',
    coreGameplay:
      '玩家在雨夜送药途中作限时选择，以组合操作完成扶车，且先前行为会改变后续选项与镜头。',
    groups: [
      {
        title: '互动设计',
        points: [
          {
            label: '分支后果',
            text: '剧情中扶人会影响后续车辆是否让行，带猫会改变取药时的镜头，不同选择均回归主线结局。',
          },
          {
            label: '动作参与',
            text: '将连续动作拆解映射为键鼠输入与鼠标移动，完整设计连续动作中松手失误、阶段回退的全量演出。',
          },
        ],
      },
      {
        title: '制作管线',
        intro:
          '10 小时内搭建 AI 视频生成管线并跑通全流程，完成提示词架构优化与中间审核工具设计。',
        points: [
          {
            label: '分段与生成',
            text: '按镜头、动作和首尾状态建立字段表并组合提示词，用参考图与首尾帧约束连续性。',
          },
          {
            label: '审核与返修',
            text: '逐段核对人物、车辆、天气与镜头接缝，标记问题、回查提示词并追踪返修复核。',
          },
          {
            label: '机检与验收',
            text: '人工制定内容与接缝标准，机器读图初筛、程序检查格式与解码，再由人工复核裁定。',
          },
        ],
      },
    ],
    verification: [
      {
        label: '技术落地',
        text: '用 HTML / JavaScript 状态机管理分支与 QTE 阶段，以双视频槽衔接本地预生成素材。',
      },
    ],
    images: [
      {
        file: 'media/chalu/cover.webp',
        caption: '路口选择｜实机画面',
        alt: '雨夜摩托车第一视角停在路口，左侧通往隧道、右侧通往大桥，画面出现「左·隧道」「右·大桥」选项',
        width: 1440,
        height: 856,
        nature: '实机画面',
      },
      {
        file: 'media/chalu/01.webp',
        caption: '水坑与等车人｜实机画面',
        alt: '雨夜街道积水旁出现「慢慢刹车，开过去」的限时选项，路边有人抱着孩子等车',
        width: 1440,
        height: 856,
        nature: '实机画面',
      },
      {
        file: 'media/chalu/02.webp',
        caption: '猫支线｜实机画面',
        alt: '角色蹲在隧道里抚摸橘猫，身旁停着摩托车',
        width: 1440,
        height: 856,
        nature: '实机画面',
      },
      {
        file: 'media/chalu/03.webp',
        caption: '扶车动作分镜｜设计文档配图',
        alt: '四格分镜展示 0 秒到 3 秒连续扶车动作的第一视角变化，每格标有时间码',
        width: 800,
        height: 540,
        nature: '设计文档配图',
      },
    ],
    playUrl: 'https://a7t7o.github.io/chalu-play/',
    playNote: '建议桌面端键鼠体验',
    accent: '#7FA8FF',
    tags: ['限时选择', '分支后果', 'AIGC 管线'],
    links: [
      { kind: 'project', label: '独立项目主页', href: 'https://a7t7o.github.io/chalu/' },
      { kind: 'repo', label: 'GitHub 仓库', href: 'https://github.com/a7T7o/chalu' },
      {
        kind: 'release',
        label: 'Release · showcase-20261220',
        href: 'https://github.com/a7T7o/chalu/releases/tag/showcase-20261220',
      },
    ],
  },
  {
    slug: 'sunset',
    index: '04',
    name: 'Sunset',
    typeLine: 'Unity 6 2D 像素生活模拟 RPG Demo',
    typeShort: 'Unity 6 像素生活模拟 RPG',
    period: '2025.11 – 2026.04',
    periodShort: '2025.11–2026.04',
    engine: 'Unity 6；C#；多 Agent 协作工作流',
    role: '独立设计与开发',
    summary:
      '学习与复刻《星露谷物语》的核心系统与部分玩法构建，主导复杂系统设计、开发整合、完整流程落地。',
    coreGameplay:
      '以采集、耕种与制作为核心，配合剧情教学与任务引导，让玩家在轻松游玩节奏中探索聚落与养成。',
    groups: [
      {
        title: '生活模拟系统',
        points: [
          {
            label: '农田操作反馈',
            text: '覆盖开垦、播种、浇水与收获；用目标格预览和待做队列，让操作的目标、顺序与结果可见。',
          },
          {
            label: '背包与箱子',
            text: '以堆叠、拆分与快捷转移衔接随身携带和集中储物；箱子可被敲动，移动后同步改变通路。',
          },
          {
            label: '跨场景存档',
            text: '保存玩家、背包、箱内物品与场景对象状态，读档重建增删物件，支持切场后接续已有进度。',
          },
          {
            label: '天气与遮挡',
            text: '联动天气、云影与树影，区分林外仅淡出挡视单树、林内整片渐隐，避免树冠遮住角色。',
          },
          {
            label: '导航与剧情',
            text: '物件变化后更新导航，避免沿旧路线受阻；剧情导演协调 NPC 引导、对话与首日事件。',
          },
        ],
      },
      {
        title: '多 Agent 协作工作流',
        intro: '按模块组织分工，建立修改边界、共享区防冲突、隔离开发与统一验收流程。',
        points: [
          {
            label: '模块分工',
            text: '将农田、NPC、导航等拆成有依赖的任务，明确修改范围，跟踪设计、实现、自测与返修。',
          },
          {
            label: '共享区治理',
            text: '共享场景保持唯一写者，将线程分级，总控统筹资源，按需用 Worktree 隔离、Git 留回退点。',
          },
          {
            label: '工具与验收',
            text: '搭建 MCP + Cli 高速工作流，配合脚本和编辑器工具完成重复批量工作、自检、返工与合入。',
          },
        ],
      },
    ],
    verification: [],
    images: [
      {
        file: 'media/sunset/cover.webp',
        caption: 'Day1 河岸与旧屋｜实机画面',
        alt: '像素风河岸场景，可见木桥、流水、旧屋与屋前的工作台',
        width: 1600,
        height: 900,
        nature: '实机画面',
      },
      {
        file: 'media/sunset/01.webp',
        caption: '聚落与村民｜实机画面',
        alt: '像素风聚落广场上分布着多位村民，地面有石砖路与花丛',
        width: 1600,
        height: 900,
        nature: '实机画面',
      },
      {
        file: 'media/sunset/02.webp',
        caption: '对话气泡｜实机画面',
        alt: '河岸场景中一名角色头顶弹出对话气泡，旁边站着其他角色与工作台',
        width: 1600,
        height: 900,
        nature: '实机画面',
      },
      {
        file: 'media/sunset/03.webp',
        caption: 'Day1 开场｜实机画面',
        alt: 'Day1 开场的村庄广场，石砖路通向屋门，多位村民分散在广场上',
        width: 1600,
        height: 900,
        nature: '实机画面',
      },
    ],
    video: {
      src: 'media/video/sunset.mp4',
      poster: 'media/sunset/cover.webp',
      duration: '02:17',
      label: '演示视频',
      note: '成片原速',
      sourceRate: '1×',
      externalUrl: 'https://www.bilibili.com/video/BV16Ed1BAEun/',
      externalLabel: '在 B 站观看',
    },
    accent: '#FFC46B',
    tags: ['生活模拟', '跨场景存档', '多 Agent 协作'],
    links: [
      { kind: 'repo', label: 'GitHub 仓库', href: 'https://github.com/a7T7o/Sunset' },
      {
        kind: 'release',
        label: '下载 Windows 试玩包',
        href: 'https://github.com/a7T7o/Sunset/releases/latest',
      },
      { kind: 'video', label: '完整演示（B 站）', href: 'https://www.bilibili.com/video/BV16Ed1BAEun/' },
    ],
  },
];

export const PROJECT_BY_SLUG: Record<string, Project> = Object.fromEntries(
  PROJECTS.map((p) => [p.slug, p]),
);

export function nextProject(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length];
}