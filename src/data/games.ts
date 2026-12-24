export type GameLink = { label: string; href: string };

export type GameEntry = {
  title: string;
  titleNote?: string;
  hours?: number;
  status?: string;
  desc: string;
  links?: GameLink[];
};

export type GameCoop = { title: string; status: string };

export type GameGenre = {
  id: string;
  no: string;
  name: string;
  en: string;
  hours?: number;
  games?: GameEntry[];
  coop?: GameCoop[];
};

export const GAME_READINGS = [
  {
    no: '01',
    title: '长期留在同一套系统里',
    text: '《金铲铲之战》从 S6.5 玩到 S16、约 2000 小时；《王者荣耀》《明日之后》各约 2000 小时；《原神》500 小时。几款都是从早期或多个赛季持续玩下来的游戏。',
  },
  {
    no: '02',
    title: '在多人环境里组织、指挥和管理',
    text: '《无畏契约》1100 小时，多数对局里做指挥和分析；《明日之后》独立创建过营地、多次担任核心管理；《部落冲突》管理过多个部落并做过首领。',
  },
  {
    no: '03',
    title: '对叙事分支会回头验证',
    text: '《赛博朋克 2077》读档看过大部分分支；《底特律：变人》解锁度较高；《最后生还者 1 / 2》通关 1 及附加内容，也玩过 2 的肉鸽模式。',
  },
  {
    no: '04',
    title: '在模拟经营和开放世界里看规则',
    text: '《星露谷物语》80 小时中度体验经营与 NPC 社交；《塞尔达传说》两作合计约 180 小时；《我的世界》500 小时，玩过较多 mod 和服务器。',
  },
] as const;

