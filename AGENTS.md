# AGENTS.md

Bun-workspace monorepo of OpenCode V2 TUI plugins (footer statusline quota),
plus an internal shared `core` package (never published). User-facing docs:
[README.md](README.md).

## Packages

- `opencode-go-statusline` — OpenCode Go quota (rolling 5h / weekly / monthly).
  Implemented; published.
- `opencode-copilot-statusline` — GitHub Copilot quota (premium requests, with
  a chat fallback for plans without a premium-request quota, e.g. Copilot Free).
  Implemented; published.
- `opencode-kimi-code-statusline` — Kimi For Coding (Kimi Code) quota (rolling
  5h / monthly). Implemented; published.
- `core` — internal shared package (not a plugin, never published): language
  and theme-token resolution, the e2e harness and footer test helper, the
  README demo recorder, and the build helper. Plugin sources, build scripts,
  and tests may import it; it is inlined into the published `dist/` entries at
  build time.

### Package layout (`core`)

| Path                                                                      | Role                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/language.ts`                                                         | Terminal language detection and `language` option resolution for statusline labels.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `src/theme.ts`                                                            | Theme token compatibility: reads the pre- and post-2.0.9 text token names so statusline colors survive the rename; removal condition in #63.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `src/statusline.tsx`                                                      | Shared TUI pieces for the statusline plugins: the statusline frame (`QuotaStatusline`) and its quota segments (`QuotaSegment`), usage polling (`startPolling`), quota colors (`quotaColor`), the reset `countdown`, `Separator`, `useDensity` (full ≥ 120 columns, compact 80–119, minimal below 80), `createSessionProvider` (the session's model provider), and `createProviderGate` (hides the statusline for sessions on another provider). Inlined into each package's `dist/tui.js`.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `src/harness.ts`                                                          | `createHarness`: isolated OpenCode env, real TUI in tmux, frame capture; parameterized per package.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `src/e2e.ts`                                                              | `runE2eCases`: registers a package's `CaseSpec[]` as `bun test` cases (credential/tool checks, cleanup, artifact writing, failure output); per-package `test/e2e/tui.test.ts` files carry only their harness config and cases.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/test-footer.ts`                                                      | `setupFooterTest`: renders a package's built `dist/tui.js` in the OpenTUI test renderer with a mocked plugin context (usage RPC, session provider, options, theme) and captures the footer frame. Requires `--conditions=browser` (see `packages/core/AGENTS.md`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `src/run.ts`                                                              | `run`/`mustRun` subprocess helper shared by the harness, packaging smoke test, and demo recorder.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `src/usage-cache.ts`                                                      | `createUsageCache`: server-side TTL + single-flight wrapper for a plugin's quota fetch, so several TUI clients share one upstream request; inlined into each package's `dist/index.js`. Entries are kept per optional key (the copilot plugin keys by active credential, so switching accounts never serves or falls back to another account's quota).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `src/record-demo.ts`                                                      | `recordDemo`: local-mode README demo recorder (real TUI in tmux, wrapped in `asciinema rec`, trimmed and rendered to an animated SVG with `terminal-record`); takes a list of takes (prompt, model, env, output name) so it carries no locale/label knowledge, plus a gitignored per-package `record-demo.config.json` for per-developer defaults. Runs `opencode --standalone` against a throw-away config home that copies the developer's `opencode.json`/`cli.json` (minus the `cli.json` `plugins` list) and loads the package's built `dist/`, so the demo shows the working tree's statusline whatever the developer's plugins; pins each take's model in opencode's `model.json` while recording and verifies it against the local `/api/model` catalog; folds the pre-paint head of the cast into one event, drops the exit tail, and strips the cursor, since `terminal-record` only renders. Runbook: the `record-demo` skill. |
| `src/build.ts`                                                            | `buildPlugin`: compiles a package's `src/{index,rpc,tui}` entries with the Solid universal transform.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `src/record-demo-cli.ts`                                                  | Shared CLI front end for the per-package `scripts/record-demo.ts` wrappers: flag parsing, `--help`, and config-file merging; each wrapper declares only its default model and takes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `src/pack.ts`                                                             | `checkPackedPackage`: packaging smoke test (tarball contents, declared imports, install, entry imports).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `test/language.test.ts`, `test/theme.test.ts`, `test/usage-cache.test.ts` | Unit tests; run in the `checks` CI job.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `AGENTS.md`                                                               | Harness recipe and integration-test notes; loaded automatically when working in `core`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

