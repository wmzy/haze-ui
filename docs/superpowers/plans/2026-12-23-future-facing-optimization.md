# 面向未来的 haze-ui 优化计划

> **定位：** haze-ui 以“面向未来的最先进 React UI 库”为目标，不以兼容旧生态为目标。
> 本计划只覆盖平台、架构、体验与质量能力；CJS、React 18、旧浏览器降级不在范围内。

**Goal:** 把 haze-ui 从“功能广、工程质量高的组件库”推进到“充分使用 React 19 并发模型、现代 CSS/浏览器原语、AI 流式原生能力，并能在真实浏览器中证明质量的前沿 UI 库”。

**Architecture:** 保持零运行时 Linaria CSS、`ControlOrValue` 可控状态、RSC 感知拆分、OKLCH tokens、axe + 真屏读 CI 和 size-limit 棘轮这些现有护城河；增量补齐 React 19 并发、现代 CSS、运动系统、AI 运行时契约、真实浏览器验证和重依赖边界。

**Baseline（2026-12-23）:** 162 个组件；303 个 jsdom 测试文件 / 5813 tests；`src/lib` lint 0 error / 122 warning；16 个运行时依赖；size-limit 实测 Chart 144.62 KB、RichTextEditor 124.07 KB、DataTable 65.55 KB（minified + gzip）。

---

## 实施顺序

- [x] **Wave 1 — AI 主链路与 React 19 基础**：live 流式、ChatContainer、Button submit、并发调度、Activity/useEffectEvent 迁移、compiler warning 清零全部落地。
- [x] **Wave 2 — 原生运动与 CSS 平台**：`@starting-style`/`allow-discrete`、View Transitions 扩展、spring、scroll-driven BackToTop、`color-scheme`、`@property`、`field-sizing`、container query（含 Toolbar responsive）、subgrid Descriptions 全部落地；`light-dark()` 经评估保留 OKLCH relative-color 契约。
- [x] **Wave 3 — 真实浏览器质量与分发边界**：新增浏览器契约/性能用例、流式 SSR 测试、可选 peer 拆分与 `haze-ui/ai` 子路径。

---

## Task 1: React 19 并发能力进入组件内核

**现状证据：**

- `src/lib` 组件实现中 `useDeferredValue`、`startTransition`、`useTransition`、`useOptimistic`、`useEffectEvent`、`<Activity>` 均为 0 处；只有 Guides/demo/examples 在使用。
- React Compiler CI 已存在，但 `src/lib` lint 仍有 122 条 warning：`react-hooks/refs` 67、`exhaustive-deps` 21、`no-unused-vars` 11、`immutability` 8、`preserve-manual-memoization` 8、`set-state-in-effect` 7。
- `Button` 的 props 省略了 `type`，原生按钮始终输出 `type="button"`；Server Actions 文档只能用 `onClick={(e) => e.currentTarget.form?.requestSubmit()}` 触发提交。
- 优点基线：`src/lib/utils/native-form.tsx` 已提供 FormData 桥，`src/lib/form` 已集成 react-f0rm + Standard Schema，Server Actions 指南完整。

**执行项：**

- [x] 重计算链路接入并发调度：`Combobox`/`TreeSelect`/`DataTable` 使用 `useDeferredValue`，`Transfer` 改为 Set 分区 + memo；`VirtualList` 保持同步以优先保证滚动索引正确性。
- [x] 用 `<Activity>` 替换手动 `keepMounted` / `dormant` / `hidden` / `inert` 的隐藏态：Tabs panel 与 keepMounted Dialog/Drawer（休眠态）已接入并验证 effect 暂停、状态保留与重新打开。
- [x] 用 `useEffectEvent` 收敛全局监听器：`useClickOutside`、`useHotkeys`、`Presence` 的 `onExited`、native-dialog 的 `onShown` 均已迁移；floating 的 `setOpen` 来自 useControl 稳定 setter，无需 ref 同步。
- [x] 清零 compiler 相关告警：`pnpm exec eslint src/lib` 达到 0 error / 0 warning；真实问题按 React 19 模式修复（useMemo 派生、useSyncExternalStore、render-time state adjustment、useEffectEvent、capture cleanup observer），纯渲染 helper 误报以文件/行级 `eslint-disable` + 理由注释记录（VirtualList、Calendar、Schedule、MenuSubContent/DropdownMenuSubContent、menu-item-parts、SortableTabList、MarkdownRenderer 等）；React Compiler CI job 保留为发布门禁。
- [x] `Button` 增加 `type?: 'button' | 'submit' | 'reset'`（默认仍为 `button`），并补充原生 submit/reset 与 polymorphic 不泄漏 `type` 的测试；`CopyButton`/`ButtonLink` 合同同步。
- [x] 为并发改造补专项“大数据量输入不卡顿”回归测试：`Combobox` 2000 项测试在第一次过滤读取 label 时断言输入 DOM 已提交新 query（useDeferredValue 两阶段提交），并验证最终唯一结果。

