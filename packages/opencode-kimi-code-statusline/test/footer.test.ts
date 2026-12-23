// Footer unit tests: render the built TUI entry with a mocked usage RPC and
// session provider, and assert the statusline text. See `core/src/test-footer.ts`
// for the harness and the `--conditions=browser` requirement.
import { expect, test } from "bun:test";
import { join } from "node:path";
import { setupFooterTest } from "core/test-footer";

const TUI_ENTRY = join(import.meta.dir, "..", "dist", "tui.js");

const HOUR = 3600_000;
const DAY = 24 * HOUR;

function window(percent: number, resetInMs: number) {
  return { percent, resetsAt: new Date(Date.now() + resetInMs).toISOString() };
}

const USAGE = { rolling: window(7, DAY), monthly: window(23, DAY) };
const ROLLING_ONLY = { rolling: window(7, DAY) };

test("renders the two quota windows with reset countdowns", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-global",
    options: { language: "en" },
    width: 160,
    rpcResult: {
      usages: {
        "kimi-code-plan-global": {
          rolling: window(7, 4 * HOUR + 5 * 60_000),
          monthly: window(23, 2 * DAY + 3 * HOUR),
        },
      },
    },
  });

  const frame = await footer.waitForText("Kimi 5h 7%");
  expect(frame).toContain("Kimi 5h 7% (4h5m)");
  expect(frame).toContain("Monthly 23% (2d3h)");
  await footer.dispose();
});

test("uses short labels and no countdowns between 80 and 119 columns", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-global",
    options: { language: "en" },
    width: 101,
    showDetails: true,
    rpcResult: { usages: { "kimi-code-plan-global": USAGE } },
  });

  const frame = await footer.waitForText("Kimi 5H 7%");
  expect(frame).toContain("Kimi 5H 7% · M 23%");
  expect(frame).not.toContain("(");
  await footer.dispose();
});

test("shows only the monthly window below 80 columns", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-global",
    options: { language: "en" },
    width: 60,
    rpcResult: { usages: { "kimi-code-plan-global": USAGE } },
  });

  const frame = await footer.waitForText("Kimi M 23%");
  expect(frame).not.toContain("5H");
  await footer.dispose();
});

test("labels follow the language option", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-cn",
    options: { language: "zh-CN" },
    width: 120,
    rpcResult: { usages: { "kimi-code-plan-cn": USAGE } },
  });

  const frame = await footer.waitForText("月 23%");
  expect(frame).toContain("Kimi 5h 7%");
  expect(frame).toContain("月 23%");
  await footer.dispose();
});

test("keeps the Chinese monthly label in the compact and minimal layouts", async () => {
  const compact = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-cn",
    options: { language: "zh-CN" },
    width: 100,
    rpcResult: { usages: { "kimi-code-plan-cn": USAGE } },
  });
  expect(await compact.waitForText("月 23%")).toContain("Kimi 5H 7% · 月 23%");
  await compact.dispose();

  const minimal = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-cn",
    options: { language: "zh-CN" },
    width: 60,
    rpcResult: { usages: { "kimi-code-plan-cn": USAGE } },
  });
  expect(await minimal.waitForText("Kimi 月 23%")).not.toContain("5H");
  await minimal.dispose();
});

test("shows only the 5-hour window when monthly is absent", async () => {
  const full = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-global",
    options: { language: "en" },
    width: 160,
    rpcResult: { usages: { "kimi-code-plan-global": ROLLING_ONLY } },
  });
  const fullFrame = await full.waitForText("Kimi 5h 7%");
  expect(fullFrame).toContain("Kimi 5h 7% (");
  expect(fullFrame).not.toContain("Monthly");
  expect(fullFrame).not.toContain("·");
  await full.dispose();

  const compact = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-global",
    options: { language: "en" },
    width: 100,
    showDetails: true,
    rpcResult: { usages: { "kimi-code-plan-global": ROLLING_ONLY } },
  });
  const compactFrame = await compact.waitForText("Kimi 5H 7%");
  expect(compactFrame).not.toContain("·");
  expect(compactFrame).not.toContain("M 7");
  await compact.dispose();

  const minimal = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-global",
    options: { language: "en" },
    width: 60,
    rpcResult: { usages: { "kimi-code-plan-global": ROLLING_ONLY } },
  });
  expect(await minimal.waitForText("Kimi 5H 7%")).not.toContain("M 7");
  await minimal.dispose();

  const zhMinimal = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-cn",
    options: { language: "zh-CN" },
    width: 60,
    rpcResult: { usages: { "kimi-code-plan-cn": ROLLING_ONLY } },
  });
  expect(await zhMinimal.waitForText("Kimi 5H 7%")).not.toContain("月");
  await zhMinimal.dispose();
});

test("hides the statusline for sessions on another provider", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "opencode-other",
    rpcResult: {
      usages: { "kimi-code-plan-global": USAGE, "kimi-code-plan-cn": USAGE },
    },
  });

  const frame = await footer.renderOnce();
  expect(frame).not.toContain("Kimi");
  await footer.dispose();
});

test("shows the quota of the plan the session runs on", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-cn",
    options: { language: "en" },
    width: 100,
    rpcResult: {
      usages: {
        "kimi-code-plan-global": {
          rolling: window(41, DAY),
          monthly: window(52, DAY),
        },
        "kimi-code-plan-cn": USAGE,
      },
    },
  });

  const frame = await footer.waitForText("Kimi 5H 7%");
  expect(frame).toContain("Kimi 5H 7% · M 23%");
  expect(frame).not.toContain("41%");
  expect(frame).not.toContain("52%");
  await footer.dispose();
});

test("falls back to `Kimi —` without the session plan's usage", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-cn",
    rpcResult: { usages: { "kimi-code-plan-global": USAGE } },
  });

  const frame = await footer.waitForText("Kimi —");
  expect(frame).not.toContain("7%");
  await footer.dispose();
});

test("falls back to `Kimi —` without usage", async () => {
  const footer = await setupFooterTest({
    tuiEntry: TUI_ENTRY,
    providerID: "kimi-code-plan-global",
    rpcResult: {},
  });

  const frame = await footer.waitForText("Kimi —");
  expect(frame).toContain("Kimi —");
  await footer.dispose();
});
