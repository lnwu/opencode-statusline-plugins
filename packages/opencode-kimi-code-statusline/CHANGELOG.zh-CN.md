# 变更日志

[English](https://github.com/lnwu/opencode-statusline-plugins/blob/main/packages/opencode-kimi-code-statusline/CHANGELOG.md) | **简体中文**

## Unreleased

_暂无变更。_

## 1.1.2 - 2026-12-20

### 变更

- 将包许可证改为 MIT + No Claude License（MITNC-1.0）。

## 1.1.1 - 2026-10-28

### 变更

- 修正 README 中的套餐说明、示例和 `Kimi —` 疑难排查，使其与按套餐显示配额一致，写明 `language` 选项所在的配置文件，说明 `cli.json` 中的设置优先，并链接到变更日志。
- 重新录制 README 演示动画。

### 修复

- 同时连接国际版和国内版套餐时，显示当前会话所用套餐的配额。
- 一个套餐的服务器出错或超时时，仍显示另一个套餐的配额。

## 1.1.0 - 2026-10-03

### 变更

- 按终端宽度调整状态栏：≥ 120 列显示完整标签和重置倒计时，80–119 列使用短标签（`5H`、`W`），< 80 列只显示每周窗口；展开底栏详情不再强制显示倒计时。

## 1.0.1 - 2026-09-20

### 变更

- ≥70% 的额度区间改用 warning 色，不再使用 info 色。
- 短暂缓存额度查询，多个 TUI 客户端共享同一次上游请求。

## 1.0.0 - 2026-09-19

### 变更

- 重新录制 README 演示动画。

## 0.1.1 - 2026-09-19

### 新增

- 添加底栏状态线的动态 README 演示（英文与简体中文）。

### 修复

- 在 OpenCode 2.0.9 重命名主题 token 后恢复状态栏的颜色显示。

## 0.1.0 - 2026-09-19

### 新增

- 在输入框底栏显示 Kimi For Coding 滚动 5 小时与每周配额的已用百分比（`Kimi 5h 63% · Weekly 18%`）。
- 展开底栏详情（或终端足够宽）时显示各窗口的重置倒计时。
- 无法解析配额时显示 `Kimi —`。
- 仅当会话模型 provider 为 Kimi For Coding 套餐（`kimi-code-plan-global` 或 `kimi-code-plan-cn`）时显示，用量约每分钟自动刷新一次。
- 通过 `language` 选项本地化窗口标签（`5h / Weekly` 或 `5h / 周`）。
