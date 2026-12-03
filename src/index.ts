import { env } from 'std-env'
/* eslint-disable node/prefer-global/process */
import { parseJSON, toBoolean } from './utils'

/**
 * 环境变量读取规则
 *
 * uni-app 在构建期用 Vite `define` 替换 `process.env.*` 字面量。
 * 注册表是 uni-app `packages/uni-cli-shared/src/env/define.ts` 中的 `initDefine()`。
 *
 * 规则一：已注册的键写 `process.env.X`。
 * 构建期替换为字面量。Node、H5、小程序都取到正确值。打包器还能删除其它平台的死代码。
 *
 * 规则二：未注册的键写 `env.X`。`env` 来自 `std-env`。
 * 该键不会静态替换。`env` 运行时按顺序回退读取：`process?.env`、`import.meta.env`、
 * `Deno`、`__env__`、`globalThis`。没有 `process` 全局的运行时也不会报错。
 * 这类变量通常只在 Node CLI 或 SSR 上下文有意义。
 *
 * 已注册的键（依据 v3.0.0-5030420261029002 的 `initDefine()`）：
 * `NODE_ENV`、`UNI_DEBUG`、`UNI_APP_ID`、`UNI_APP_NAME`、`UNI_APP_VERSION_NAME`、
 * `UNI_APP_VERSION_CODE`、`UNI_PLATFORM`、`UNI_SUB_PLATFORM`、`UNI_MP_PLUGIN`、
 * `UNI_SUBPACKAGE`、`UNI_COMPILER_VERSION`、`RUN_BY_HBUILDERX`、
 * `UNI_AUTOMATOR_WS_ENDPOINT`、`UNI_AUTOMATOR_APP_WEBVIEW_SRC`、`UNI_CLOUD_PROVIDER`、
 * `UNICLOUD_DEBUG`、`VUE_APP_PLATFORM`、`VUE_APP_DARK_MODE`、
 * `UNI_APP_X_NEW_STYLE_ISOLATION`。
 *
 * `initDefine()` 默认不开启 `stringifyBoolean`。所以 `UNI_DEBUG`、`RUN_BY_HBUILDERX`、
 * `UNI_APP_X_NEW_STYLE_ISOLATION` 注入为布尔字面量，其余键注入为字符串。
 */
export type OptionalBooleanString = 'true' | 'false' | undefined
export type OptionalString = string | undefined

/**
 * `process.env.UNI_PLATFORM`
 *
 * `mp-360` 已停止发布 3.x 包。保留该值，保证已有调用不失效。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L107}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-uni-app.d.ts#L37}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-uni-app.d.ts#L213-L234}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L44}
 */
export type BuiltInPlatform = 'h5' | 'web' | 'app' | 'app-plus' | 'app-android' | 'app-ios' | 'app-harmony' | 'mp-360' | 'mp-alipay' | 'mp-baidu' | 'mp-qq' | 'mp-toutiao' | 'mp-weixin' | 'mp-kuaishou' | 'mp-lark' | 'mp-jd' | 'mp-xhs' | 'mp-harmony' | 'quickapp-webview' | 'quickapp-webview-huawei' | 'quickapp-webview-union'

export const builtInPlatforms = [
  'h5',
  'web',
  'app',
  'app-plus',
  'app-android',
  'app-ios',
  'app-harmony',
  'mp-360',
  'mp-alipay',
  'mp-baidu',
  'mp-qq',
  'mp-toutiao',
  'mp-weixin',
  'mp-kuaishou',
  'mp-lark',
  'mp-jd',
  'mp-xhs',
  'mp-harmony',
  'quickapp-webview',
  'quickapp-webview-huawei',
  'quickapp-webview-union',
] as BuiltInPlatform[]

/**
 * `process.env.UNI_PLATFORM`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L107}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-uni-app.d.ts#L37}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-uni-app.d.ts#L213-L234}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L44}
 */
export const platform = process.env.UNI_PLATFORM as BuiltInPlatform

/**
 * `process.env.VUE_APP_PLATFORM`
 *
 * uni-app 为兼容旧版本注入的 `UNI_PLATFORM` 别名。值为空字符串表示未设置。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L72-L75}
 */
export const vueAppPlatform = process.env.VUE_APP_PLATFORM as BuiltInPlatform | ''

/**
 * `process.env.UNI_APP_PLATFORM`
 *
 * 仅运行时传入。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L87}
 */
