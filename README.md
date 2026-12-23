# 李京涛｜个人作品集

个人作品集站点，静态多页，部署在 GitHub Pages：

- 线上地址：https://a7t7o.github.io/game-design-portfolio/
- 仓库：https://github.com/a7T7o/game-design-portfolio

## 站点结构

| 路径 | 内容 |
| --- | --- |
| `/` | 首页：姓名与方向、四个项目入口、精选作品、设计档案专题、关于、联系 |
| `/work/xunshengzhe/` | 循声者（UE5.8 第三人称战斗解谜 Demo） |
| `/work/quanyuanneigui/` | 全员内鬼（UE5 第三人称办公室潜入解谜 Demo） |
| `/work/chalu/` | 最后一帧·岔路（AIGC 互动影游 Demo） |
| `/work/sunset/` | Sunset（Unity 6 2D 像素生活模拟 RPG Demo） |
| `/archive/` | 18 份设计文档与游戏拆解 PDF 归档（可筛选、可打开、可下载） |
| `/about/` | 关于：经历、能力与工具、游戏经验、教育、联系，附履历 PDF 下载 |
| `/resume/` | 跳转到 `/about/` 的兼容页 |
| `/404.html` | 自定义 404 页 |

## 内容来源

- 经历与教育：个人履历 V12，公开副本位于 `public/files/resume/li-jingtao-game-design-resume-v12.pdf`。
- 四个项目：内容取自履历 V12 的项目段落；各自的设计文档、源码与版本在独立仓库中维护：
  - https://github.com/a7T7o/xunshengzhe
  - https://github.com/a7T7o/quanyuanneigui
  - https://github.com/a7T7o/chalu
  - https://github.com/a7T7o/Sunset
- 设计文档与拆解案：18 份 PDF 的公开副本位于 `public/files/design/` 与 `public/files/analysis/`；公开副本已移除本机路径链接与内部措辞，源文件未改动。
- 项目图片：位于 `public/media/<slug>/`，均为项目真实画面或设计文档配图；图注标明画面性质。

## 目录结构

```
├─ astro.config.mjs
├─ package.json
├─ public/
│  ├─ favicon.svg
│  ├─ robots.txt
│  ├─ files/            # 履历与 18 份 PDF 公开副本
│  └─ media/            # 4 个项目的封面与内页图（webp）
├─ src/
│  ├─ components/       # 页眉、页脚、图标
│  ├─ data/             # 站点、项目、归档、经历数据
│  ├─ layouts/          # Base.astro
│  ├─ pages/            # 首页 / 作品详情 / 设计档案 / 关于 / 404
│  ├─ scripts/          # motion.js（GSAP + ScrollTrigger）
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

- 深色展厅式视觉：底色 `#0b0c0e`、正文暖白 `#f4f0e6`、强调色青柠 `#d7f25b`，令牌集中在 `src/styles/tokens.css`。
- 字体：中文标题用自托管的 Noto Serif SC 变量字体，正文与西文用 Space Grotesk（均为 `@fontsource-variable`）。
- 动效（`src/scripts/motion.js`）：首页标题逐字入场、项目卡片与区块滚动渐入、作品封面视差与鼠标倾斜、桌面自定义光标、顶部滚动进度条；均可被 `prefers-reduced-motion: reduce` 关闭。
- 渐进增强：`html.js-motion` 在 `<head>` 内同步设置并带 3 秒 watchdog；JS 未执行或出错时自动回退为全静态可见。开启减少动效或无 JS 时正文与全部内容完整可见。
- 项目索引与卡片全部使用真实截图，图片为 `loading="lazy"` + 固定宽高，避免布局抖动。

## 许可

第三方依赖与许可见 [THIRD_PARTY.md](./THIRD_PARTY.md)。