### Package layout (`opencode-go-statusline`)

| Path                     | Role                                                                                                                                                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/index.ts`           | Server plugin: resolves the `opencode-go` credential via the integration API, fetches usage, registers the RPC. Built to `dist/index.js`.                                                                                    |
| `src/usage.ts`           | Pure mapping from the `zen/go/v1/usage` response to the displayed usage (rolling 5h, weekly, and monthly windows; rounds and clamps percentages; rejects windows with malformed fields).                                     |
| `src/rpc.ts`             | Shared RPC definition (`Rpc.define`). Built to `dist/rpc.js`.                                                                                                                                                                |
| `src/tui.tsx`            | TUI plugin: polls the RPC and renders `prompt.footer.status`. Built to `dist/tui.js`.                                                                                                                                        |
| `scripts/build.ts`       | Dev-only wrapper around `core/build`.                                                                                                                                                                                        |
| `scripts/record-demo.ts` | Dev-only thin wrapper around `core/record-demo`: builds two takes (en, zh-CN) with the `LANG` override each locale needs, rendered to `assets/demo.{en,zh-CN}.svg` (plus `.cast` masters). Runbook: the `record-demo` skill. |
| `dist/`                  | Built `index`, `rpc`, and `tui` entries referenced by the package `exports`. Gitignored; regenerated by `prepack`.                                                                                                           |
| `assets/`                | README media: animated demo SVGs and their `.cast` masters. Repo-only (kept out of the tarball by `files: ["dist"]`); referenced by relative paths from the README.                                                          |
| `test/footer.test.ts`    | Footer unit tests via `core/test-footer`: the built TUI entry with a mocked usage RPC and session provider; asserts the rendered statusline text. No credential needed; the gate.                                            |
| `test/usage.test.ts`     | Unit tests for the `src/usage.ts` mapping; no credential needed.                                                                                                                                                             |
| `test/e2e/tui.test.ts`   | `bun test` cases: live usage, locale labels, non-Go session hidden, `Go —` fallback; configures the `core` harness. Frames land in `test/e2e/.artifacts/` (gitignored; uploaded by CI).                                      |
| `test/pack.test.ts`      | Packaging smoke test via `core/pack`: tarball contents, declared-import scan, install, entry imports.                                                                                                                        |
| `CHANGELOG.md`           | Release history (English). Source of truth for the GitHub release body.                                                                                                                                                      |
| `CHANGELOG.zh-CN.md`     | Release history (Simplified Chinese); `bun run changelog:check` keeps the pair in sync.                                                                                                                                      |

### Package layout (`opencode-copilot-statusline`)

| Path                     | Role                                                                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/index.ts`           | Server plugin: resolves the `github-copilot` credential (OAuth or env `key`) via the integration API, fetches the quota, adds the credential label only when several accounts are connected, registers the RPC. Built to `dist/index.js`.                            |
| `src/usage.ts`           | Pure mapping from the `copilot_internal/user` response to the displayed usage (premium requests, `chat` fallback, unlimited, `has_quota: false`).                                                                                                                    |
| `src/account.ts`         | Pure account-label decision: whether the active credential's label is needed to tell several Copilot accounts apart.                                                                                                                                                 |
| `src/rpc.ts`             | Shared RPC definition (`Rpc.define`). Built to `dist/rpc.js`.                                                                                                                                                                                                        |
| `src/tui.tsx`            | TUI plugin: polls the RPC and renders `prompt.footer.status`. Built to `dist/tui.js`.                                                                                                                                                                                |
| `scripts/build.ts`       | Dev-only wrapper around `core/build`.                                                                                                                                                                                                                                |
| `scripts/record-demo.ts` | Dev-only thin wrapper around `core/record-demo`: a single take (no locale split — the statusline has no localizable text), rendered to `assets/demo.svg` (plus `.cast` master). Runbook: the `record-demo` skill.                                                    |
| `assets/`                | README media: the animated demo SVG and its `.cast` master. Repo-only (kept out of the tarball by `files: ["dist"]`); referenced by relative paths from the README.                                                                                                  |
| `test/footer.test.ts`    | Footer unit tests via `core/test-footer`: the built TUI entry with a mocked usage RPC and session provider; asserts the rendered statusline text (`Copilot` label, unlimited `∞`, hidden on another provider, `Copilot —` fallback). No credential needed; the gate. |
| `test/usage.test.ts`     | Unit tests for the `src/usage.ts` mapping (premium requests, `chat` fallback, unlimited, `has_quota: false`, clamping); no credential needed.                                                                                                                        |
| `test/account.test.ts`   | Unit tests for the `src/account.ts` label decision; no credential needed.                                                                                                                                                                                            |
| `test/e2e/tui.test.ts`   | `bun test` cases: live quota (no model request; see Integration tests), non-Copilot session hidden, `Copilot —` fallback; configures the `core` harness with `credentialName` (`GITHUB_TOKEN`).                                                                      |
| `test/pack.test.ts`      | Packaging smoke test via `core/pack`: tarball contents, declared-import scan, install, entry imports.                                                                                                                                                                |