export type AppPlatform = 'android' | 'ios' | 'harmony' | undefined

/**
 * `process.env.UNI_APP_PLATFORM`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L87}
 */
export const appPlatform = env.UNI_APP_PLATFORM as AppPlatform

/**
 * `process.env.UNI_SUB_PLATFORM`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L9}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L45-L47}
 */
export type SubPlatform = 'quickapp-webview-huawei' | 'quickapp-webview-union' | undefined

/**
 * `process.env.UNI_SUB_PLATFORM`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L9}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L45-L47}
 */
export const subPlatform = process.env.UNI_SUB_PLATFORM as SubPlatform

/**
 * `process.env.UNI_UTS_PLATFORM`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L10}
 */
export type UtsPlatform = BuiltInPlatform | 'web'

/**
 * `process.env.UNI_UTS_PLATFORM`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L10}
 */
export const utsPlatform = env.UNI_UTS_PLATFORM as UtsPlatform

/** 判断 `process.env.UNI_PLATFORM` 是否为 `h5` 或 `web`。 */
export const isH5 = platform === 'h5' || platform === 'web'

/** 浏览器 user agent。无 `navigator` 时为空字符串。 */
const userAgent = typeof navigator !== 'undefined'
  ? navigator.userAgent.toLowerCase()
  : ''

/** 判断是否同时在 H5 环境与微信浏览器中运行。 */
export const isH5Weixin = isH5 && /micromessenger/i.test(userAgent)

/** 判断是否同时在 H5 环境与微博客户端中运行。 */
export const isH5Weibo = isH5 && /weibo/i.test(userAgent)

/** 判断是否同时在 H5 环境与支付宝客户端中运行。 */
export const isH5Alipay = isH5 && /alipayclient/i.test(userAgent)

/** 判断 `process.env.UNI_PLATFORM` 是否为 `web` 或 `h5`。含义与 `isH5` 相同。 */
export const isWeb = isH5

/** 判断 `process.env.UNI_PLATFORM` 是否为 `app`。 */
export const isApp = platform === 'app'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `app-plus`。 */
export const isAppPlus = platform === 'app-plus'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `app-harmony`。 */
export const isAppHarmony = platform === 'app-harmony'

/** 判断 `process.env.UNI_APP_PLATFORM` 是否为 `android`，或 `process.env.UNI_UTS_PLATFORM` 是否为 `app-android`。 */
export const isAppAndroid = appPlatform === 'android' || utsPlatform === 'app-android'

/** 判断 `process.env.UNI_APP_PLATFORM` 是否为 `ios`，或 `process.env.UNI_UTS_PLATFORM` 是否为 `app-ios`。 */
export const isAppIOS = appPlatform === 'ios' || utsPlatform === 'app-ios'

/**
 * `process.env.UNI_DEBUG`
 *
 * uni-app 注入为布尔字面量。值取自 manifest 的 `debug` 字段。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L33-L35}
 */
export const debug = process.env.UNI_DEBUG as unknown as boolean

/**
 * `process.env.UNI_APP_ID`
 *
 * 值取自 manifest 的 `appid` 字段。未配置时为空字符串。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L36}
 */
export const appId = process.env.UNI_APP_ID as string

/**
 * `process.env.UNI_APP_NAME`
 *
 * 值取自 manifest 的 `name` 字段。未配置时为空字符串。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L37}
 */
export const appName = process.env.UNI_APP_NAME as string

/**
 * `process.env.UNI_APP_VERSION_NAME`
 *
 * 值取自 manifest 的 `versionName` 字段。未配置时为空字符串。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L38-L40}
 */
export const appVersionName = process.env.UNI_APP_VERSION_NAME as string

/**
 * `process.env.UNI_APP_VERSION_CODE`
 *
 * 值取自 manifest 的 `versionCode` 字段。未配置时为空字符串。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L41-L43}
 */
export const appVersionCode = process.env.UNI_APP_VERSION_CODE as string

