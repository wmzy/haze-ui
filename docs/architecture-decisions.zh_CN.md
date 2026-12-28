# haze-ui 架构决策

记录已拍板的平台与架构选择、评估后否决的方案及理由，以及守护这些选择的不变量。改动相关领域前先读对应小节；想推翻某条决策，先看它否决了什么、由哪些测试守护。

组件级约定（Linaria、`x-class`、可控状态、目录与测试结构）在 [`AGENTS.md`](../AGENTS.md)，本文不重复。英文版：[`architecture-decisions.md`](./architecture-decisions.md)。

> 来源：整合自已移除的「面向未来的 haze-ui 优化」计划（2026-12，三个实施波次均已落地）。计划中的现状快照、基线数字和逐项进度已丢弃，以仓库当前状态为准；这里只保留仍然成立的决策。

## 定位与硬约束

目标是最先进的前沿 React UI 库：充分使用 React 19 并发模型、现代 CSS/浏览器原语与 AI 流式能力，并能在真实浏览器中证明质量。不以兼容旧生态为目标。

以下三条是约束，不是待办：

- **不做旧生态兼容**：不引入 CJS、React 18 polyfill、旧浏览器 CSS 降级、旧引擎 JS 浮层兼容层。
- **不做样式运行时**：不引入运行时 theme 对象或 CSS-in-JS 运行时；保持零运行时 CSS 与 CSS 变量主题。
- **不堆组件数量**：优先做深 React 19、现代 CSS、AI 流式与真实浏览器质量。

## 1. React 19 并发模型

**已采用**

- 重计算链路用 `useDeferredValue`，输入提交先于过滤/计算：`Combobox`、`TreeSelect`、`DataTable`（`src/lib/components/DataTable/use-data-table-engine.ts`）。
- `VirtualList` 有意保持同步，不接 deferred / transition：滚动索引正确性优先于让出主线程。
- 隐藏态用 `<Activity>` 休眠（effect 暂停、状态保留）：Tabs 面板（`src/lib/components/Tabs/TabPanel.tsx`）与 `keepMounted` 的 Dialog / Drawer。
- effect 里的回调统一经 `useEffectEvent` 读到最新的 props/state：`src/lib/hooks/useClickOutside.ts`、`src/lib/hooks/useHotkeys.ts`、`Presence` 的 `onExited`、`native-dialog` 的 `onShown`、`StreamingText`。floating 的 `setOpen` 是 `useControl` 返回的稳定 setter，无需额外同步。
- 平台下限随之钉在 React 19.2：`<Activity>` 与 `useEffectEvent` 都是 19.2 才有的稳定导出，所以 `package.json` 的 peer 是 `react` / `react-dom` `^19.2.0`。这个 peer 范围就是下限的唯一来源：llms 生成脚本与 GettingStarted 的 CDN import map 都从 `package.json` 读取，`src/lib/docs-consistency.test.ts` 保证 README 与之一致。再抬下限时要改的是 `package.json`、`README.md` / `README-zh_CN.md` 与 `examples/*`。注意 Next App Router 编译的是 next 内置的 React canary 而非 `package.json` 的 react，所以 `examples/nextjs` 的 next 主版本也要满足下限。
- `Button` 开放 `type?: 'button' | 'submit' | 'reset'`（默认仍为 `button`），原生 `<form action>` / `useActionState` 直接可用，不再需要 `requestSubmit` 绕路。

**Lint 约定**（`react-hooks` 的 React Compiler 规则）

- `pnpm exec eslint src/lib` 保持 0 error / 0 warning。Compiler 分析规则已全量设为 **error**——存量 warning 已清零。
- 命中的真实问题按 React 19 模式修：`useMemo` 派生、`useSyncExternalStore`、render-time state adjustment、`useEffectEvent`、capture cleanup observer。
- 只有纯渲染 helper 的误报才用文件级或行级 `eslint-disable` 加理由注释压掉。

**守护**

- `src/lib/components/Combobox/Combobox.test.tsx`：2000 项过滤，第一次读取结果时断言输入框已提交新 query（两阶段提交），并收敛到唯一结果。
- `src/lib/components/Button/Button.test.tsx`：原生 submit / reset。
- CI 的 `react-compiler` job 跑 `pnpm test:compiler`（`HAZE_REACT_COMPILER=1` 全量单测），作为独立发布门禁，不并入默认 `pnpm test`。

## 2. 动画与手势

**已采用**

