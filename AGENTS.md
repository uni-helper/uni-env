# AGENTS.md

## 项目概述

`@uni-helper/uni-env`：在 uni-app 与 uni-app x 中优雅地判断当前环境。这是构建期环境库。uni-app 在构建期通过 Vite `define` 静态替换 `process.env.*` 字面量。

pnpm 工作区有两个成员：

- 根：库本体。核心只有两个文件。`src/index.ts` 是唯一入口，包含全部环境变量与平台判断导出。`src/utils.ts` 包含 `toBoolean` 与 `parseJSON`。
- `playground/`：uni-preset-vue 演示工程，通过 `workspace:*` 引用本库。本库的对外产物是 `dist/`。调试 playground 前先 build。

`dist/` 是构建产物，已 gitignore，不入库。

## 常用命令

```bash
pnpm install            # 安装依赖
pnpm run dev            # tsdown 监听模式构建
pnpm run build          # 构建 dist/（esm + cjs + dts）
pnpm run lint           # eslint 检查
pnpm run lint:fix       # eslint 自动修复
pnpm run test           # vitest run
pnpm run typecheck      # tsc --noEmit（根 tsconfig 已排除 playground）
pnpm -C playground run dev:h5      # playground H5 开发服务器
pnpm -C playground run build:h5    # playground H5 生产构建
pnpm -C playground run type-check  # playground 的 vue-tsc --noEmit
```

本地环境：Node 26（见 `.node-version`）、pnpm 12.16.1（`packageManager` 字段固定）。

测试直接跑 `src/`，不需要先 build。CI（`.github/workflows/ci.yml`）在 Node 22、24、26 与三个系统上依次执行 build、lint、test、typecheck，再构建 playground 的 h5 与 mp-weixin 产物。提交前请在本地把这几项跑绿。

## 依赖管理

所有依赖版本集中在 `pnpm-workspace.yaml` 的 `catalog:` 里。根与 `playground/package.json` 一律写 `catalog:` 协议引用。升级或新增依赖改 catalog。直接改 `package.json` 里的版本号无效，那里没有版本信息。改完跑 `pnpm install` 重新生成 lockfile。catalog 键按 ASCII 升序排列，`yaml/sort-keys` 会拦乱序。

## 环境变量读取规则

完整规则、已注册键清单与核查方法见 [CONTRIBUTING.md](./CONTRIBUTING.md#环境变量读取规则核心约定)。改 `src/index.ts` 前必读。两条硬性规则：

- 已注册的键写 `process.env.X`。注册表是 uni-app `packages/uni-cli-shared/src/env/define.ts` 的 `initDefine()`。
- 未注册的键写 `env.X`。`env` 来自 `std-env`，运行时回退读取，不做静态替换。

键名照抄 uni-app，包括 `HX_Version`、`UNI_SUBPACKGE` 这些非常规拼写。新增导出带 JSDoc：注明来源 `process.env.X` 键与注入类型，并保留指向 uni-app 源码的 `@link`。

本库是构建期注入的环境值，不是运行时条件编译。导出的常量在代码加载时已求值，无法按平台裁掉整段代码。

## 测试

`test/index.test.ts` 有两个测试：

- 内联快照锁定全部导出清单。新增或删除导出后快照会失败。先确认失败 diff 只是预期变更，再用 `pnpm exec vitest run -u` 更新。快照内容必须与实际导出严格一致。不要手工编辑快照，注释行也参与比较。
- 环境变量读取测试。它用 `vi.stubEnv` 注入变量并重新导入模块，覆盖 `toBoolean` 与键名拼写。

## 代码风格

- ESLint 用 `@antfu/eslint-config`（`type: 'lib'`，关闭了 `pnpm/yaml-enforce-settings`，见 `eslint.config.js`）。不使用 Prettier。风格问题一律交给 `pnpm run lint:fix`。
- TypeScript strict 模式（`tsconfig.json`）。
- 注释与文档用简单短句，一句一个意思，主动语态，术语前后一致（ASD-STE100 风格）。
- 修改后运行 `pnpm run lint && pnpm run test && pnpm run typecheck`。全绿才算完成。

## 提交与发布

- 提交信息遵循 Conventional Commits（`feat`、`fix`、`docs`、`chore`、`ci`）。破坏性变更用 `feat!:`。
- 发布走 `pnpm run release`（bumpp 生成版本与 tag）。push tag 后 `release.yml` 用 changelogithub 生成 GitHub Release，再执行 `pnpm publish`。不要手动执行 `npm publish`。