/** 判断 `process.env.UNI_PLATFORM` 是否以 `mp-` 开头。 */
export const isMp = /^mp-/i.test(platform)

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-weixin`。 */
export const isMpWeixin = platform === 'mp-weixin'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-alipay`。 */
export const isMpAlipay = platform === 'mp-alipay'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-baidu`。 */
export const isMpBaidu = platform === 'mp-baidu'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-kuaishou`。 */
export const isMpKuaishou = platform === 'mp-kuaishou'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-qq`。 */
export const isMpQQ = platform === 'mp-qq'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-toutiao`。 */
export const isMpToutiao = platform === 'mp-toutiao'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-jd`。 */
export const isMpJD = platform === 'mp-jd'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-xhs`。 */
export const isMpXHS = platform === 'mp-xhs'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-harmony`。 */
export const isMpHarmony = platform === 'mp-harmony'

/**
 * 判断 `process.env.UNI_PLATFORM` 是否为 `mp-360`。
 *
 * `mp-360` 已停止发布 3.x 包。保留该导出，避免破坏已有调用。
 */
export const isMp360 = platform === 'mp-360'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `mp-lark`。 */
export const isMpLark = platform === 'mp-lark'

/** 判断 `process.env.UNI_PLATFORM` 是否以 `quickapp-webview` 开头。 */
export const isQuickapp = /^quickapp-webview/i.test(platform)

/** 判断 `process.env.UNI_PLATFORM` 是否为 `quickapp-webview-union`。 */
export const isQuickappUnion = platform === 'quickapp-webview-union'

/** 判断 `process.env.UNI_PLATFORM` 是否为 `quickapp-webview-huawei`。 */
export const isQuickappHuawei = platform === 'quickapp-webview-huawei'

/**
 * `process.env.UNI_UTS_JS_CODE_FORMAT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L12}
 */
export type UtsJsCodeFormat = 'cjs' | 'es' | undefined

/**
 * `process.env.UNI_UTS_JS_CODE_FORMAT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L12}
 */
export const utsJsCodeFormat = env.UNI_UTS_JS_CODE_FORMAT as UtsJsCodeFormat

/**
 * `process.env.UNI_UTS_MODULE_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L13}
 */
export type UtsModuleType = 'built-in' | '' | undefined

/**
 * `process.env.UNI_UTS_MODULE_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L13}
 */
export const utsModuleType = env.UNI_UTS_MODULE_TYPE as UtsModuleType

/**
 * `process.env.UNI_UTS_MODULE_PREFIX`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L14}
 */
export const utsModulePrefix = env.UNI_UTS_MODULE_PREFIX as OptionalString

/**
 * `process.env.UNI_UTS_TARGET_LANGUAGE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L15}
 */
export type UtsTargetLanguage = 'javascript' | 'kotlin' | 'swift' | 'arkts' | undefined

/**
 * `process.env.UNI_UTS_TARGET_LANGUAGE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L15}
 */
export const utsTargetLanguage = env.UNI_UTS_TARGET_LANGUAGE as UtsTargetLanguage

/**
 * `process.env.UNI_UTS_D8_MIN_API`
 *
 * d8 编译支持的最低 Android API 级别。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L99}
 */
export const utsD8MinApi = env.UNI_UTS_D8_MIN_API as OptionalString

/**
 * `process.env.UNI_NODE_ENV`
 *
 * uni-app x 编译使用的 NODE_ENV。与 `process.env.NODE_ENV` 是两个键。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L8}
 */
export type UniNodeEnv = 'production' | 'development' | 'test'

/**
 * `process.env.UNI_NODE_ENV`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L8}
 */
export const uniNodeEnv = env.UNI_NODE_ENV as UniNodeEnv

/**
 * `process.env.UNI_INPUT_DIR`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L103}
 */
export const inputDir = env.UNI_INPUT_DIR as OptionalString

/**
 * `process.env.UNI_OUTPUT_DIR`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L104}
 */
export const outputDir = env.UNI_OUTPUT_DIR as OptionalString

/**
 * `process.env.UNI_CLI_CONTEXT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L17}
 */
export const cliContext = env.UNI_CLI_CONTEXT as OptionalString

/**
 * `process.env.UNI_PROJECT_TYPE`
 *
 * 工程组织方式。HBuilderX 与 HBuilderV 都设置该键。启动端在加载编译器前设置。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L19}
 */
export type ProjectType = 'cli' | 'hbuilder' | undefined

/**
 * `process.env.UNI_PROJECT_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L19}
 */
export const projectType = env.UNI_PROJECT_TYPE as ProjectType

/**
 * `process.env.UNI_SUBPACKAGE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L20}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L51-L53}
 */
export const subpackage = process.env.UNI_SUBPACKAGE as OptionalString

/**
 * `process.env.UNI_MP_PLUGIN`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L106}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L48-L50}
 */
export const mpPlugin = process.env.UNI_MP_PLUGIN as OptionalString

