export const SITE = {
  name: '李京涛',
  latin: 'LI JINGTAO',
  title: '李京涛｜个人主页',
  description:
    '李京涛的个人主页：四个独立设计与开发的项目、18 份设计文档与游戏拆解、49 款游戏的游玩记录，以及关于游戏设计、交互与 AI 的实验记录。',
  role: '游戏设计 / 交互 / AI',
  positioning:
    '做游戏，也做系统、界面和工具。这里收录四个项目、18 份设计文档与游戏拆解，以及一份 49 款游戏的游玩记录。',
  email: '1710105960@qq.com',
  phone: '13762585673',
  phoneLabel: '电话 / 微信',
  github: 'https://github.com/a7T7o',
  githubLabel: 'github.com/a7T7o',
  resumePdf: 'files/resume/li-jingtao-resume.pdf',
  resumeFileName: '李京涛-个人履历.pdf',
  year: 2026,
} as const;

export const NAV = [
  { key: 'home', label: '主页', path: '/' },
  { key: 'works', label: '作品', path: '/works/' },
  { key: 'games', label: '游戏经历', path: '/games/' },
  { key: 'archive', label: '设计档案', path: '/archive/' },
  { key: 'about', label: '关于', path: '/about/' },
  { key: 'contact', label: '联系', path: '/contact/' },
] as const;

export type NavKey = (typeof NAV)[number]['key'];