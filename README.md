# chatgpt-dsh-theme

把 ChatGPT 桌面版的 **Proof**（设置里显示名为 ChatGPT）暖纸色浅色配色移植到 **DeepSeek Harness (DSH)** 的主题插件。

配色取自本机 ChatGPT Desktop 26.x（Windows MSIX，`resources/app.asar` 内 `early-bootstrap-*.js` 的主题注册表）：`surface #f5f3ed` · `ink #2f312d` · `accent #3d755d`（灰绿，仅浅色变体）。ChatGPT 设置面板展示的 背景 `#F9F9ED` / 前景 `#2F312D` 对应本主题的主背景与正文色。

参考 [onedark-dsh-theme](https://github.com/songwenhao/onedark-dsh-theme)（同一插件方案在 One Dark Pro 深色主题上的移植）制作。DSH Desktop 的 web 界面有完整的第三方主题运行时，因此本包是**正规 DSH 插件**（非样式表覆盖）：

- 向 DSH 的 ThemeRuntime 注册一个 `chatgpt-proof` 浅色主题：覆盖内置浅色表的全部 149 个 `--dsw-alias-*` 语义 token（背景、侧栏、菜单、代码块、diff、图表、状态浮层等，已适配 DSH 0.3.0）+ 11 个 `--shiki-*` 代码高亮色（暖纸绿语法配色）；
- 设置 → 通用 里新增一行"ChatGPT 主题"选择卡片（默认 + 暖纸色），与 onedark-dsh-theme 的行并存，互不抢占；
- 选择持久化两层：localStorage（即时）+ Host 侧 `$DSH_HOME/chatgpt-state.json`（跨端口变化）；切换到内置主题时恢复用户之前的内置偏好；
- dsh-TUI 侧：激活时把 `chatgpt-proof.json` 幂等同步到 `~/.dsh-tui/themes/`（无 TUI 目录时为 no-op）。

## 配色

| 用途 | 颜色 |
| --- | --- |
| 主背景 | `#f9f9ed` |
| 侧栏 / 页签 | `#f5f3ed` |
| 卡片 / 浮层 / 菜单 / 输入框 | `#fffdf6` |
| 悬浮 | `#ece9db` |
| 正文 | `#2f312d` |
| 品牌色（灰绿） | `#3d755d` |
| 语法/状态 | red `#b3554d` · green `#3d755d` · yellow `#b8860b` · purple `#7d6a94` · cyan `#4a8a8a` · blue `#4a6fa5` |

主背景在 proof surface（`#f5f3ed`）基础上略提亮为 `#f9f9ed`，与 ChatGPT 设置面板展示值一致；侧栏页签保持 proof 原始纸色形成层次。代码块直接使用暖白纸面板，语法高亮取 proof 调色板（keyword 深绿、string 叶绿、literal 橙、function 蓝、comment 暖灰）。

## 安装

前置条件：本机已安装 DSH Desktop 或 dsh CLI。

```sh
dsh plugin --profile desktop add github:songwenhao/chatgpt-dsh-theme
```

重启 DSH Desktop，进入 **设置 → 通用 → ChatGPT 主题**，选择 **ChatGPT 暖纸色** 即可。选"默认"恢复内置外观。

## 目录结构

```
chatgpt-dsh-theme/
  scripts/gen-client.mjs     生成 lib/client.js（Proof token 表 + 设置行 + 插件体）
  scripts/gen-tui-themes.mjs 生成 themes/tui/chatgpt-proof.json（dsh-TUI 主题）
  lib/client.js              浏览器半（生成产物，勿手改）
  lib/index.js               Host 半（/chatgpt/state 持久化路由）
  lib/tui-themes.js          dsh-TUI 主题同步半
  themes/tui/                dsh-TUI 主题 JSON（生成产物，勿手改）
  cordis.patch.yml           profile 加载器补丁（两条 bundle 行）
```

改动流程：改 `scripts/gen-client.mjs`（调色板/表面规则）或 `scripts/gen-tui-themes.mjs` → 重跑两个生成器 → README 同步 → 生成器复跑应幂等。

## 更新

DSH 升级可能改变内置 token 表或组件 class 哈希。核对方法：

1. 从 `%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\app.asar` 解包 `dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/lib/client.js`，提取 `body{...}` 浅色表与 `body[data-ds-dark-theme]{...}` 对比 token 键集；
2. 需要更新的 class 哈希在 `gen-client.mjs` 的 SURFACE_RULES 里（用户气泡现在直接吃 `--dsw-specific-bubble` token，大部分规则无需哈希）；
3. 重跑生成器后 `dsh plugin update`。

## 致谢

- OpenAI ChatGPT Desktop — Proof 主题（本机程序包内提取）
- [songwenhao/onedark-dsh-theme](https://github.com/songwenhao/onedark-dsh-theme) — 同方案在 One Dark Pro 深色主题上的移植，本包所参照的插件结构与选择行实现

## License

[MIT](LICENSE)