/** 判断 `process.env.UNI_MP_PLUGIN` 是否已设置。 */
export const isMpPlugin = toBoolean(process.env.UNI_MP_PLUGIN)

/**
 * `process.env.UNI_COMPILER_VERSION`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L21}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L54-L56}
 */
export const compilerVersion = process.env.UNI_COMPILER_VERSION as OptionalString

/**
 * `process.env.RUN_BY_HBUILDERX`
 *
 * uni-app 注入为布尔字面量。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L57-L59}
 */
export const runByHBuilderX = process.env.RUN_BY_HBUILDERX as unknown as boolean

/**
 * `process.env.UNI_COMPILER_VERSION_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L22}
 */
export type CompilerVersionType = 'a' | 'r' | undefined

/**
 * `process.env.UNI_COMPILER_VERSION_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L22}
 */
export const compilerVersionType = env.UNI_COMPILER_VERSION_TYPE as CompilerVersionType

/**
 * `process.env.HX_PLUGIN_PATHS`
 *
 * HBuilderX 插件目录列表。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L23}
 */
export const hxPluginPaths = env.HX_PLUGIN_PATHS as OptionalString

/**
 * `process.env.UNI_HBUILDERX_PLUGINS`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L24}
 */
export const hbuilderxPlugins = env.UNI_HBUILDERX_PLUGINS as OptionalString

/**
 * `process.env.UNI_RENDERER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L25}
 */
export type Renderer = 'native' | undefined

/**
 * `process.env.UNI_RENDERER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L25}
 */
export const renderer = env.UNI_RENDERER as Renderer

/**
 * `process.env.UNI_NVUE_COMPILER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L26}
 */
export type NVueCompiler = 'uni-app' | 'weex' | 'vue' | 'vite' | undefined

/**
 * `process.env.UNI_NVUE_COMPILER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L26}
 */
export const nvueCompiler = env.UNI_NVUE_COMPILER as NVueCompiler

/**
 * `process.env.UNI_NVUE_STYLE_COMPILER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L27}
 */
export type NVueStyleCompiler = 'uni-app' | 'weex' | undefined

/**
 * `process.env.UNI_NVUE_STYLE_COMPILER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L27}
 */
export const nvueStyleCompiler = env.UNI_NVUE_STYLE_COMPILER as NVueStyleCompiler

/**
 * `process.env.UNI_APP_CODE_SPLITTING`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L28}
 */
export const appCodeSplitting = env.UNI_APP_CODE_SPLITTING as OptionalBooleanString

/**
 * `process.env.UNI_AUTOMATOR_WS_ENDPOINT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L123}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L60-L62}
 */
export const automatorWsEndpoint = process.env.UNI_AUTOMATOR_WS_ENDPOINT as OptionalString

/**
 * `process.env.UNI_AUTOMATOR_APP_WEBVIEW`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L117}
 */
export const automatorAppWebview = env.UNI_AUTOMATOR_APP_WEBVIEW as OptionalString

/**
 * `process.env.UNI_AUTOMATOR_APP_WEBVIEW_SRC`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L118}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L63-L65}
 */
export const automatorAppWebviewSrc = process.env.UNI_AUTOMATOR_APP_WEBVIEW_SRC as OptionalString

/**
 * `process.env.UNI_H5_BASE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L79}
 */
export const h5Base = env.UNI_H5_BASE as OptionalString

/**
 * `process.env.UNI_H5_BROWSER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L80}
 */
export type H5Browser = 'builtin' | undefined

/**
 * `process.env.UNI_H5_BROWSER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L80}
 */
export const h5Browser = env.UNI_H5_BROWSER as H5Browser

/**
 * `process.env.UNI_CUSTOM_SCRIPT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L32}
 */
export const customScript = env.UNI_CUSTOM_SCRIPT as OptionalString

/**
 * `process.env.UNI_CUSTOM_DEFINE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L33}
 */
export const customDefine = env.UNI_CUSTOM_DEFINE as OptionalString

/**
 * `process.env.UNI_CUSTOM_CONTEXT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L34}
 */
export const customContext = env.UNI_CUSTOM_CONTEXT as OptionalString

/**
 * `process.env.UNI_MINIMIZE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L105}
 */
export const minimize = env.UNI_MINIMIZE as OptionalBooleanString

/** 判断 `process.env.UNI_MINIMIZE` 是否已设置。 */
export const isMinimize = toBoolean(env.UNI_MINIMIZE)

