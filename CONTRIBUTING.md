# 参与贡献

感谢你关注 `@uni-helper/uni-env`。本文档说明仓库结构、本地开发流程，以及本库最重要的约定：环境变量的读取规则。

## 前置条件

- Node.js 26（本地开发，见 `.node-version`；CI 额外验证 22 与 24）
- pnpm 12.16.1（`packageManager` 字段已固定版本）
- Git

## 仓库结构

```
uni-env/
├── .github/
│   └── workflows/      # ci.yml（三系统 × Node 22/24/26）与 release.yml（tag 触发发布）
├── playground/         # uni-preset-vue 演示工程，通过 workspace:* 引用本库
│   └── src/            # 页面与入口（App.vue、pages.json 等）
├── src/
│   ├── index.ts        # 全部环境变量与平台判断导出
│   └── utils.ts        # toBoolean / parseJSON 工具函数
├── test/
│   └── index.test.ts   # 导出清单快照测试、环境变量读取测试
├── dist/               # 构建产物（发布到 npm 的内容，已 gitignore）
├── banner.svg          # README 头图
├── logo.svg            # README 徽标
├── eslint.config.js    # ESLint 配置（@antfu/eslint-config，无 Prettier）
├── pnpm-workspace.yaml # 工作区配置，全部依赖版本集中在 catalog 里管理
├── tsdown.config.ts    # 构建配置（esm + cjs + dts）
├── tsconfig.json       # TypeScript 配置（strict 模式，不含 playground）
├── AGENTS.md           # AI 编码代理的项目说明
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── package.json
```

## 本地开发

```bash
pnpm install
pnpm run dev     # 监听模式构建
pnpm run build   # 生成 dist/
```

playground 是 H5 演示工程。它通过 `workspace:*` 引用本库的 `dist/` 产物：

```bash
pnpm --filter uni-preset-vue run dev:h5     # 开发服务器
pnpm --filter uni-preset-vue run build:h5   # 生产构建
```

改了 `src/` 之后先运行 `pnpm run build`（或保持 `pnpm run dev` 运行），再启动 playground。否则 playground 使用旧的 `dist/` 产物。

## 测试与检查

```bash
pnpm run typecheck      # tsc --noEmit（根 tsconfig 已排除 playground）
pnpm --filter uni-preset-vue run type-check   # playground 的 vue-tsc --noEmit
pnpm run lint           # eslint
pnpm run test           # vitest run
```

新增或删除导出时，`test/index.test.ts` 的内联快照会失败。运行 `pnpm exec vitest run -u` 更新快照，并确认 diff 只包含预期变更。

## 环境变量读取规则（核心约定）

本库是构建期环境库。它依赖 uni-app 在构建期通过 Vite `define` 静态替换 `process.env.*` 字面量。读取方式必须按下面两条规则区分。写错会导致取不到值或运行时报错。

uni-app 的注册表在 `packages/uni-cli-shared/src/env/define.ts` 的 `initDefine()` 中。每次升级 uni-app 后，对照该文件重新核查本库的导出。

### 规则一：已注册的键写 `process.env.X`

构建期替换为字面量。Node、H5、小程序都取到正确值。打包器还能删除其它平台的死代码。这是本库实现「按平台 tree-shaking」的基础。

### 规则二：未注册的键写 `env.X`（来自 `std-env`）

`env` 是 `std-env` 导出的 Proxy。它运行时按顺序回退读取：`process?.env`、`import.meta.env`、`Deno`、`__env__`、`globalThis`。该键不会静态替换。这类变量通常只在 Node CLI 或 SSR 上下文有意义。

未注册的键写成 `process.env.X` 时，没有 `process` 全局的运行时（原始浏览器、部分小程序）会抛出 `process is not defined`。`env.X` 则安全回退到 `undefined`。

### 当前已注册的键

以下键来自 v3.0.0-5030420261029002 的 `initDefine()` 返回值：

`NODE_ENV`、`UNI_DEBUG`、`UNI_APP_ID`、`UNI_APP_NAME`、`UNI_APP_VERSION_NAME`、`UNI_APP_VERSION_CODE`、`UNI_PLATFORM`、`UNI_SUB_PLATFORM`、`UNI_MP_PLUGIN`、`UNI_SUBPACKAGE`、`UNI_COMPILER_VERSION`、`RUN_BY_HBUILDERX`、`UNI_AUTOMATOR_WS_ENDPOINT`、`UNI_AUTOMATOR_APP_WEBVIEW_SRC`、`UNI_CLOUD_PROVIDER`、`UNICLOUD_DEBUG`、`VUE_APP_PLATFORM`、`VUE_APP_DARK_MODE`、`UNI_APP_X_NEW_STYLE_ISOLATION`。

### 注入类型

`initDefine()` 默认不开启 `stringifyBoolean`。所以 `UNI_DEBUG`、`RUN_BY_HBUILDERX`、`UNI_APP_X_NEW_STYLE_ISOLATION` 注入为布尔字面量，类型断言写 `as unknown as boolean`。其余键注入为字符串，类型断言写 `as string`、`as OptionalString` 或对应的字面量联合类型。

### 键名照抄 uni-app

uni-app 的部分键名与常见拼写不同。本库照抄这些键名，不修正：

- `HX_Version`：大驼峰。uni-app 不读取 `HX_VERSION`。
- `UNI_SUBPACKGE`：少一个 `A`。

改成「正确」拼写后读取一定失败。

### 核查方法

1. 打开 uni-app 的 `packages/uni-cli-shared/src/env/define.ts`，列出 `initDefine()` 返回对象中以 `'process.env.'` 为前缀的键。
2. 对照 `src/index.ts` 中每个导出使用的读取方式。
3. 已注册的键必须写 `process.env.X`。未注册的键必须写 `env.X`。
4. 核对 `packages/shims-node.d.ts` 的 `ProcessEnv`，确认没有遗漏的键。

## 重要提醒

本库提供构建期注入的环境值。它**不是运行时条件编译**。`import` 的常量在代码加载时已求值，无法像官方条件编译那样按平台删除整段代码。要做条件编译，请使用官方的 [跨端兼容 - 条件编译](https://uniapp.dcloud.net.cn/tutorial/platform.html#preprocessor) 或 [unplugin-preprocessor-directives](https://github.com/KeJunMao/unplugin-preprocessor-directives)。

## 提交规范

1. Fork 本仓库并克隆到本地。
2. 基于 `main` 创建功能分支：`feat/xxx`、`fix/xxx`、`docs/xxx` 等。
3. 提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/) 格式（如 `feat: 暴露新的环境变量`）。破坏性变更使用 `feat!:`。
4. 提交前执行：
   ```bash
   pnpm run lint
   pnpm run test
   pnpm run typecheck
   ```
5. 推送到远端后发起 Pull Request。描述改动内容、测试结果与关联 Issue。

## Pull Request 指南

- 保持 PR 范围聚焦。一次只解决一个问题或新增一个特性。
- 新增或删除导出时，确认 `README.md` 的示例仍然有效，并按「测试与检查」的流程更新 `test/index.test.ts` 的内联快照。
- 确保 CI 通过。CI 在 ubuntu、macos、windows 三个系统与 Node 22、24、26 上运行 build、lint、test、typecheck，并构建 playground 的 h5 与 mp-weixin 产物。
- 如需讨论方案，可在 Issue 中先行沟通。