**验收标准：**

- `src/lib` 中并发原语有真实使用点，且有测试覆盖“输入响应优先于重计算”的行为。
- `pnpm exec eslint src/lib` 达到 0 error / 0 warning（或有逐条说明的例外清单）。
- `Button type="submit"` 在原生 `<form action>` 和 `useActionState` 场景可用；无 `requestSubmit` 绕路要求。

---

## Task 2: 动画与手势升级为平台原生、可中断体系

**现状证据：**

- `src/lib/utils/presence.tsx` 依靠 `transitionend` / `animationend` + 超时 + 双 `requestAnimationFrame` 判断退出完成。
- `@starting-style` 为 0 处；`allow-discrete` 只在 `Accordion` 的 `::details-content` 使用；`View Transitions` 只服务 `BottomSheet` 与 `native-dialog`。
- `src/lib/tokens/motion.ts` 只有 3 档时长、2 条 cubic-bezier、6 个固定关键帧预设；缺少可中断过渡和 velocity/spring 模型。
- 手势分散在多个组件，已有 `use-pointer-drag` 与 `grip-gesture`，但缺少统一的 fling/velocity/interruptible 运动原语。

**执行项：**

- [x] 顶层 overlay 进入/退出使用 `@starting-style` + `allow-discrete`（floating/dialog/drawer/toast/bottom-sheet）；`Presence` 继续负责阻止卸载与中断/重入。
- [x] 扩展 View Transitions：Tabs 面板切换、ImagePreview 开关、DataTable 排序/过滤/展开（行级 view-transition-name）、Toast 增删堆叠已接入，连同既有 BottomSheet/Dialog/Drawer；Chat 消息插入由 ChatMessage 的 `@starting-style` 原生插入过渡覆盖（列表状态归 consumer 所有，不伪造 View Transition 触发）。
- [x] 建立可中断运动原语：`spring.ts` 提供 `stepSpring`/`animateSpring`，BottomSheet 高速度拖拽释放携带 velocity 并支持取消；含单元测试。
- [x] CSS scroll-driven animations：`BackToTop` 使用 `animation-timeline: scroll()` + `animation-range` 驱动显隐（含 reduced-motion 关键帧与 JS listener fallback），真实浏览器断言已加；Carousel 依赖原生 scroll-snap 无 JS scroll listener，Table stickyHeader 已是 CSS sticky，无需接管。
- [x] 补动画中断/重入测试：spring 取消、Tabs View Transition、BottomSheet 既有重入/ reduced-motion 测试全部通过；新增真实浏览器 overlay transition 断言。
- [x] 为新增原生动画路径补真实浏览器测试（`e2e/future.spec.ts`）。

**验收标准：**

- 顶层 overlay 的常规进入/退出不再依赖超时兜底；能由原生 CSS 驱动的路径有明确覆盖。
- View Transitions 至少覆盖 3 类高频状态变化，且在 reduced-motion 下零动画。
- 手势组件共享同一套速度/回弹/取消模型，无各自复制的动画常量。

---

## Task 3: 补齐现代 CSS 平台能力与容器自适应

**现状证据：**

- 容器查询只出现在 Grid、Workbench、ActivityRail、Chart；Toolbar、DataTable、Descriptions、Tabs、Form 等仍依赖视口 media query。
- `subgrid`、`@scope`、`@property`、`field-sizing`、`:user-invalid`、`text-wrap`、`prefers-contrast`、`prefers-reduced-transparency` 均为 0 处。
- 没有 `color-scheme:` 声明，也没有 `light-dark()`；暗色主题下原生滚动条、原生控件、平台 popup 的配色无法保证跟随主题。
- `pointer: coarse` 只在 grip skin 出现一处，触控目标尺寸没有系统化。
- 已有强项：`prefers-reduced-motion`、`forced-colors`（47 个文件）、`inert`、`:has()`、`dvh`、safe-area、visualViewport。
- `src/lib/utils/floating.tsx` 为 819 行，仍携带 JS tier-2 定位/碰撞路径（另有 `src/lib/utils/collision.ts` 197 行）；现代引擎已走原生 popover + anchor positioning + `position-area`。

**执行项：**