/**
 * `process.env.UNI_UVUE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L35}
 */
export const uvue = env.UNI_UVUE as OptionalBooleanString

/** 判断 `process.env.UNI_UVUE` 是否已设置。 */
export const isUVue = toBoolean(env.UNI_UVUE)

/**
 * `process.env.UNI_UVUE_TARGET_LANGUAGE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L36}
 */
export type UVueTargetLanguage = 'kotlin' | 'swift' | 'javascript' | undefined

/**
 * `process.env.UNI_UVUE_TARGET_LANGUAGE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L36}
 */
export const uvueTargetLanguage = env.UNI_UVUE_TARGET_LANGUAGE as UVueTargetLanguage

/**
 * `process.env.UNI_COMPILER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L37}
 */
export type Compiler = 'vue' | 'nvue' | undefined

/**
 * `process.env.UNI_COMPILER`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L37}
 */
export const compiler = env.UNI_COMPILER as Compiler

/**
 * `process.env.UNI_RENDERER_NATIVE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L38}
 */
export type RendererNative = 'appService' | 'pages' | undefined

/**
 * `process.env.UNI_RENDERER_NATIVE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L38}
 */
export const rendererNative = env.UNI_RENDERER_NATIVE as RendererNative

/**
 * `process.env.UNI_NVUE_APP_STYLES`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L39}
 */
export const nvueAppStyles = env.UNI_NVUE_APP_STYLES as OptionalString

/**
 * `process.env.UNI_APP_CHANGED_FILES`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L40}
 */
export const appChangedFiles = env.UNI_APP_CHANGED_FILES as OptionalString

/**
 * `process.env.UNI_APP_X_DOM2_BIN_CHANGED_FILES`
 *
 * uni-app x 的 DOM2 动态渲染变更文件列表。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L41}
 */
export const appXDom2BinChangedFiles = env.UNI_APP_X_DOM2_BIN_CHANGED_FILES as OptionalString

/**
 * `process.env.UNI_APP_CHANGED_PAGES`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L42}
 */
export const appChangedPages = env.UNI_APP_CHANGED_PAGES as OptionalString

/**
 * `process.env.VUE_APP_DARK_MODE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L43}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L76-L78}
 */
export const darkMode = process.env.VUE_APP_DARK_MODE as OptionalBooleanString

/** 判断 `process.env.VUE_APP_DARK_MODE` 是否已设置。 */
export const hasDarkMode = toBoolean(process.env.VUE_APP_DARK_MODE)

/**
 * `process.env.HX_USE_BASE_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L83}
 */
export type HxUseBaseType = 'standard' | 'custom' | undefined

/**
 * `process.env.HX_USE_BASE_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L83}
 */
export const hxUseBaseType = env.HX_USE_BASE_TYPE as HxUseBaseType

/**
 * `process.env.HX_DEPENDENCIES_DIR`
 *
 * 基座缓存目录。例如 `unpackage/cache/uts_standard_android`。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L82}
 */
export const hxDependenciesDir = env.HX_DEPENDENCIES_DIR as OptionalString

/**
 * `process.env.UNI_APP_X`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L49}
 */
export const appX = env.UNI_APP_X as OptionalBooleanString

/** 判断 `process.env.UNI_APP_X` 是否已设置。 */
export const isAppX = toBoolean(env.UNI_APP_X)

/**
 * `process.env.UNI_APP_X_CACHE_DIR`
 *
 * 当前运行或发行平台的缓存目录。例如 `unpackage/cache/.app-android`。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L90}
 */
export const appXCacheDir = env.UNI_APP_X_CACHE_DIR as OptionalString

/**
 * `process.env.HX_Version`
 *
 * 键名使用大驼峰 `HX_Version`。uni-app 不读取 `HX_VERSION`。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L53}
 */
export const hxVersion = env.HX_Version as OptionalString

/**
 * `process.env.UNI_APP_X_PAGE_COUNT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L55}
 */
export const appXPageCount = env.UNI_APP_X_PAGE_COUNT as OptionalString

/**
 * `process.env.UNI_APP_X_TSC`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L56}
 */
export const appXTsc = env.UNI_APP_X_TSC as OptionalString

/**
 * `process.env.UNI_APP_X_SINGLE_THREAD`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L60}
 */
export const appXSingleThread = env.UNI_APP_X_SINGLE_THREAD as OptionalString

/**
 * `process.env.UNI_APP_X_SETUP`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L61}
 */