- 顶层 overlay（floating、dialog、drawer、toast、bottom-sheet）的进出场由 `@starting-style` + `allow-discrete` 驱动；`src/lib/utils/presence.tsx` 的 `Presence` 只负责阻止卸载与中断/重入。
- View Transitions 统一经 `src/lib/utils/view-transition.ts`（`useViewTransitionUpdate` / `useViewTransitionFlip`）：内部用 `flushSync` 让快照看到已提交的新状态；reduced-motion 或引擎不支持时直接执行 update。消费者：Tabs 面板切换、DataTable 排序/过滤/展开（行级 `viewTransitionName`）、Toast 增删堆叠、BottomSheet 与 native-dialog（Dialog / Drawer）。
- Chat 消息插入不走 View Transition：列表状态归 consumer，组件不伪造触发；由 `ChatMessage` 的 `@starting-style` 插入过渡覆盖。
- 可中断运动原语在 `src/lib/utils/spring.ts`（`stepSpring` / `animateSpring`），带 velocity。BottomSheet 高速拖拽释放时携带 velocity，且可取消。
- CSS scroll-driven animation 只接了 `BackToTop`：`animation-timeline: scroll()` + `animation-range`，含 reduced-motion 关键帧，`CSS.supports` 不支持时回退 JS 监听。Carousel 保持原生 scroll-snap，不接管。

**守护**

- `src/lib/utils/spring.test.ts`（取消）、Tabs View Transition、BottomSheet 重入与 reduced-motion 用例。
- `e2e/future.spec.ts`：overlay `allow-discrete` 进出场、BackToTop scroll-driven、Tabs 面板 View Transition 标记。

**不变量**

- overlay 的常规进出场不依赖超时兜底。
- View Transitions 在 reduced-motion 下零动画（`e2e/reduced-motion.spec.ts`）。
- 手势组件共享同一套 velocity / spring / 取消模型，不各自复制动画常量。

## 3. 现代 CSS 平台能力

**已采用**

- 组件级容器查询：DataTable、Tabs、Form、Empty、Dialog（`src/lib/utils/dialog-skin.ts`）。`Toolbar` 的 `responsive` 是 opt-in：基态 `inline-flex` 会塌缩，开启后切到 `display: flex; width: 100%` + `container-type: inline-size`，溢出项在容器查询内截断。
- 主题声明输出 `color-scheme`（`src/lib/tokens/palette.ts`、`src/lib/tokens/colors.ts`），暗色下的原生滚动条、原生控件、平台 popup 跟随主题。
- `@property` 只注册非颜色 token：3 个时长 + 6 个圆角（`src/lib/tokens/properties.ts`）。
- 表单与排版原语：`field-sizing: content`（Textarea 未钉 `rows` 时）、`:user-invalid`（`src/lib/utils/field-skin.ts`）、`text-wrap: balance / pretty`。
- `Descriptions` 用 subgrid 对齐：`grid-template-columns: subgrid` + `grid-column: span N` 保留 span 语义。
- 无障碍媒体特性：`prefers-contrast: more`（field / panel skin、Button、Descriptions）、`prefers-reduced-transparency: reduce`（dialog backdrop、Upload mask）、`pointer: coarse`（Button、Tabs；grip skin 原有）。

**评估后不做**

- **`light-dark()` 替换相对色派生**：主题契约是覆写 `--haze-color-primary` 后 `*-hover` 等交互态由 CSS 相对色重派生（`e2e/oklch-derivation.spec.ts`）；替换底层 primitive 会改变这套派生与主题类覆写方式。
- **颜色 token 注册 `@property`**：注册会改变 `var()` 的解析时机，破坏按子树派生主题的计算值契约。原因写在 `src/lib/tokens/properties.ts` 头注释。
- **删除 JS tier-2 定位**：`src/lib/utils/floating.tsx` 的 `fallbackPlacements` / `placeFloatingPanel` / `fallback*` 类只在引擎缺原生 popover + anchor positioning（含 jsdom）时到达，现代 tier-1 主路径不读它们。因 jsdom 与无 anchor 引擎的测试矩阵依赖而保留，已标注为 legacy 边界；浏览器下限包含 anchor positioning 时可整块删除而不触碰 tier 1。

**守护**

- `e2e/future.spec.ts`：主题 class 的 `color-scheme`、`@property` 已进样式表、Tabs / Toolbar 容器查询、Descriptions subgrid 对齐、Textarea `field-sizing`。
- `e2e/oklch-derivation.spec.ts`：相对色派生。

**不变量**

- 布局型组件按容器自适应，而不是视口 media query。
- 新增型 CSS 能力在 jsdom 验证不了，必须配真实浏览器断言（见第 5 节）。

## 4. AI 流式运行时

**已解决的问题**