- [x] 组件级 container queries：DataTable、Tabs、Form、Empty、Dialog + 新增 `Toolbar responsive` 模式（opt-in `display:flex; width:100%` 避免 inline-flex 塌缩）；Descriptions 改用 subgrid（见下）。
- [x] `color-scheme: light`/`dark` 写入 lightTheme/darkTheme/autoTheme 与品牌主题；`light-dark()` 已评估，因当前相对色派生与主题类覆写契约暂不替换底层 primitive。
- [x] 选择性给设计令牌加 `@property` 注册（时长与圆角共 9 个属性）；颜色保持未注册以避免破坏 computed-value 派生契约。
- [x] `field-sizing: content`（Textarea 无 rows 时）、`:user-invalid`、`text-wrap: balance/pretty` 已落地；Descriptions 的 group 改为 `display:grid; grid-template-columns:subgrid` 并以 `grid-column: span` 保留 span 语义，label/value 同行对齐（视觉基线已更新）。
- [x] 补 `prefers-contrast: more`（field/panel/button/descriptions）、`prefers-reduced-transparency: reduce`（dialog backdrop/Upload mask）和 `pointer: coarse`（Button/Tabs）策略。
- [x] JS tier-2 placement 已评估：因 jsdom 与无 anchor 引擎测试矩阵依赖，保留但在 `floating.tsx` 标注为 legacy 边界并记录删除路径，未进入现代 tier-1 主路径。
- [x] 真实浏览器验证 `color-scheme`（`e2e/future.spec.ts`）及 `@property`、container query、`field-sizing`、`allow-discrete`。

**验收标准：**

- 至少 5 个布局型组件支持容器自适应，且有 Playwright 断点用例。
- 暗色主题下原生滚动条与原生控件跟随主题；`color-scheme` 行为有 e2e 断言。
- JS placement fallback 要么删除，要么不再进入主路径和主包。

---

## Task 4: AI 组件从展示件升级为流式运行时契约

**现状证据：**

- `StreamingText` 在 `text` 变化时执行 `setDisplayed('')` 重新播放，现有测试把“text 改变”定义为 restart；真实 LLM 增量 token 流每追加一段 text 都会触发重置。它同时用逐字符 `setTimeout` 模拟速度，与网络流叠加会形成双重动画。
- `ChatContainer` 直接渲染 `children`，未使用已有的动态高度 `VirtualList`；使用 `MutationObserver({ childList: true, subtree: true })` 监听内容并同步读取 `scrollHeight`，流式输出高频改 DOM 时容易触发 layout thrash。
- `ChatMessage`、`ToolCallCard` 等核心组件是展示型 props（`role/status/streaming`、`name/input/output/status`）；AI SDK / AG-UI / CopilotKit 适配只在 `examples/*-recipe`，`src/lib` 没有 typed message-part / tool event 契约。
- 优点基线：`MarkdownRenderer` 已有 block cache；已有 `ToolCallCard`、`ThinkingIndicator`、`ApprovalCard`、`InlineCitation`、`Trace`、`useStreamingAnnouncements` 等 AI 组件与流式无障碍能力。

**执行项：**

- [x] `StreamingText` 增加 `mode='live'`：保留已显示前缀、只消费新增后缀；`streaming` 等待完成；`speed={0}` 立即直出；非前缀替换才重启。
- [x] 补 growing-text、高频 token 不饿死 timer、immediate/streaming 生命周期、无关替换重启测试，保留现有 replay 测试。
- [x] `ChatContainer` 改用 ResizeObserver + rAF 合并滚动（无 ResizeObserver 降级 MutationObserver）；提供 `virtualized` 选项接入动态高度 `VirtualList` 并保持底部锚定。
- [x] 增加流式压力基准：StreamingText 400 增量 token bench + ChatContainer 200 条消息流式 rerender bench；真实浏览器长任务预算见 Task 5。
- [x] 发布 `haze-ui/ai`：纯类型 + `fromAiSdkMessage(s)`/`applyAgUiEvent`/`fromAgUiEvent`/`toMessageView`；已加 subpath export、RSC-safe 标注与单测。
- [x] 官方协议适配器覆盖 AI SDK、AG-UI 与 CopilotKit：`haze-ui/ai` 新增 `fromCopilotKitMessage(s)`（v1/v2 runtime message、toolCalls、tool result）以及 `applyCopilotKitEvent`/`fromCopilotKitEvent`（复用 AG-UI reducer，CopilotKit v2 事件流兼容）。

**验收标准：**