export const appXSetup = env.UNI_APP_X_SETUP as OptionalString

/**
 * `process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L62}
 */
export type AppXUVueScriptEngine = 'native' | 'js' | undefined

/**
 * `process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L62}
 */
export const appXUVueScriptEngine = env.UNI_APP_X_UVUE_SCRIPT_ENGINE as AppXUVueScriptEngine

/**
 * `process.env.UNI_APP_X_HARMONY_SCRIPT_ENGINE`
 *
 * uni-app x 在 HarmonyOS 上使用的脚本引擎。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L63}
 */
export type AppXHarmonyScriptEngine = 'arkts' | 'jsvm' | undefined

/**
 * `process.env.UNI_APP_X_HARMONY_SCRIPT_ENGINE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L63}
 */
export const appXHarmonyScriptEngine = env.UNI_APP_X_HARMONY_SCRIPT_ENGINE as AppXHarmonyScriptEngine

/**
 * `process.env.UNI_COMPILE_TARGET`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L65}
 */
export type CompileTarget = 'uni_modules' | 'ext-api' | undefined

/**
 * `process.env.UNI_COMPILE_TARGET`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L65}
 */
export const compileTarget = env.UNI_COMPILE_TARGET as CompileTarget

/**
 * `process.env.UNI_COMPILE_CLOUD_DIR`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L66}
 */
export const compileCloudDir = env.UNI_COMPILE_CLOUD_DIR as OptionalString

/**
 * `process.env.UNI_MODULES_ENCRYPT_CACHE_DIR`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L67}
 */
export const modulesEncryptCacheDir = env.UNI_MODULES_ENCRYPT_CACHE_DIR as OptionalString

/**
 * `process.env.UNI_APP_PACK_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L86}
 */
export type AppPackType = 'release' | 'debug' | undefined

/**
 * `process.env.UNI_APP_PACK_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L86}
 */
export const appPackType = env.UNI_APP_PACK_TYPE as AppPackType

/**
 * `process.env.UNI_APP_HARMONY_PROJECT_PATH`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L69}
 */
export const appHarmonyProjectPath = env.UNI_APP_HARMONY_PROJECT_PATH as OptionalString

// Extra
/** `process.env.STAT_TITLE_JSON` */
export const statTitleJson = parseJSON<Record<string, string>>(env.STAT_TITLE_JSON)

/**
 * `process.env.SOURCEMAP`
 *
 * uni-app 已废弃该键。请改用 `UNI_APP_SOURCEMAP`。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L84}
 */
export const sourcemap = env.SOURCEMAP as OptionalBooleanString

/** 判断 `process.env.SOURCEMAP` 是否已设置。 */
export const hasSourcemap = toBoolean(env.SOURCEMAP)

/** `process.env.UNI_SSR_CLIENT` */
export const ssrClient = env.UNI_SSR_CLIENT as OptionalBooleanString

/** 判断 `process.env.UNI_SSR_CLIENT` 是否已设置。 */
export const isSSRClient = toBoolean(env.UNI_SSR_CLIENT)

/** `process.env.UNI_SSR_SERVER` */
export const ssrServer = env.UNI_SSR_SERVER as OptionalBooleanString

/** 判断 `process.env.UNI_SSR_SERVER` 是否已设置。 */
export const isSSRServer = toBoolean(env.UNI_SSR_SERVER)

// 依 v3.0.0-5030420261029002 补齐

/**
 * `process.env.UNI_APP_OUTPUT_FORMAT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L29}
 */
export type AppOutputFormat = 'esm' | undefined

/**
 * `process.env.UNI_APP_OUTPUT_FORMAT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L29}
 */
export const appOutputFormat = env.UNI_APP_OUTPUT_FORMAT as AppOutputFormat

/**
 * `process.env.UNI_APP_DYNAMIC_IMPORT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L30}
 */
export const appDynamicImport = env.UNI_APP_DYNAMIC_IMPORT as OptionalBooleanString

/** 判断 `process.env.UNI_APP_DYNAMIC_IMPORT` 是否已设置。 */
export const isAppDynamicImport = toBoolean(env.UNI_APP_DYNAMIC_IMPORT)

/**
 * `process.env.UNI_APP_X_VAPOR`
 *
 * uni-app x 的 Vapor 模式开关。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L50}
 */
export const appXVapor = env.UNI_APP_X_VAPOR as OptionalBooleanString

