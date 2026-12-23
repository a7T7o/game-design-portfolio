# 李京涛｜游戏策划作品集

个人游戏策划作品集站点，静态多页，部署在 GitHub Pages：

- 线上地址：https://a7t7o.github.io/game-design-portfolio/
- 仓库：https://github.com/a7T7o/game-design-portfolio

## 站点结构

| 路径 | 内容 |
| --- | --- |
| `/` | 首页：姓名与定位、四个项目入口、实习经历、作品档案、归档入口、核心能力、游戏经历、教育经历 |
| `/work/xunshengzhe/` | 循声者（UE5.8 第三人称战斗解谜 Demo） |
| `/work/quanyuanneigui/` | 全员内鬼（UE5 第三人称办公室潜入解谜 Demo） |
| `/work/chalu/` | 最后一帧·岔路（AIGC 互动影游 Demo） |
| `/work/sunset/` | Sunset（Unity 6 2D 像素生活模拟 RPG Demo） |
| `/archive/` | 18 份策划案与拆解案 PDF 归档（14 份策划案 + 4 篇游戏拆解） |
| `/resume/` | 简历网页版与 PDF 下载 |
| `/404.html` | 自定义 404 页 |

## 内容来源

- 简历与经历：简历 V12，公开副本位于 `public/files/resume/li-jingtao-game-design-resume-v12.pdf`。
- 四个项目：内容取自简历 V12 的项目段落；各自的设计文档、源码与版本在独立仓库中维护：
  - https://github.com/a7T7o/xunshengzhe
  - https://github.com/a7T7o/quanyuanneigui
  - https://github.com/a7T7o/chalu
  - https://github.com/a7T7o/Sunset
- 策划案与拆解案：18 份 PDF 的公开副本位于 `public/files/design/` 与 `public/files/analysis/`；公开副本已移除本机路径链接与内部措辞，源文件未改动。
- 项目图片：位于 `public/media/<slug>/`，均为项目真实画面或设计文档配图；图注标明画面性质。

## 目录结构

```
├─ astro.config.mjs
├─ package.json
├─ public/
│  ├─ favicon.svg
│  ├─ robots.txt
│  ├─ files/            # 简历与 18 份 PDF 公开副本
│  └─ media/            # 4 个项目的封面与内页图（webp）
├─ src/
│  ├─ components/       # 站点页眉、页脚、图标
│  ├─ data/             # 站点、项目、归档、简历数据
│  ├─ layouts/          # Base.astro
│  ├─ pages/            # 首页 / 作品详情 / 归档 / 简历 / 404
│  ├─ scripts/          # motion.js（GSAP Core）
│  ├─ styles/           # tokens.css / base.css / components.css
│  └─ utils/            # url.ts（base 路径工具）
└─ .github/workflows/deploy.yml
```

## 本地开发

要求 Node.js 22 及以上。

```bash
npm install
npm run dev
```

构建与本地预览：

```bash
npm run build
npm run preview
```

`astro.config.mjs` 中设置了 `site: 'https://a7t7o.github.io'` 与 `base: '/game-design-portfolio'`。站内链接统一经 `src/utils/url.ts` 的 `href()` 生成，本地开发与子路径部署使用同一套路径。

## 部署

推送到 `main` 分支后，由 `.github/workflows/deploy.yml` 执行 `npm ci`、`npm run build` 并发布 `dist/` 到 GitHub Pages。仓库 Settings → Pages → Source 需为 GitHub Actions。

## 视觉与动效

- 视觉令牌在 `src/styles/tokens.css`：纸灰底 `#F3F3EF`、墨色 `#101418`、主强调色 `#1B3BFF`、少量橙色点缀 `#FF5B24`。
- 字体：中文用系统黑体栈，西文 / 数字用自托管的 Space Grotesk（`@fontsource-variable/space-grotesk`）。
- 动效只有三条：首页 Hero 入场（700ms，一次）、作品索引预览切换（280ms）、区块进入（320ms）。
- 首屏与正文不依赖 JS：CSS 默认全部可见，只在 `html.js-motion` 存在时才设置初始隐藏态；`prefers-reduced-motion: reduce` 下跳过全部位移动画。
- 作品索引在桌面端支持 hover / focus 切换右侧预览图，触屏端在每行内常驻缩略图。

## 许可

第三方依赖与许可见 [THIRD_PARTY.md](./THIRD_PARTY.md)。