export const GAME_GENRES: GameGenre[] = [
  {
    id: 'open-world',
    no: '01',
    name: '开放世界',
    en: 'OPEN WORLD',
    hours: 850,
    games: [
      {
        title: '荒野大镖客：救赎 2',
        hours: 150,
        desc: '主线全程通关、大部分城镇故事与支线完成，完成神射手、骑手等相关挑战成就。',
        links: [{ label: '→ 站内拆解', href: '/archive/#archive-analysis' }],
      },
      {
        title: '塞尔达传说：旷野之息',
        hours: 100,
        desc: '主机通关，探索度较高，通关了大部分神庙，完成了大部分支线。',
      },
      {
        title: '塞尔达传说：王国之泪',
        hours: 80,
        desc: '主线深度体验、完成部分支线，完成度约 30%。',
      },
      {
        title: '赛博朋克 2077',
        titleNote: '（含《往日之影》DLC）',
        status: '主线 + DLC 全通关',
        desc: '主线与 DLC 全通关，读档游玩了大部分分支内容。',
      },
      {
        title: '原神',
        hours: 500,
        desc: '消费 200 元+，57 级，多赛季持续游玩。',
      },
      {
        title: '死亡搁浅 2',
        hours: 20,
        desc: '轻度体验，云游戏体验较多。',
      },
    ],
  },
  {
    id: 'life-sim',
    no: '02',
    name: '生活模拟',
    en: 'LIFE SIM',
    hours: 95,
    games: [
      {
        title: '星露谷物语',
        hours: 80,
        desc: '中度体验农场经营与 NPC 社交内容。',
        links: [
          { label: '→ Sunset', href: '/work/sunset/' },
          { label: '→ 站内拆解', href: '/archive/#archive-analysis' },
        ],
      },
      {
        title: '潜水员戴夫',
        hours: 15,
        desc: '轻度体验，云游戏体验较多。',
      },
    ],
  },
  {
    id: 'auto-chess',
    no: '03',
    name: '自走棋',
    en: 'AUTO BATTLE',
    hours: 2600,
    games: [
      {
        title: '金铲铲之战',
        hours: 2000,
        desc: '消费 300 元+；S6.5 开始玩，多个赛季稳定大师及宗师段位，S16 王者段位。',
        links: [{ label: '→ 云顶 × 金铲铲拆解', href: '/archive/#archive-analysis' }],
      },
      {
        title: '云顶之弈',
        hours: 500,
        desc: 'S6 开始玩，最高大师 170 分（S15）。',
        links: [{ label: '→ 云顶 × 金铲铲拆解', href: '/archive/#archive-analysis' }],
      },
      {
        title: '多多自走棋',
        hours: 100,
        desc: '体验早期赛季，自走棋品类的启蒙作品。',
      },
    ],
  },
  {
    id: 'shooter',
    no: '04',
    name: '射击类',
    en: 'SHOOTER',
    hours: 2250,
    games: [
      {
        title: '无畏契约',
        hours: 1100,
        desc: '消费 1000 元+，最高段位钻石二，擅长全类英雄，学过较多道具和游戏战术，多数在游戏对局中进行指挥和分析。',
        links: [{ label: '→ 站内拆解', href: '/archive/#archive-analysis' }],
      },
      {
        title: 'CS:GO',
        hours: 300,
        desc: '消费 300 元+；5E 平台最高 1542 分、完美平台最高 C 段。',
      },
      {
        title: 'PUBG',
        hours: 200,
        desc: '双人模式最高黄金、四人模式最高白银。',
      },
      {
        title: '战地系列（1 / 5）',
        hours: 300,
        desc: '单机模式通关，主要玩多人模式。',
      },
      {
        title: '和平精英',
        hours: 300,
        desc: '最高段位星钻。',
      },
      {
        title: '三角洲行动',
        hours: 50,
        desc: '体验搜打撤模式的进入与撤离决策。',
      },
      {
        title: '遗迹 1 / 2',
        status: '联机零散通关',
        desc: '与朋友联机、边查攻略边玩、零散通关，刷取部分武器与装备，达成部分成就。',
      },
    ],
  },
  {
    id: 'moba',
    no: '05',
    name: 'MOBA',
    en: 'MOBA',
    hours: 2600,
    games: [
      {
        title: '王者荣耀',
        hours: 2000,
        desc: '消费 500 元+，巅峰赛最高 1700 分，排位多赛季王者 20+，对抗路最高 54 段，熟练多分路。',
      },
      {
        title: '英雄联盟',
        hours: 100,
        desc: '最高段位黄金。',
      },
      {
        title: '英雄联盟手游',
        hours: 500,
        desc: '最高段位大师，早期多个国标省标英雄。',
      },
    ],
  },
  {
    id: 'arpg',
    no: '06',
    name: 'ARPG / 动作',
    en: 'ARPG / ACTION',
    hours: 310,
    games: [
      {
        title: '黑神话：悟空',
        hours: 60,
        desc: '主线通关，达成部分成就和支线，有二周目体验。',
      },
      {
        title: '只狼：影逝二度',
        hours: 40,
        desc: '中度体验部分 BOSS。',
      },
      {
        title: '永劫无间',
        hours: 150,
        desc: '单排最高铂金三，双排最高陨星四，轻度游玩其他模式。',
      },
      {
        title: '帕斯卡契约（手游）',
        hours: 60,
        desc: '全关卡通关，有二周目体验。',
      },
    ],
  },
  {
    id: 'mmo',
    no: '07',
    name: 'MMO',
    en: 'MMO',
    hours: 2050,
    games: [
      {
        title: '明日之后',
        hours: 2000,
        desc: '消费 200 元+，18~20 年高度活跃早期玩家，多个区服深度游玩，多次担任营地核心管理成员，独立创建过营地，熟悉资源交易、副本、家园建造、营地团战与南希市 PVP 玩法。',
      },
      {
        title: '洛克王国',
        hours: 50,
        desc: '速通主线剧情，中度体验第一赛季，挂机和朋友肝出部分异色，闪耀大赛最高段位高级决斗家。',
      },
    ],
  },
  {
    id: 'narrative',
    no: '08',
    name: '叙事向单机',
    en: 'NARRATIVE',
    hours: 160,
    games: [
      {
        title: '最后生还者 1 / 2',
        hours: 120,
        desc: '通关 1 及其附加内容，深度体验 2，游玩过通关后的肉鸽模式。',
        links: [{ label: '→ 循声者', href: '/work/xunshengzhe/' }],
      },
      {
        title: '底特律：变人',
        hours: 40,
        desc: '通关主线，解锁度较高，体验部分分支叙事。',
        links: [{ label: '→ 最后一帧·岔路', href: '/work/chalu/' }],
      },
    ],
  },
  {
    id: 'sandbox',
    no: '09',
    name: '沙盒',
    en: 'SANDBOX',
    hours: 700,
    games: [
      {
        title: '我的世界',
        hours: 500,
        desc: '早期深度体验多种模式，mod 与服务器体验较深。',
      },
      {
        title: '饥荒联机版',
        hours: 50,
        desc: '轻度游玩，进度较低。',
      },
      {
        title: '方舟：生存进化',
        hours: 50,
        desc: '体验生存建造与核心玩法。',
      },
      {
        title: '崩溃大陆',
        hours: 50,
        desc: '体验生存建造与剧情探索内容。',
      },
      {
        title: '幻兽帕鲁',
        hours: 50,
        desc: '体验生存建造与帕鲁收集养成核心玩法。',
      },
    ],
  },
  {
    id: 'strategy',
    no: '10',
    name: '策略',
    en: 'STRATEGY',
    hours: 450,
    games: [
      {
        title: '部落冲突',
        hours: 200,
        desc: '多账号体验早期环境，最高大本营 13 本，担任过多个部落的管理与首领。',
      },
      {
        title: '皇室战争',
        hours: 200,
        desc: '最高段位冠军联赛，体验早期赛季，了解多套打法。',
      },
      {
        title: '率土之滨',
        hours: 50,
        desc: '轻度体验早期版本。',
      },
    ],
  },
  {
    id: 'roguelike',
    no: '11',
    name: 'Roguelike / 横版',
    en: 'ROGUELIKE / SIDESCROLLER',
    hours: 210,
    games: [
      {
        title: '死亡细胞',
        hours: 60,
        desc: '通关单周目，轻度体验二周目。',
      },
      {
        title: '奥日与萤火意志',
        hours: 20,
        desc: '体验大部分关卡；系列其他版本云体验较多。',
      },
      {
        title: '元气骑士',
        hours: 100,
        desc: '跨多版本轻度游玩，屌炸天模式与多种玩法模式均有体验。',
      },
      {
        title: '失落城堡',
        hours: 30,
        desc: '轻度体验联机闯关核心玩法。',
      },
    ],
  },
  {
    id: 'casual',
    no: '12',
    name: '休闲',
    en: 'CASUAL',
    hours: 320,
    games: [
      {
        title: '球球大作战',
        hours: 300,
        desc: '早期多赛季深度体验，最高段位超神。',
      },
      {
        title: '剑与远征',
        hours: 20,
        desc: '轻度体验放置挂机与英雄养成。',
      },
    ],
  },
  {
    id: 'co-op',
    no: '13',
    name: '多人联机合作',
    en: 'CO-OP',
    coop: [
      { title: '双人成行', status: '深度游玩' },
      { title: '双影奇境', status: '深度游玩' },
      { title: '胡闹厨房', status: '深度游玩' },
      { title: 'Big Walk', status: '通关' },
      { title: 'PEAK', status: '通关' },
      { title: '渔力全开', status: '通关' },
    ],
  },
];

export const GAME_GENRE_COUNT = GAME_GENRES.length;
export const GAME_TOTAL_HOURS = GAME_GENRES.reduce((n, g) => n + (g.hours ?? 0), 0);
export const GAME_TOTAL_TITLES = GAME_GENRES.reduce(
  (n, g) => n + (g.games?.length ?? g.coop?.length ?? 0),
  0,
);
export const GAME_DEEP_GAMES = GAME_GENRES.flatMap((g) => g.games ?? []).filter(
  (g) => (g.hours ?? 0) >= 1000,
);