/** 判断 `process.env.UNI_APP_X_VAPOR` 是否已设置。 */
export const isAppXVapor = toBoolean(env.UNI_APP_X_VAPOR)

/**
 * `process.env.UNI_APP_STYLE_ISOLATION_VERSION`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L51}
 */
export const appStyleIsolationVersion = env.UNI_APP_STYLE_ISOLATION_VERSION as OptionalString

/**
 * `process.env.UNI_APP_X_NEW_STYLE_ISOLATION`
 *
 * uni-app 注入为布尔字面量。值为 `true` 表示启用新版样式隔离。
 * uni-app 主要为 web 与 SSR 注入该键，因为 SSR 只能读取 `process.env` 中的内容。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L87-L88}
 */
export const appXNewStyleIsolation = process.env.UNI_APP_X_NEW_STYLE_ISOLATION as unknown as boolean

/**
 * `process.env.UNI_APP_X_TSC_DIR`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L57}
 */
export const appXTscDir = env.UNI_APP_X_TSC_DIR as OptionalString

/**
 * `process.env.UNI_APP_X_TSC_CACHE_DIR`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L58}
 */
export const appXTscCacheDir = env.UNI_APP_X_TSC_CACHE_DIR as OptionalString

/**
 * `process.env.UNI_APP_X_UVUE_DIR`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L59}
 */
export const appXUvueDir = env.UNI_APP_X_UVUE_DIR as OptionalString

/**
 * `process.env.UNI_APP_X_TARGET_ARCHS`
 *
 * 当前设备支持的 ABI 列表。值是 JSON 数组字符串，按优先级排序。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L89}
 */
export const appXTargetArchs = env.UNI_APP_X_TARGET_ARCHS as OptionalString

/**
 * `process.env.UNI_APP_HARMONY_RUN_MODE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L70}
 */
export const appHarmonyRunMode = env.UNI_APP_HARMONY_RUN_MODE as OptionalString

/**
 * `process.env.UNI_COMPILE_EXT_API_INPUT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L72}
 */
export const compileExtApiInput = env.UNI_COMPILE_EXT_API_INPUT as OptionalString

/**
 * `process.env.UNI_APP_NEXT_WORKSPACE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L73}
 */
export const appNextWorkspace = env.UNI_APP_NEXT_WORKSPACE as OptionalString

/**
 * `process.env.UNI_CONSOLE_KEEP_ORIGINAL`
 *
 * 内部使用的开关。值为 `true` 表示运行时日志通道保留原始日志。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L76}
 */
export const consoleKeepOriginal = env.UNI_CONSOLE_KEEP_ORIGINAL as OptionalString

/**
 * `process.env.UNI_APP_SOURCEMAP`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L85}
 */
export const appSourcemap = env.UNI_APP_SOURCEMAP as OptionalBooleanString

/** 判断 `process.env.UNI_APP_SOURCEMAP` 是否已设置。 */
export const hasAppSourcemap = toBoolean(env.UNI_APP_SOURCEMAP)

/**
 * `process.env.UNI_APP_PRODUCTION_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L88}
 */
export const appProductionType = env.UNI_APP_PRODUCTION_TYPE as OptionalString

/**
 * `process.env.UNI_APP_X_DOM2`
 *
 * uni-app x 的 DOM2 模式状态。注定为 `'true'`。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L91}
 */
export const appXDom2 = env.UNI_APP_X_DOM2 as OptionalBooleanString

/** 判断 `process.env.UNI_APP_X_DOM2` 是否已设置。 */
export const isAppXDom2 = toBoolean(env.UNI_APP_X_DOM2)

/**
 * `process.env.UNI_APP_X_DOM2_DYNAMIC`
 *
 * 值为 `'true'` 表示开启 DOM2 模式下的动态渲染。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L92}
 */
export const appXDom2Dynamic = env.UNI_APP_X_DOM2_DYNAMIC as OptionalBooleanString

/** 判断 `process.env.UNI_APP_X_DOM2_DYNAMIC` 是否已设置。 */
export const isAppXDom2Dynamic = toBoolean(env.UNI_APP_X_DOM2_DYNAMIC)

/**
 * `process.env.UNI_APP_X_VAPOR_RENDER_TARGET`
 *
 * DOM2 模式下模板与样式的编译目标。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L93}
 */
export type AppXVaporRenderTarget = 'nativecode' | 'bytecode' | undefined

/**
 * `process.env.UNI_APP_X_VAPOR_RENDER_TARGET`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L93}
 */