### Package layout (`opencode-kimi-code-statusline`)

| Path                     | Role                                                                                                                                                                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/index.ts`           | Server plugin: resolves the `kimi-code-plan-global` / `kimi-code-plan-cn` API-key credential via the integration API, fetches and caches each plan's quota separately, registers the RPC. Built to `dist/index.js`.                                                                                                      |
| `src/usage.ts`           | Pure mapping from the `coding/v1/usages` response to the displayed usage (rolling 5h and optional monthly windows; prefers the `usages.limit_5h` and `limit_month_total` / `limit_month_code` ratios, falls back to `limits[].detail` for rolling, and ignores legacy `limit_7d` / `usage` fields and `booster_wallet`). |
| `src/rpc.ts`             | Shared RPC definition (`Rpc.define`). Built to `dist/rpc.js`.                                                                                                                                                                                                                                                            |
| `src/tui.tsx`            | TUI plugin: polls the RPC and renders `prompt.footer.status` with the quota of the session's plan. Built to `dist/tui.js`.                                                                                                                                                                                               |
| `scripts/build.ts`       | Dev-only wrapper around `core/build`.                                                                                                                                                                                                                                                                                    |
| `scripts/record-demo.ts` | Dev-only thin wrapper around `core/record-demo`: builds two takes (en, zh-CN) with the `LANG` override each locale needs, rendered to `assets/demo.{en,zh-CN}.svg` (plus `.cast` masters). Runbook: the `record-demo` skill.                                                                                             |
| `assets/`                | README media: animated demo SVGs and their `.cast` masters. Repo-only (kept out of the tarball by `files: ["dist"]`); referenced by relative paths from the README.                                                                                                                                                      |
| `test/footer.test.ts`    | Footer unit tests via `core/test-footer`: the built TUI entry with a mocked usage RPC and session provider; asserts the rendered statusline text (en/zh-CN labels, optional monthly, density fallbacks, hidden on another provider, `Kimi —` fallback). No credential needed; the gate.                                  |
| `test/usage.test.ts`     | Unit tests for the `src/usage.ts` mapping (rolling and optional monthly windows, ratio and absolute fallbacks, ignored legacy weekly fields, string numbers, clamping); no credential needed.                                                                                                                            |
| `test/e2e/tui.test.ts`   | `bun test` cases: live quota with a real model request, locale labels, non-Kimi session hidden, `Kimi —` fallback; configures the `core` harness with `credentialName` (`KIMI_API_KEY`).                                                                                                                                 |
| `test/pack.test.ts`      | Packaging smoke test via `core/pack`: tarball contents, declared-import scan, install, entry imports.                                                                                                                                                                                                                    |

The published entries must ship pre-compiled: OpenTUI's Solid transform skips
`.tsx` under `node_modules`, so raw JSX from a published package loses reactive
props and the statusline paints only once. `core/src/build.ts` reuses
`@opentui/solid/bun-plugin`, compiles `src/{index,rpc,tui}` to `dist/`, and
keeps `@opencode/plugin`, `@opentui/*`, and `solid-js` as bare imports so
OpenCode rewrites them to its own runtime instances at load time. `core` is a
dev-only workspace dependency; its code is inlined into every bundle and never
ships as a runtime dependency.

The repo-level `scripts/release-notes.ts` turns a changelog section into the
GitHub release body and validates the bilingual pair (`bun run changelog:check`;
see Release).

## Commands

- `bun install` — lockfile is `bun.lock`; use Bun, not npm/pnpm.
- `bun fmt` / `bun fmt --check` — format (or verify) the workspace with Bun's
  built-in formatter. `bun fmt --check` runs in CI.
- `bun run build` / `bun run typecheck` — all packages; root scripts use
  `--if-present`, so packages without the script are skipped.
- `bun run changelog:check` — validate the bilingual changelogs; runs in CI.
- `bun run test` — all package unit tests (core plus each statusline's footer
  and usage-mapping tests, and copilot's account tests; no credential needed;
  CI runs the same per-package scripts). The integration tests are separate
  (see below).
- `bun run --filter core test` — core unit tests (language, theme, and usage
  cache); no credential needed.
- `bun run --filter <pkg> test:e2e` — real-TUI integration tests per package:
  builds `dist/`, then boots OpenCode in tmux; needs the live credential (see
  Integration tests). Runs in CI on `main` pushes and manual dispatches only.
- `bun run --filter <pkg> test:pack` — packaging smoke test per package
  (`npm pack`, declared-import scan, install, entry imports); runs in CI.
- `bun run --filter opencode-go-statusline record:demo` — dev-only: rebuilds
  and records the README demo animation from the developer's own OpenCode
  config and credentials, loading the working tree's build, in a throw-away
  `~/oc-demo`. Needs `asciinema` (3+) and `terminal-record`. See the
  `record-demo` skill.
- Single package: `bun run --filter opencode-go-statusline build`.

## Integration tests

`test/e2e/tui.test.ts` boots the real OpenCode TUI against the working tree and
asserts the footer statusline. The reusable harness lives in
`packages/core/src/harness.ts` and the shared runner in
`packages/core/src/e2e.ts`; each package configures the harness with its own
built entries and credential env, and only declares its cases. Requirements:
`opencode` on PATH, `tmux` on PATH (the ubuntu-latest CI runner image ships it;
the e2e action installs it only when missing), network access (models.dev;
the go and kimi tests additionally make a real model call), and the live
credential:

- `opencode-go-statusline`: `OPENCODE_API_KEY` (the `OPENCODE_GO_API_KEY`
  repository secret in CI); makes a real call to
  `opencode-go/deepseek-v4.1-flash`.
- `opencode-copilot-statusline`: `COPILOT_GITHUB_TOKEN` (the
  `COPILOT_GITHUB_TOKEN` repository secret in CI; a device-flow GitHub token,
  any Copilot-enabled account works including Copilot Free). The cases fetch
  the real quota but intentionally send no model request: Copilot Free is
  entitled to the legacy `gpt-4o-mini-2024-07-18` model only, and every current
  model is rejected with `model_not_supported`. The harness registers the token
  under the `GITHUB_TOKEN` env-connection name the Copilot integration declares
  (`credentialName`), and the plugin accepts both that `key` connection and the
  OAuth credential the device flow stores.
- `opencode-kimi-code-statusline`: `KIMI_CODE_API_KEY` (the
  `KIMI_CODE_API_KEY` repository secret in CI); makes a real call to
  `kimi-code-plan-global/kimi-for-coding`. The harness registers the key under
  the `KIMI_API_KEY` env-connection name both Kimi For Coding integrations
  declare (`credentialName`), so an unrelated developer `KIMI_API_KEY` (e.g. a
  pay-as-you-go Moonshot key) cannot be picked up by accident.

`test` builds through its `pretest` script and `test:e2e` builds explicitly,
so both always exercise the built entries that ship. The credential-free
footer unit tests (`test/footer.test.ts`, backed by `core/src/test-footer.ts`)
are the merge gate; the cases below are the real-TUI integration layer.

```sh
OPENCODE_API_KEY=sk-... bun run --filter opencode-go-statusline test:e2e
COPILOT_GITHUB_TOKEN=gho_... bun run --filter opencode-copilot-statusline test:e2e
KIMI_CODE_API_KEY=sk-... bun run --filter opencode-kimi-code-statusline test:e2e
```

Run a single case with `bun test -t <case>` from the package directory after
`bun run build`; the harness recipe — how isolation, credentials, and plugin
loading work, plus the `E2E_KEEP` / `E2E_ROOT_BASE` / `E2E_ARTIFACT_DIR`
debugging knobs — is in `packages/core/AGENTS.md`.

Frames land in `test/e2e/.artifacts/<case>.txt`; each integration job stages them
under a per-package folder and uploads a per-package artifact (`tui-frames-go`,
`tui-frames-copilot`, `tui-frames-kimi`), which the `ci` fan-in job downloads
into matching folders and renders as one collapsible `<details>` block per case
(so frames stay readable without downloading, and a failed run still publishes
them). Integration jobs run on `main` pushes and manual dispatches only; pull
requests publish no frames. Never upload OpenCode logs — they can contain the
Authorization header.

## Packaging smoke test

`test/pack.test.ts` (backed by `packages/core/src/pack.ts`) runs `npm pack`,
asserts the tarball ships the expected `dist/` entries, and scans every shipped
bundle for bare imports that are not declared in `dependencies` or
`peerDependencies` — this is what catches the private `core` package leaking
into a bundle. It then installs the tarball with Bun and imports the server and
RPC entries. No credential or tmux needed. All implemented packages run it in
CI.

## CI & branch policy

- `main` is protected by the `main-protection` ruleset: changes land via pull
  request only, with the required check `ci` (`.github/workflows/ci.yml` — the
  `checks` job plus the `ci` fan-in job the ruleset actually requires) on an
  up-to-date branch. `checks` runs typecheck, formatting, the unit tests,
  changelog validation, build, and the packaging smoke tests; only it gates.
  Merging is squash-only and the head branch is deleted on merge. CI runs each
  package's `test`, `test:pack`, and `test:e2e` from the package directory
  instead of through `bun run --filter`, whose line prefix stops the runner
  from parsing Bun's workflow commands (`::group::`, `::error`) (#79).
- The real-TUI integration jobs (`go`, `copilot`, `kimi`) run on `main` pushes
  and manual dispatches only, in parallel with `checks`; they are informational
  and never gate a merge. They need the `OPENCODE_GO_API_KEY`,
  `COPILOT_GITHUB_TOKEN`, and `KIMI_CODE_API_KEY` repository secrets (real
  credentials; CI exposes them to the tests as `OPENCODE_API_KEY`,
  `COPILOT_GITHUB_TOKEN`, and `KIMI_CODE_API_KEY`). The live-usage cases read
  live quota; there is no mock. Pull requests (including forks) run no
  integration jobs and need no secrets.
- Renovate is the only auto-merging actor. Its config extends
  `:automergeMinor` and `:automergeDigest`, so non-major dependency and GitHub
  Actions updates carry `automerge` and Renovate enables the platform's native
  auto-merge; GitHub squash-merges them once `ci` passes. Major updates wait
  for a human. `platformAutomerge` defaults to `true`, no label is involved.
- No workflow auto-merges PRs in general: human PRs are merged manually. The
  repository's native auto-merge setting stays enabled so a PR can be opted in
  by hand from the UI. Merges driven by a workflow's `GITHUB_TOKEN` were also
  observed to skip `delete_branch_on_merge` and suppress the resulting `main`
  push events.
- `OPENCODE_VERSION` in `ci.yml` is tracked by a Renovate custom manager and
  follows the Renovate policy above: non-major updates auto-merge, majors wait.
- The repository admin keeps a `pull_request`-scoped bypass as an emergency
  valve: direct pushes to `main` are rejected, but an admin can force-merge a
  failing PR. Don't use it in normal work.

## Conventions

- Plugin ids use the npm package name: the server plugin id is the package name
  (`opencode-go-statusline`), the TUI entry appends `.tui`, and the RPC id
  matches the server plugin id. Follow this for every package.
- The footer `language` option resolves in the TUI entry with this priority:
  `cli.json` plugin options, then the server plugin's `options.language`
  relayed over the usage RPC, then the terminal locale. The values and the
  locale variable order are user-facing and live in the go and kimi package
  READMEs (Language section). The TUI plugin loader does not forward
  `opencode.json` plugin options to the `./tui` entry, which is why the server
  relays them. This applies to the go and kimi statuslines: the copilot
  statusline has no localizable text and ships no such option.
- Published packages ship `dist/` only: `files: ["dist"]` and every `exports`
  entry points at a built bundle. `src/` is dev-only. `core` is inlined into
  each plugin's bundles.
- All code is licensed under MIT + No Capture License (MITNC-1.1)
  (`LicenseRef-MITNC-1.1`): root and every published package `LICENSE` are
  identical (copyright `lnwu`, 2026), `package.json` uses
  `"license": "SEE LICENSE IN LICENSE"`, and npm always ships a package's
  `LICENSE` despite `files: ["dist"]`. `core` has no license field.
- Formatting is Bun's built-in `bun fmt` with its default options (no config
  file); run `bun fmt` before opening a PR. Pitfall (Bun 1.4.4): in a Markdown
  list item, a continuation line that starts inside an inline code span loses
  its indentation and breaks the list, so keep each code span on one line
  (#137).
- Upstream bugs and limitations: apply a local workaround instead of blocking
  on upstream, then open a tracking issue in this repo (search for an existing
  one first) and label it `upstream` when you create it. The issue records the
  upstream link, where the workaround lives, and the removal condition; the
  workaround's code comment or doc points back to it. File upstream only when
  asked. Check for upstream updates with the `upstream-tracker` skill; only
  issues labeled `upstream` are in scope.
- User-visible changes (features, behavior changes, fixes, breaking changes)
  land with entries under `## Unreleased` in both changelogs, in the same PR as
  the change; a `core` change that alters a plugin's behavior is recorded in
  that plugin's changelog. Changes that only touch CI, tests, dev tooling, or
  dependencies get no entries.
- Package README updates count as user-visible changes: npm renders the README
  from the published tarball, so edits reach the npm page only through a normal
  release. Land entries under `## Unreleased` with the README change; internal
  docs (`AGENTS.md`, dev notes) get no entries.
- Each implemented package keeps a bilingual changelog: `CHANGELOG.md`
  (English) and `CHANGELOG.zh-CN.md`, Keep a Changelog structure (persistent
  `## Unreleased` with the `_None yet._` / `_暂无变更。_` placeholder while
  empty, `## x.y.z - YYYY-MM-DD`, Added/Changed/Fixed/Security) written in
  Common Changelog style: imperative, one line per change, no
  CI/internal/dependency noise. A new package creates the pair together with
  its first implementation release.
- When planning any change, consider whether this file needs an update (new
  commands, package layout, release process) and include it in the same change.
- Project skills live in `.agents/skills/<name>/`; `.claude/skills/<name>` is a
  relative symlink to each one so Claude Code loads them too. Add the symlink
  when you add a skill.

## Release

- `core` is not a release target: no changelog, absent from `publish.yml`'s
  package allowlist, and reaches users only inlined in plugin bundles.
- One release = one changelog section = one GitHub release. A published release
  tagged `<package>@<version>` triggers `publish.yml`; the tag must match that
  package's `package.json`. The workflow runs build + typecheck, then publishes
  via npm OIDC trusted publishing. Don't run `npm publish` locally.
- One release PR can carry several packages: promote each package's changelog
  and bump each version in the same commit, then tag every package on the
  resulting merge commit, one GitHub release each. The per-package invariant
  above is unchanged.
- The step-by-step runbook is the `release` skill
  (`.agents/skills/release/SKILL.md`); follow it when asked to release. Its
  `reference/first-release.md` documents the one-time npm bootstrap for a
  package that does not exist on npm yet: login check, `0.0.0` placeholder
  publish, and trusted-publisher setup, driving npm's interactive 2FA by handing
  the auth links to the user.
- Verify a publish through the `publish.yml` run: green, with the Publish log
  printing `+ <package>@<version>` and a signed provenance statement. Don't
  block on `npm view` — a registry 404 right after a green run is normal; check
  the registry only when asked.
- Don't automate the changelog or the release creation (release-please,
  changesets, semantic-release, git-cliff). Entries are curated by hand on
  purpose, and a release created with the default `GITHUB_TOKEN` would not
  trigger `publish.yml` (GitHub suppresses workflow runs for token-created
  events), silently skipping the npm publish.

## Docs

- Update `README.md` and `README.zh-CN.md` together (root and package) when
  behavior or plugin status changes, and release package README changes like
  any other user-visible change so the npm page stays in sync (see Conventions).
- Package READMEs are user-facing only: features, requirements, install, and
  troubleshooting. Keep implementation and development notes in `AGENTS.md`
  files: repo-wide notes in this file, package-specific notes in
  `packages/<pkg>/AGENTS.md` (loaded automatically when that area is read).
- Package screenshots live in `packages/<pkg>/assets/` and are referenced by
  relative paths (`./assets/...`). They render in the repo, in PR previews, and
  on the npm page — npm rewrites relative paths and resolves the package
  subdirectory (verified with `opencode-go-statusline@0.3.1`). `files: ["dist"]`
  keeps the assets out of the tarball.
- Check the V2 plugin docs (https://opencode.ai/v2/docs/build/plugins) before
  changing plugin API usage.
