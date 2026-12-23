# Changelog

**English** | [简体中文](https://github.com/lnwu/opencode-statusline-plugins/blob/main/packages/opencode-kimi-code-statusline/CHANGELOG.zh-CN.md)

## Unreleased

_None yet._

## 1.2.0 - 2026-12-24

### Changed

- Show the rolling 5-hour and shared monthly quota in the statusline, replacing the removed weekly window.
- Update the window labels and README for the monthly quota.

## 1.1.2 - 2026-12-20

### Changed

- Relicense the package under the MIT + No Claude License (MITNC-1.0).

## 1.1.1 - 2026-10-28

### Changed

- Correct the README's plan, examples, and `Kimi —` troubleshooting to match the per-plan quota, name the config files that take the `language` option, note that `cli.json` takes precedence, and link the changelog.
- Re-record the README demo animation.

### Fixed

- Show the quota of the plan the session runs on when both the global and the China plan are connected.
- Keep showing one plan's quota when the other plan's host fails or times out.

## 1.1.0 - 2026-10-03

### Changed

- Adapt the statusline to the terminal width: full labels and reset countdowns at 120+ columns, short labels (`5H`, `W`) at 80–119, the weekly window only below 80; expanding the footer details no longer forces the countdowns.

## 1.0.1 - 2026-09-20

### Changed

- Color the ≥70% quota band with the warning token instead of info.
- Cache quota lookups briefly so several TUI clients share one upstream request.

## 1.0.0 - 2026-09-19

### Changed

- Re-record the README demo animation.

## 0.1.1 - 2026-09-19

### Added

- Add animated README demos of the footer statusline (English and Simplified Chinese).

### Fixed

- Restore the statusline colors after OpenCode 2.0.9 renamed its resolved theme tokens.

## 0.1.0 - 2026-09-19

### Added

- Show the Kimi For Coding rolling 5-hour and weekly quota as used percentages in the footer statusline (`Kimi 5h 63% · Weekly 18%`).
- Show per-window reset countdowns when the footer details are expanded (or the terminal is wide enough).
- Show `Kimi —` when the quota cannot be resolved.
- Only appear for sessions whose model provider is a Kimi For Coding plan (`kimi-code-plan-global` or `kimi-code-plan-cn`), refreshing about once per minute.
- Localize the window labels with the `language` option (`5h / Weekly` or `5h / 周`).