export const appXVaporRenderTarget = env.UNI_APP_X_VAPOR_RENDER_TARGET as AppXVaporRenderTarget

/**
 * `process.env.UNI_CLI_LAUNCH_PAGE_PATH`
 *
 * 开发阶段指定的入口页面。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L94}
 */
export const cliLaunchPagePath = env.UNI_CLI_LAUNCH_PAGE_PATH as OptionalString

/**
 * `process.env.UNI_CLI_LAUNCH_PAGE_QUERY`
 *
 * 开发阶段指定的入口页面参数。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L95}
 */
export const cliLaunchPageQuery = env.UNI_CLI_LAUNCH_PAGE_QUERY as OptionalString

/**
 * `process.env.UNI_SCRIPT`
 *
 * 自定义平台名。值来自 `package.json` 的 `uni-app.scripts` 字段。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L96}
 */
export const script = env.UNI_SCRIPT as OptionalString

/**
 * `process.env.UNI_HBUILDERX_LANGID`
 *
 * HBuilderX 当前界面语言。例如 `zh_CN`。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L97}
 */
export const hbuilderxLangId = env.UNI_HBUILDERX_LANGID as OptionalString

/**
 * `process.env.UNI_SUBPACKGE`
 *
 * 键名中的 `SUBPACKGE` 是 uni-app 的拼写。本库照抄，保证读取成功。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L108}
 */
export const subpackge = env.UNI_SUBPACKGE as OptionalString

/**
 * `process.env.UNI_CLOUD_SPACES`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L110}
 */
export const cloudSpaces = env.UNI_CLOUD_SPACES as OptionalString

/**
 * `process.env.UNI_CLOUD_PROVIDER`
 *
 * 未配置时为空字符串。
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L66-L68}
 */
export const cloudProvider = process.env.UNI_CLOUD_PROVIDER as string

/**
 * `process.env.UNICLOUD_DEBUG`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L111}
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/uni-cli-shared/src/env/define.ts#L69-L71}
 */
export const unicloudDebug = process.env.UNICLOUD_DEBUG as OptionalString

/** 判断 `process.env.UNICLOUD_DEBUG` 是否已设置。 */
export const isUnicloudDebug = toBoolean(process.env.UNICLOUD_DEBUG)

/**
 * `process.env.UNI_SECURE_NETWORK_CONFIG`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L113}
 */
export const secureNetworkConfig = env.UNI_SECURE_NETWORK_CONFIG as OptionalString

/**
 * `process.env.UNI_SECURE_NETWORK_ENABLE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L114}
 */
export const secureNetworkEnable = env.UNI_SECURE_NETWORK_ENABLE as OptionalString

/**
 * `process.env.HX_RUN_DEVICE_TYPE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L116}
 */
export const hxRunDeviceType = env.HX_RUN_DEVICE_TYPE as OptionalString

/**
 * `process.env.UNI_AUTOMATOR_COMPILE`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L119}
 */
export const automatorCompile = env.UNI_AUTOMATOR_COMPILE as OptionalString

/**
 * `process.env.UNI_AUTOMATOR_CONFIG`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L120}
 */
export const automatorConfig = env.UNI_AUTOMATOR_CONFIG as OptionalString

/**
 * `process.env.UNI_AUTOMATOR_HOST`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L121}
 */
export const automatorHost = env.UNI_AUTOMATOR_HOST as OptionalString

/**
 * `process.env.UNI_AUTOMATOR_PORT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L122}
 */
export const automatorPort = env.UNI_AUTOMATOR_PORT as OptionalString

/**
 * `process.env.UNI_OS_NAME`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L124}
 */
export const osName = env.UNI_OS_NAME as OptionalString

/**
 * `process.env.UNI_SOCKET_ID`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L126}
 */
export const socketId = env.UNI_SOCKET_ID as OptionalString

/**
 * `process.env.UNI_SOCKET_PORT`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L127}
 */
export const socketPort = env.UNI_SOCKET_PORT as OptionalString

/**
 * `process.env.UNI_SOCKET_HOSTS`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L128}
 */
export const socketHosts = env.UNI_SOCKET_HOSTS as OptionalString

/**
 * `process.env.UNI_CONSOLE_WEBVIEW`
 *
 * @link {https://github.com/dcloudio/uni-app/blob/v3.0.0-5030420261029002/packages/shims-node.d.ts#L131}
 */
export const consoleWebview = env.UNI_CONSOLE_WEBVIEW as OptionalString
