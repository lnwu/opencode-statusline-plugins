# 变更日志

[English](https://github.com/lnwu/opencode-statusline-plugins/blob/main/packages/opencode-go-statusline/CHANGELOG.md) | **简体中文**

## Unreleased

_暂无变更。_

## 1.1.2 - 2026-12-20

### 变更

- 将包许可证改为 MIT + No Claude License（MITNC-1.0）。

## 1.1.1 - 2026-10-28

### 变更

- 修正 README 中的环境要求和 `Go —` 疑难排查，写明 `language` 选项所在的配置文件，并说明 `cli.json` 中的设置优先。
- 重新录制 README 演示动画。

### 修复

- 配额百分比取整，并限制在 0–100% 之间。

## 1.1.0 - 2026-10-03

### 变更

- 按终端宽度调整状态栏：≥ 120 列显示完整标签和重置倒计时，80–119 列使用短标签（`5H`、`W`、`M`），< 80 列只显示每周窗口；展开底栏详情不再强制显示倒计时。

## 1.0.4 - 2026-09-20

### 变更

- ≥70% 的额度区间改用 warning 色，不再使用 info 色。
- 短暂缓存额度查询，多个 TUI 客户端共享同一次上游请求。

## 1.0.3 - 2026-09-19

### 变更

- 重新录制 README 演示动画。

## 1.0.2 - 2026-09-19

### 修复

- 在 OpenCode 2.0.9 重命名主题 token 后恢复状态栏的颜色显示。

## 1.0.1 - 2026-09-18

### 变更

- README 静态截图替换为动态 SVG 演示（英文与简体中文）。

## 1.0.0 - 2026-09-17

_首个稳定版本。_

## 0.3.1 - 2026-09-17

### 变更

- 更新 README：标题加 emoji，修正 `language` 取值表格，示例改用 `opencode.jsonc`，并新增演示截图。

## 0.3.0 - 2026-09-17

### 变更

- 改为发布预构建的 `dist/` 产物，共享实现迁移到 `core` workspace 包。状态栏行为无变化。

## 0.2.0 - 2026-09-17

### 新增

- 状态栏标签新增 `language` 选项：`"auto"`（默认）、`"en"`、`"zh-CN"`（或 `"zh"`）。可在 `opencode.json` 插件选项或 `cli.json` 中配置，CLI 本地值优先。
- `"auto"` 依次读取 `LC_ALL`、`LC_MESSAGES`、`LANGUAGE`、`LANG`：`zh*` 语言环境显示 `5h / 周 / 月`，其余显示 `5h / Weekly / Monthly`。

## 0.1.7 - 2026-09-17

### 变更

- **Breaking:** 插件 id 由 `lnwu.*` 改为包名：服务端插件与 RPC 现在是 `opencode-go-statusline`，TUI 入口是 `opencode-go-statusline.tui`。用过 `-lnwu.*` 之类禁用规则的需同步更新。不涉及持久化状态迁移。

## 0.1.6 - 2026-09-17

_内部重新打包并清理依赖，无行为变更。_

## 0.1.5 - 2026-09-17

_本 monorepo 的首次发布。仅打包与仓库迁移，状态栏自 0.1.4 起未变。_