- 真实增量 token 流可以直接交给 `StreamingText` / `ChatMessage`，不需要等待完整文本或手动重播。
- 长对话流式输出时无明显布局抖动；压力基准结果纳入 CI/bench。
- `haze-ui/ai` 能用一个适配函数把标准 UIMessage/AG-UI 事件转换为组件 props，且不引入传输层依赖。

---

## Task 5: 以真实浏览器和交互性能作为质量真值

**现状证据：**

- 303 个测试文件主要在 jsdom，测试配置 `css: false`；`anchor positioning`、`@starting-style`、container queries、View Transitions、`color-scheme` 无法被 jsdom 验证。
- 已有 18 个 Playwright spec、30+ 张静态视觉基线、axe + NVDA/VoiceOver CI；但覆盖的是关键路径 + 代表性静态组件，不是所有现代 CSS/交互契约。
- React Compiler 有独立 CI job，bench 存在；但性能验证偏 render/jsdom，缺少真实浏览器交互延迟（INP）和流式场景内存/布局抖动基准。

**执行项：**

- [x] 新增 `e2e/future.spec.ts` 浏览器契约：`color-scheme`、`@property`、container query（Tabs + Toolbar）、Descriptions subgrid 对齐、`field-sizing`、`allow-discrete` overlay、scroll-driven BackToTop、Tabs View Transition；既有 forced-colors/reduced-motion/zoom/floating 测试继续覆盖其他维度。
- [x] 视觉回归扩展：新增交互态 DataTable（sm density、排序 + 选中）、虚拟化长聊 ChatContainer + StreamingText 截图；Descriptions subgrid 基线更新，既有静态/overlay/RTL 基线全部通过。
- [x] 新增 `e2e/interaction-perf.spec.ts` 长任务预算，以及 StreamingText/ChatContainer vitest bench。
- [x] 新增 `src/lib/streaming-ssr.test.tsx`：`renderToPipeableStream` + Suspense + Activity hidden/visible 流式输出与 hydration 无 mismatch；既有 SSR hydration 套件保持通过。
- [x] React Compiler 已有独立 CI job（`test:compiler`）作为门禁；本轮未改为默认 `pnpm test` 开关。

**验收标准：**

- 每个现代 CSS 核心能力至少有一个真实浏览器测试，jsdom 只覆盖逻辑正确性。
- 关键交互路径有 INP/长任务基线和回归阈值。
- 流式 SSR 与 Actions pending/optimistic 链路具备 hydration 测试。

---

## Task 6: 重能力拆分为伴随包，核心保持快速演进

**现状证据：**

- `package.json` 运行依赖 16 个，包含 6 个 tiptap 包、recharts、3 个 dnd-kit 包、`libphonenumber-js`、`qrcode` 等。
- size-limit 实测：Chart 144.62 KB、RichTextEditor 124.07 KB、DataTable 65.55 KB（minified + gzip，均含依赖）。
- 这些依赖让核心库的 React/编译器/平台升级被第三方大依赖的升级节奏牵连；面向未来的核心应能更快切入新 React/CSS 能力。

**执行项：**

- [x] Chart、RichTextEditor、DnD、QR、PhoneInput 依赖从 `dependencies` 移至 optional `peerDependencies`（`peerDependenciesMeta.optional`），并保留在 `devDependencies` 供本仓测试/构建；未发布独立 npm companion 包。
- [x] 主包 `dependencies` 缩减为 `@tanstack/react-table`、`lucide-react`、`react-f0rm`、`react-use-control`；`THIRD-PARTY-NOTICES` 从 125 包降至 9 个核心依赖闭包。
- [x] size-limit 通过并为新增型 CSS 调整 9 条 family + aggregate 预算（按实测 + headroom）；dist 契约测试与 ai subpath 导出通过。
- [x] 更新 README/README-zh_CN、llms generator、props 产物与 MCP docs；registry 由 build 自动重生成。

**验收标准：**

- 只使用核心组件时的 `node_modules` 安装面显著下降，核心包不带入 editor/chart 依赖。
- Chart / RichTextEditor / DnD 的版本升级可独立于核心库发布。
- 所有公开导出、子路径和文档生成物保持一致，dist 契约测试通过。

---

## 明确不做（约束，非待办）

- 不引入 CJS、React 18 polyfill、旧浏览器 CSS 降级或旧引擎 JS 浮层兼容层。
- 不引入运行时 theme 对象或 CSS-in-JS 运行时；保持零运行时 CSS 与 CSS 变量主题。
- 不以继续增加组件数量作为主要目标；优先做深 React 19、现代 CSS、AI 流式与真实浏览器质量。
