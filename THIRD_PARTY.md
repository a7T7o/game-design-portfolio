# 第三方依赖与许可

本仓库只使用下列第三方资源。版本以 `package-lock.json` 为准；除另有说明外，均为构建期或运行期开源依赖。

| 名称 | 版本 | 用途 | 许可 | 链接 |
| --- | --- | --- | --- | --- |
| Astro | 7.4.1 | 静态多页站点框架 | MIT | https://github.com/withastro/astro |
| GSAP（gsap） | 3.15.1 | 首页 Hero 入场、区块进入动效 | GSAP Standard License（**非 MIT**；允许在网站中免费使用，禁止转售与制作竞品） | https://gsap.com/standard-license |
| @fontsource-variable/space-grotesk | 5.3.1 | 自托管西文 / 数字展示字体（Space Grotesk） | 字体 SIL OFL 1.1；Fontsource 打包代码 MIT | https://fontsource.org/fonts/space-grotesk |
| lucide-static | 1.96.0 | 构建时内联 SVG 图标（开发依赖，不随运行时加载） | ISC；部分图标派生自 Feather（MIT） | https://lucide.dev/license |
| GitHub Octicons | —（内联路径） | GitHub 标志的 SVG 路径（见 `src/components/Icon.astro`） | MIT | https://github.com/primer/octicons |

构建与部署使用 GitHub Actions（`actions/checkout`、`actions/setup-node`、`actions/configure-pages`、`actions/upload-pages-artifact`、`actions/deploy-pages`），许可为 MIT，仅在 CI 中运行，不进入站点产物。

未使用：React、Vue、Svelte、Radix、shadcn、Tailwind、Motion、Lottie、Rive、React Bits、任何 CDN 运行时，以及任何第三方模板或付费素材。

站内图片全部为四个项目仓库中的真实画面或设计文档配图；PDF 为作者本人作品，均不来自第三方。