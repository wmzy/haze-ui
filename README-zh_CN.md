# Haze UI

> 状态可控的 React 组件库。

[English](./README.md) | 简体中文

[![npm](https://img.shields.io/npm/v/haze-ui)](https://www.npmjs.com/package/haze-ui)
[![downloads](https://img.shields.io/npm/dm/haze-ui.svg)](https://www.npmjs.com/package/haze-ui)
[![CI](https://github.com/wmzy/haze-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/wmzy/haze-ui/actions/workflows/ci.yml)
[![Scorecard](https://api.scorecard.dev/projects/github.com/wmzy/haze-ui/badge)](https://scorecard.dev/viewer/?uri=github.com/wmzy/haze-ui)

haze-ui 是一个 React 19 组件库：Linaria（零运行时 CSS-in-JS）+ `--haze-*`
设计令牌；163 个组件、9 大分组；ESM-only、`preserveModules` 可摇树产物；
RTL 与生俱来；RSC 感知拆分（仅交互模块预注入 `'use client'`，静态子集可直接
作为 React Server Components 渲染）。每个有状态组件都讲同一套
`ControlOrValue<T>` 协议——一个 prop（如 `checked?: Control<T> | T`）同时覆盖
受控与非受控两种用法。必需 peer 只有 `react` / `react-dom`（v19.2+）；核心引擎
（react-f0rm、TanStack Table、lucide-react）是普通依赖，重型引擎
（recharts、tiptap、dnd-kit、qrcode、libphonenumber-js）是可选 peer——
import 不到达即被摇树摇掉。

## 快速开始

```sh
npm i haze-ui
# 或
pnpm add haze-ui
```

加载 CSS——两种模式任选：

```jsx
// A）一份完整样式表（最简单）
import 'haze-ui/styles.css';
```

```ts
// B）官方 Vite 插件按 import 自动注入 per-component CSS
//    vite.config.ts
import hazeCss from 'vite-plugin-haze-ui';

export default { plugins: [react(), hazeCss()] };
```

插件通过 npm 安装：`npm i -D vite-plugin-haze-ui`。

渲染第一个组件：

```jsx
import { lightTheme, spacing, typography, Button } from 'haze-ui';

export function App() {
  return (
    <main className={`${lightTheme} ${spacing} ${typography}`}>
      <Button onClick={() => console.log('haze!')}>开始</Button>
    </main>
  );
}
```

这三个类就是全部配置：`lightTheme` 携带颜色令牌，`spacing` 与 `typography`
携带间距与字号刻度——组件三者都引用，且令牌类是限定作用域的（渲染在它们之外
的组件会丢掉内边距和字号）。暗色换 `darkTheme`。想从模板起步？
[painless](https://github.com/wmzy/painless) 是基于 haze-ui 的 RealWorld SPA
模板——克隆下来删掉不需要的部分，即是成品形态的客户端应用。

重型能力以可选 peer 分发，让核心安装面保持轻量：只有 import 时才安装
`recharts`（Chart）、`@tiptap/*`（RichTextEditor）、`@dnd-kit/*`（可排序组件）、
`qrcode`（QRCode）和 `libphonenumber-js`（PhoneInput）；`react-f0rm`、
`@tanstack/react-table` 与 `lucide-react` 随核心包安装。

颜色由 OKLCH 生成、交互态在运行时以 CSS 相对色推导，因此浏览器基线为
Chrome/Edge 119+、Safari 16.4+ 或 Firefox 128+（无 HSL/hex 回退）。

### 浏览器支持语义

[package.json](./package.json) 的 `browserslist` 字段只约束 **JS API 面**：
`eslint-plugin-compat` 按 targets（`chrome >= 119`、`edge >= 119`、
`safari >= 16.4`、`firefox >= 128`）对全部 `src/**/*.{ts,tsx}` 做门禁，低于
底线的现代 JS API 会在 CI 失败而不是发布出去。**CSS 有意不转译**：OKLCH
颜色、CSS 相对色、`popover` 属性与 CSS anchor positioning 原样直出，无
polyfill/回退——同一四引擎即硬性 CSS 底线。

## 亮点

- **有意只支持 React 19.2+**——ref-as-prop、原生 `popover`/anchor 定位、RSC 感知的
  `'use client'` 拆分都基于 React 19 形态，`<Activity>` / `useEffectEvent` 把下限
  钉在 19.2；没有 React 18 兼容层（peer 依赖 `^19.2.0`）。
- **无障碍是发布门禁**——每个组件测试套件都有 axe 用例；Playwright e2e 覆盖
  Chromium/Firefox/WebKit 与手机视口工程；像素级视觉基线；macOS CI 上的真实
  VoiceOver 冒烟套件。
  → [无障碍指南](https://wmzy.github.io/haze-ui/guides/a11y) ·
  [A11y 契约表](https://wmzy.github.io/haze-ui/guides/a11y-contracts)
- **Per-component CSS**——JS 入口不 import 任何样式。整包 `haze-ui/styles.css`、
  按需 `haze-ui/css/*.css` 子路径，或让
  [vite-plugin-haze-ui](https://github.com/wmzy/vite-plugin-haze-ui) 通过
  `haze-ui/css-manifest.json` 按你的 import 自动注入。
  → [入门](https://wmzy.github.io/haze-ui/getting-started)
- **`Control<T> | T` 可控状态**——每组件一个状态 prop，由
  [react-use-control](https://github.com/wmzy/react-use-control) 驱动；
  没有 `defaultXxx` / `xxx` 双套 API 要同步。
  → [入门](https://wmzy.github.io/haze-ui/getting-started)
- **精选图标，零成本**——`haze-ui/icons` 再导出最常用的约 100 个
  [lucide-react](https://lucide.dev) 图标以搭配 `Icon` 组件，外加配套的
  `hazeIconSize` 尺寸表；`lucide-react` 是带 `sideEffects: false` 的普通依赖，
  未用到的图标——或整套——都会被摇树摇掉。
- **AI / 聊天组件族**——`ChatContainer`、`ChatMessage`、`StreamingText`、
  `ToolCallCard`、`ThinkingIndicator`、`ChatInput` 覆盖 agent 聊天界面；
  `Plan`、`Queue`、`InlineCitation` 与可折叠的 `StepTimeline` trace 行
  覆盖 agentic 交互模式。`StreamingText mode="live"` 直接消费增量 token 流而不重置，
  `ChatContainer` 提供可选动态高度 `VirtualList` 路径，`haze-ui/ai` 提供零依赖的
  message-part 契约与 AI SDK / AG-UI / CopilotKit 映射器。
  → [AI 展示](https://wmzy.github.io/haze-ui/ai-showcase) ·
  [Recipes](https://wmzy.github.io/haze-ui/recipes)
- **现代平台原语**——View Transitions（Tabs、ImagePreview、DataTable、Toast 与浮层壳
  的 `viewTransition`）、`@starting-style` + `allow-discrete` 浮层过渡、
  CSS scroll-driven `BackToTop`、容器查询布局（`Toolbar responsive`、DataTable、Tabs、
  Form、Empty、Dialog）、`subgrid` Descriptions、`color-scheme`、`@property` 类型化令牌、
  `field-sizing`、`:user-invalid` 与高对比度/降低透明度策略。React 19 `<Activity>`
  让 Dialog/Drawer/Tab 休眠内容保持挂载并暂停 effect。
- **运行时基准**——`pnpm bench`（vitest bench，jsdom）测量最重组件的纯 JS 侧
  成本：1000 行 DataTable 的渲染与排序翻转、5000 项 VirtualList 的滚动窗口、
  Select 面板的开合循环。数字仅用于观察趋势；CI 中该 job 不阻塞合并。
- **Codemod 升级工具链**——`pnpm codemod <transform> <path>` 运行
  [scripts/codemods](./scripts/codemods) 里基于 jscodeshift 的迁移脚本；
  未来的每个大版本都会为其破坏性变更附带 codemod。
- **React Compiler 已验证**——开启 babel-plugin-react-compiler 跑全量测试
  （`pnpm test:compiler`），自动记忆化是发布门禁的一部分，而非祈愿。
- **原生表单就绪**——持有值的组件（Select、Switch、Rating、Slider、
  TagInput、OTPInput、Segmented、ColorPicker、RichTextEditor）接受
  `name` 并提交进 `FormData`，`<form action={serverAction}>` 无表单库
  即可用；react-f0rm 集成依旧是一等公民。
- **多历法日期层**——公历之外内置六个适配器（Hijri Umm al-Qura、波斯历、
  希伯来历、日本年号、佛历、埃塞俄比亚历）：整数算术实现并与全量 ICU
  `Intl` oracle 交叉验证。通过 `adapter={persianAdapter}` 直接传给
  `Calendar`/`Datepicker`/`DateRangePicker`/`DateTimePicker`（也可在
  `ConfigProvider` 中设默认值）；日期值保持 ISO 公历字符串，月/季/年选择器
  按当前日历编号序列化。
  → [组件](https://wmzy.github.io/haze-ui/components)
- **OKLCH 令牌 + W3C DTF 导出**——hover/active/focus-ring 颜色在运行时由
  CSS 相对色公式再推导；整个令牌注册表可导出为 W3C Design Tokens 格式
  （Figma / Tokens Studio 可用）。
  → [令牌](https://wmzy.github.io/haze-ui/tokens) ·
  [主题编辑器](https://wmzy.github.io/haze-ui/theme-editor)

## 生态

| 资源 | 链接 |
| --- | --- |
| 文档站 | <https://wmzy.github.io/haze-ui/> |
| 入门 | <https://wmzy.github.io/haze-ui/getting-started> |
| 迁移指南（AntD / shadcn） | <https://wmzy.github.io/haze-ui/guides/migration> |
| llms.txt / AI 用完整 API | <https://wmzy.github.io/haze-ui/llms.txt> |
| MCP server（`npx haze-ui-mcp`） | 随本包 bin 一起发布——见[帮助页](https://wmzy.github.io/haze-ui/help)与 [mcp/README.md](./mcp/README.md) |
| 主题 CLI（`npx haze-ui-theme --primary <hex>`） | 随本包 bin 一起发布——由一个品牌主色生成完整令牌集（明/暗两个类） |
| 示例（Next.js App Router、AI SDK、AG-UI、CopilotKit） | [examples/README.md](./examples/README.md) |
| shadcn registry | [registry/README.md](./registry/README.md) — `pnpm dlx shadcn@latest add wmzy/haze-ui/button` |
| painless（RealWorld SPA 模板） | <https://github.com/wmzy/painless> — GitHub |
| vite-plugin-haze-ui（CSS 自动注入） | <https://www.npmjs.com/package/vite-plugin-haze-ui> — npm |

每个带样式的导出都可经 shadcn CLI 安装（对 npm 包的薄封装）——见
[registry/README.md](./registry/README.md)。

## 发布通道

| 通道 | 安装 | 版本形态 | 适用人群 |
| --- | --- | --- | --- |
| stable（`latest`） | `npm i haze-ui` | `1.34.1` | 生产环境。相关提交（feat/fix/perf…）落地 `main` 后由 semantic-release 自动发布。 |
| beta | `npm i haze-ui@beta` | `1.35.0-beta.1` | 提前试用即将到来的变更。从 `beta` 分支经 semantic-release 的预发布流程切出——同样的提交分析、changelog 与 GitHub Release，只是发布到 `beta` dist-tag，`latest` 永不移动。 |
| canary | `npm i haze-ui@canary` | `0.0.0-canary.a1b2c3d4.123` | 针对某一个确切提交验证修复。可从任意 ref 手动触发，带提交 SHA + 运行序号，完全绕过 semantic-release——不分析提交、不写 changelog、不打 git tag。 |

一句话区分 beta 与 canary：**beta** 是一条有序的预发布线（`x.y.z-beta.n`），其提交合入 `main` 后毕业为 stable；**canary** 是一次性的按提交快照（`0.0.0-canary.<sha>.<run>`），下一次触发即取而代之，且永远不会被提升。

## 社区

- 🐛 [报告 bug](https://github.com/wmzy/haze-ui/issues/new?template=bug_report.yml)
- ✨ [提功能需求](https://github.com/wmzy/haze-ui/issues/new?template=feature_request.yml)
- 📖 [参与贡献](./CONTRIBUTING.md)
- 🔒 [安全策略](./SECURITY.md)
- 🤝 [行为准则](./CODE_OF_CONDUCT.md)
- 💬 [讨论与问答](https://github.com/wmzy/haze-ui/discussions)

**正在用 haze-ui 构建产品？** 欢迎展示：开一个标题为 `used by: <项目名>` 的
issue，附项目名、链接与（可选）logo，我们会把它加入本 README。

## 许可

[MIT](https://choosealicense.com/licenses/mit/)
