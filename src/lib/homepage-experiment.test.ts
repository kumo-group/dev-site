import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  assignVariant,
  isBot,
  isExperimentEnabled,
  parseVariant,
  shouldReportExposure,
  TEST_PATH,
  TEST_PATH_PREFIX,
} from "./homepage-experiment";
import {
  readHomepageVariant,
  rememberHomepageVariant,
  variantFromCookies,
} from "./homepage-experiment-client";
import { collectPageRoutes } from "./sitemap-routes";

const CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

test("the test has ended: a new visitor gets control and no cookie", () => {
  for (const userAgent of [CHROME, IPHONE]) {
    assert.deepEqual(assignVariant({ cookie: null, qa: null, userAgent }), {
      variant: "control",
      setCookie: false,
      forced: false,
    });
  }
});

test("a visitor from the test group gets control, and their cookie is overwritten", () => {
  assert.deepEqual(assignVariant({ cookie: "test", qa: null, userAgent: CHROME }), {
    variant: "control",
    setCookie: true,
    forced: false,
  });
  // A control cookie is already right, so it is left alone.
  assert.deepEqual(assignVariant({ cookie: "control", qa: null, userAgent: CHROME }), {
    variant: "control",
    setCookie: false,
    forced: false,
  });
});

test("a cookie value the proxy never writes is replaced with control", () => {
  for (const cookie of ["b", "B", "TEST", "", "garbage"]) {
    const assignment = assignVariant({ cookie, qa: null, userAgent: CHROME });
    assert.equal(assignment.variant, "control", cookie);
    assert.equal(assignment.setCookie, true, cookie);
  }
});

test("?ab= still forces a version for that visit, without a cookie", () => {
  for (const [qa, variant] of [
    ["b", "test"],
    ["test", "test"],
    ["B", "test"],
    ["a", "control"],
    ["control", "control"],
  ] as const) {
    for (const cookie of [null, "control", "test"]) {
      assert.deepEqual(assignVariant({ cookie, qa, userAgent: CHROME }), {
        variant,
        setCookie: false,
        forced: true,
      });
    }
  }
  // An unknown value is ignored, and a leftover test cookie no longer counts.
  assert.equal(assignVariant({ cookie: "test", qa: "c", userAgent: CHROME }).variant, "control");
});

test("crawlers get the current homepage and no cookie, unless forced for QA", () => {
  for (const userAgent of [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
    "WhatsApp/2.24.25.79 A",
    "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse",
    "curl/8.7.1",
    "",
    null,
  ]) {
    assert.equal(isBot(userAgent), true, String(userAgent));
    assert.deepEqual(assignVariant({ cookie: "test", qa: null, userAgent }), {
      variant: "control",
      setCookie: false,
      forced: false,
    });
  }
  assert.equal(assignVariant({ cookie: null, qa: "b", userAgent: "curl/8.7.1" }).variant, "test");
});

test("browsers are not mistaken for crawlers", () => {
  for (const userAgent of [
    CHROME,
    IPHONE,
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  ]) {
    assert.equal(isBot(userAgent), false, userAgent);
  }
});

test("parseVariant accepts the full keys and a/b only", () => {
  assert.equal(parseVariant("control"), "control");
  assert.equal(parseVariant("A"), "control");
  assert.equal(parseVariant("test"), "test");
  assert.equal(parseVariant("b"), "test");
  assert.equal(parseVariant("c"), null);
  assert.equal(parseVariant(undefined), null);
});

test("the test build is in the app tree but not in the sitemap's routes", async () => {
  const appDirectory = path.join(process.cwd(), "src", "app");
  const page = readFileSync(path.join(appDirectory, "variants", "[variant]", "page.tsx"), "utf8");
  assert.ok(page.includes("homePageMetadata"), "the test build must use the homepage metadata");
  assert.ok(!/robots\s*:/.test(page), "the test build must not set robots: it is served at /");

  const routes = await collectPageRoutes(appDirectory);
  assert.ok(routes.some((route) => route.pathname === "/"));
  assert.ok(
    !routes.some((route) => route.pathname.startsWith(TEST_PATH_PREFIX)),
    "no /variants route in the sitemap",
  );
  assert.ok(TEST_PATH.startsWith(TEST_PATH_PREFIX));
});

test("a homepage load reports its exposure unless it is a ?ab= QA visit", () => {
  for (const search of ["", "?utm_source=newsletter", "?from=docs&ref=x", "?abc=1"]) {
    assert.equal(shouldReportExposure(search), true, search);
  }
  for (const search of ["?ab=b", "?ab=a", "?ab=test", "?ab=", "?ab", "?utm_source=x&ab=control"]) {
    assert.equal(shouldReportExposure(search), false, search);
  }
});

test("?ab= accepts only its own four values, never an inherited key", () => {
  for (const qa of ["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf"]) {
    assert.equal(parseVariant(qa), null, qa);
    const assignment = assignVariant({ cookie: "control", qa, userAgent: CHROME });
    assert.deepEqual(assignment, { variant: "control", setCookie: false, forced: false }, qa);
  }
});

test("the experiment stays enabled on this independent site", () => {
  assert.equal(isExperimentEnabled(), true);
});

function withWindow(cookie: string, run: () => void) {
  const global = globalThis as { window?: unknown; document?: unknown };
  const before = { window: global.window, document: global.document };
  try {
    global.window = {};
    global.document = { cookie };
    run();
  } finally {
    for (const key of ["window", "document"] as const) {
      if (before[key] === undefined) delete global[key];
      else global[key] = before[key];
    }
  }
}

test("the variant is read from this page load first, then from the cookie", () => {
  assert.equal(readHomepageVariant(), null, "nothing on the server");
  withWindow("", () => assert.equal(readHomepageVariant(), null, "no cookie, nothing shown"));
  withWindow("_ga=1; prisma_home_hero=test", () => {
    assert.equal(readHomepageVariant(), "test", "the cookie, on any page");
    rememberHomepageVariant("control");
    assert.equal(readHomepageVariant(), "control", "what this page load showed wins");
  });
});

test("only the cookie values the proxy writes are read", () => {
  assert.equal(variantFromCookies("prisma_home_hero=control"), "control");
  assert.equal(variantFromCookies("a=1;  prisma_home_hero=test ; b=2"), "test");
  for (const cookies of [
    "prisma_home_hero=b",
    "prisma_home_hero=",
    "x_prisma_home_hero=test",
    "",
  ]) {
    assert.equal(variantFromCookies(cookies), null, cookies);
  }
});