- `StreamingText` 原先 `text` 一变就清空重播，真实 LLM 增量流每追加一段都会重启；逐字符 `setTimeout` 与网络流叠加成双重动画。
- `ChatContainer` 原先用 `MutationObserver({ childList, subtree })` 并同步读 `scrollHeight`，高频流式输出时造成 layout thrash。

**已采用**

- `StreamingText` 的 `mode`：`'replay'`（默认，固定字符串从头播放，`text` 变化即重启）与 `'live'`（把 `text` 当增量流：保留已显示前缀、只消费新增后缀；非前缀替换才重启）。`streaming` 是流的生命周期标记：为 `true` 时保持光标可见并推迟 `onComplete`；`live` 模式下 `speed <= 0` 立即直出。
- `ChatContainer` 用 `ResizeObserver` + rAF 合并滚动调度，无 `ResizeObserver` 时回退 `MutationObserver`；`virtualized` 选项接入动态高度 `VirtualList` 并保持底部锚定。
- `haze-ui/ai` 子路径（`src/lib/ai/`）：纯类型 + 适配函数，无传输层依赖，标注为 RSC-safe。`HazeAiMessage` / `HazeAiPart` 是库内消息模型；`fromAiSdkMessage(s)`、`fromCopilotKitMessage(s)` 把外部消息转成它；`applyAgUiEvent` / `fromAgUiEvent` 是 AG-UI 事件 reducer，`applyCopilotKitEvent` / `fromCopilotKitEvent` 直接复用它（CopilotKit v2 事件流兼容）；`toMessageView` 转成组件可消费的视图。

**守护**

- `src/lib/components/StreamingText/StreamingText.test.tsx`：growing-text、高频 token 不饿死 timer、immediate / streaming 生命周期、无关替换重启；原有 replay 用例保留。
- `src/lib/ai/ai.test.ts`。
- 基准：`src/lib/components/StreamingText/StreamingText.bench.tsx`（400 增量 token）、`src/lib/components/ChatContainer/ChatContainer.bench.tsx`（200 条消息流式 rerender），`pnpm bench`。

**不变量**

- 真实增量 token 流直接交给 `StreamingText` / `ChatMessage`，不需要等完整文本或手动重播。
- `haze-ui/ai` 用一个适配函数完成标准 UIMessage / AG-UI 事件 → 组件 props，不引入传输层依赖。

## 5. 质量真值：真实浏览器优先

**原则**

- jsdom 只证明逻辑正确性（单测配置 `css: false`）。anchor positioning、`@starting-style`、容器查询、View Transitions、`color-scheme` 这类能力必须有真实浏览器断言。
- 每个现代 CSS 核心能力至少一个 Playwright 用例；新增能力的集中放 `e2e/future.spec.ts`（页面 `/future.html`）。

**已采用**

- `e2e/interaction-perf.spec.ts`：交互链路的长任务预算。
- `src/lib/streaming-ssr.test.tsx`：`renderToPipeableStream` + Suspense + Activity hidden/visible 的流式输出与 hydration 无 mismatch。
- 视觉基线补交互态：DataTable（sm density、排序 + 选中）、虚拟化长聊 ChatContainer + StreamingText、Descriptions subgrid。

**守护**

- `e2e/future.spec.ts`、`e2e/interaction-perf.spec.ts`、`e2e/__snapshots__`、`src/lib/streaming-ssr.test.tsx`、`src/lib/ssr-hydration.test.tsx`。

## 6. 依赖与分发边界

**背景**：tiptap（6 包）、recharts、dnd-kit（3 包）、`libphonenumber-js`、`qrcode` 这类重依赖会把核心库的 React / 编译器 / 平台升级节奏绑在第三方的发布节奏上。

**已采用**

- 重能力依赖改为 optional peer（`peerDependenciesMeta.optional`），本仓以 devDependency 安装供测试与构建：`@tiptap/*`、`recharts`、`@dnd-kit/*`、`libphonenumber-js`、`qrcode`。
- 主包 `dependencies` 只剩 `@tanstack/react-table`、`lucide-react`、`react-f0rm`、`react-use-control`。
- 不拆独立 companion npm 包。
- 第三方许可清单在 build 时由 `scripts/generate-licenses.mjs` 生成。

**不变量**

- 只用核心组件时不安装 editor / chart / DnD 依赖；Chart / RichTextEditor / DnD 的版本由消费方选择，独立于核心库的发布节奏。
- 公开导出、子路径与文档生成物保持一致：`pnpm build` 重生成 registry、design tokens、MCP docs；`src/lib/dist-esm-contract.test.ts`（含 `scripts/rsc-safe.mjs` 的 RSC-safe 闭包校验）与 `src/lib/css-manifest.test.ts` 在 build 产物上通过。
- size-limit（`pnpm size`）预算按实测值加 headroom 调整。
