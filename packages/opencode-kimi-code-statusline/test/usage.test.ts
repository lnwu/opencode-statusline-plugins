import { expect, test } from "bun:test";
import { parseUsage } from "../src/usage";

// Live response shape, trimmed to the fields the plugin reads. The rolling
// 5-hour window is reported as an absolute `limits[].detail` entry and as a
// precise `usages.limit_5h` ratio; the shared monthly quota is reported as
// `usages.limit_month_total` / `limit_month_code` ratios. The legacy top-level
// `usage` counter and `booster_wallet` are ignored.
const LIVE = {
  usage: {
    limit: "100",
    remaining: "100",
    resetTime: "2026-12-30T08:40:09.844508Z",
  },
  limits: [
    {
      window: { duration: 300, timeUnit: "TIME_UNIT_MINUTE" },
      detail: {
        limit: "100",
        used: "63",
        remaining: "37",
        resetTime: "2026-12-23T22:40:09.844508Z",
      },
    },
  ],
  usages: {
    limit_5h: { used_ratio: 0.628517, reset_time: "2026-12-23T22:40:09Z" },
    limit_month_total: {
      used_ratio: 0.2085,
      reset_time: "2027-01-22T08:40:09Z",
    },
    limit_month_code: {
      used_ratio: 0.178663,
      reset_time: "2027-01-22T08:40:09Z",
    },
  },
  booster_wallet: { status: "STATUS_ACTIVE" },
};

test("prefers the precise ratios and the monthly total", () => {
  expect(parseUsage(LIVE)).toEqual({
    rolling: { percent: 63, resetsAt: "2026-12-23T22:40:09Z" },
    monthly: { percent: 21, resetsAt: "2027-01-22T08:40:09Z" },
  });
});

test("falls back to the absolute limits when the ratios are missing", () => {
  const { usages: _usages, ...body } = LIVE;
  expect(parseUsage(body)).toEqual({
    rolling: { percent: 63, resetsAt: "2026-12-23T22:40:09.844508Z" },
  });
});

test("falls back to the monthly code ratio when the total is missing or malformed", () => {
  const withCodeOnly = parseUsage({
    usages: {
      limit_5h: { used_ratio: 0.5 },
      limit_month_code: {
        used_ratio: 0.178663,
        reset_time: "2027-01-22T08:40:09Z",
      },
    },
  });
  expect(withCodeOnly).toEqual({
    rolling: { percent: 50 },
    monthly: { percent: 18, resetsAt: "2027-01-22T08:40:09Z" },
  });

  const withMalformedTotal = parseUsage({
    usages: {
      limit_5h: { used_ratio: 0.5 },
      limit_month_total: { reset_time: "2027-01-22T08:40:09Z" },
      limit_month_code: {
        used_ratio: 0.178663,
        reset_time: "2027-01-22T08:40:09Z",
      },
    },
  });
  expect(withMalformedTotal).toEqual(withCodeOnly);
});

test("ignores legacy weekly fields", () => {
  const usage = parseUsage({
    usage: { limit: "100", remaining: "82", resetTime: "2026-12-30T08:40:09Z" },
    usages: {
      limit_5h: { used_ratio: 0.5, reset_time: "2026-12-23T22:40:09Z" },
      limit_7d: { used_ratio: 0.18, reset_time: "2026-12-30T08:40:09Z" },
    },
  });
  expect(usage).toEqual({
    rolling: { percent: 50, resetsAt: "2026-12-23T22:40:09Z" },
  });
  expect(
    parseUsage({
      usage: { limit: "100", remaining: "82" },
    }),
  ).toBeUndefined();
});

test("still parses rolling when the monthly quota is missing", () => {
  expect(
    parseUsage({
      usages: {
        limit_5h: { used_ratio: 0.5, reset_time: "2026-12-23T22:40:09Z" },
      },
    }),
  ).toEqual({
    rolling: { percent: 50, resetsAt: "2026-12-23T22:40:09Z" },
  });

  const { usages: _usages, ...limitsOnly } = LIVE;
  const usage = parseUsage(limitsOnly);
  expect(usage?.rolling.percent).toBe(63);
  expect(usage?.monthly).toBeUndefined();
});

test("falls back per window when only one ratio is reported", () => {
  const usage = parseUsage({
    limits: [
      {
        window: { duration: 300 },
        detail: { limit: "100", remaining: "40" },
      },
    ],
    usages: { limit_month_total: { used_ratio: 0.25 } },
  });
  expect(usage).toEqual({
    rolling: { percent: 60 },
    monthly: { percent: 25 },
  });
});

test("selects the 300-minute entry when several rolling windows are reported", () => {
  const usage = parseUsage({
    limits: [
      {
        window: { duration: 1440, timeUnit: "TIME_UNIT_MINUTE" },
        detail: { limit: "100", remaining: "0" },
      },
      {
        window: { duration: 300, timeUnit: "TIME_UNIT_MINUTE" },
        detail: { limit: "100", remaining: "40" },
      },
    ],
  });
  expect(usage?.rolling.percent).toBe(60);
});

test("accepts numeric JSON values as well as strings", () => {
  const usage = parseUsage({
    limits: [
      { window: { duration: 300 }, detail: { limit: 10, remaining: 4 } },
    ],
    usages: { limit_month_total: { used_ratio: 0.75 } },
  });
  expect(usage).toEqual({
    rolling: { percent: 60 },
    monthly: { percent: 75 },
  });
});

test("rounds to whole percentages", () => {
  const usage = parseUsage({
    limits: [
      {
        window: { duration: 300 },
        detail: { limit: "100", remaining: "62.5" },
      },
    ],
    usages: { limit_month_total: { used_ratio: 0.385 } },
  });
  expect(usage?.rolling.percent).toBe(38);
  expect(usage?.monthly?.percent).toBe(39);
});

test("clamps overage usage to 100%", () => {
  const usage = parseUsage({
    usages: {
      limit_5h: { used_ratio: 1.2 },
      limit_month_total: { used_ratio: 1.2 },
    },
  });
  expect(usage?.rolling.percent).toBe(100);
  expect(usage?.monthly?.percent).toBe(100);
});

test("returns undefined for malformed responses", () => {
  expect(parseUsage(undefined)).toBeUndefined();
  expect(parseUsage({})).toBeUndefined();
  expect(parseUsage({ usages: {} })).toBeUndefined();
  expect(parseUsage({ limits: [] })).toBeUndefined();
  expect(parseUsage({ usage: { limit: "0", remaining: "0" } })).toBeUndefined();
  expect(
    parseUsage({
      limits: [
        { window: { duration: 300 }, detail: { limit: "0", remaining: "0" } },
      ],
    }),
  ).toBeUndefined();
  expect(
    parseUsage({
      usages: {
        limit_5h: { used_ratio: 0.5 },
        limit_month_total: { used_ratio: "invalid" },
      },
    }),
  ).toEqual({ rolling: { percent: 50 } });
  expect(
    parseUsage({
      usages: {
        limit_5h: { reset_time: "2026-12-23T22:40:09Z" },
        limit_month_total: { used_ratio: 0.5 },
      },
    }),
  ).toBeUndefined();
});
