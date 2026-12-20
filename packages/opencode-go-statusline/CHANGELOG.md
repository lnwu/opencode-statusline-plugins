# Changelog

**English** | [简体中文](https://github.com/lnwu/opencode-statusline-plugins/blob/main/packages/opencode-go-statusline/CHANGELOG.zh-CN.md)

## Unreleased

_None yet._

## 1.1.2 - 2026-12-20

### Changed

- Relicense the package under the MIT + No Claude License (MITNC-1.0).

## 1.1.1 - 2026-10-28

### Changed

- Correct the README's requirements and `Go —` troubleshooting, name the config files that take the `language` option, and note that `cli.json` takes precedence.
- Re-record the README demo animation.

### Fixed

- Round quota percentages to whole numbers and clamp them to 0–100%.

## 1.1.0 - 2026-10-03

### Changed

- Adapt the statusline to the terminal width: full labels and reset countdowns at 120+ columns, short labels (`5H`, `W`, `M`) at 80–119, the weekly window only below 80; expanding the footer details no longer forces the countdowns.

## 1.0.4 - 2026-09-20

### Changed

- Color the ≥70% quota band with the warning token instead of info.
- Cache quota lookups briefly so several TUI clients share one upstream request.

## 1.0.3 - 2026-09-19

### Changed

- Re-record the README demo animation.

## 1.0.2 - 2026-09-19

### Fixed

- Restore the statusline colors after OpenCode 2.0.9 renamed its resolved theme tokens.

## 1.0.1 - 2026-09-18

### Changed

- Replace the static README screenshots with animated SVG demos (English and Simplified Chinese).

## 1.0.0 - 2026-09-17

_First stable release._

## 0.3.1 - 2026-09-17

### Changed

- Refresh the README with emoji headings, a corrected `language` value table, an `opencode.jsonc` example, and demo screenshots.

## 0.3.0 - 2026-09-17

### Changed

- Publish pre-built `dist/` bundles and move shared internals into a `core` workspace package. Statusline behavior is unchanged.

## 0.2.0 - 2026-09-17

### Added

- Add a `language` option for the statusline labels: `"auto"` (default), `"en"`, `"zh-CN"` (or `"zh"`). Configure it in `opencode.json` plugin options or `cli.json`; the CLI-local value wins.
- `"auto"` reads `LC_ALL`, `LC_MESSAGES`, `LANGUAGE`, `LANG` in order: `zh*` locales show `5h / 周 / 月`, everything else shows `5h / Weekly / Monthly`.

## 0.1.7 - 2026-09-17

### Changed

- **Breaking:** Rename the plugin ids from `lnwu.*` to the package name: the server plugin and RPC are now `opencode-go-statusline`, the TUI entry is `opencode-go-statusline.tui`. Update disable patterns such as `-lnwu.*`. No persisted state to migrate.

## 0.1.6 - 2026-09-17

_Internal repackaging and dependency cleanup; no behavior changes._

## 0.1.5 - 2026-09-17

_First release from this monorepo. Packaging and repository move only; the statusline is unchanged since 0.1.4._
