import assert from "node:assert/strict";
import { test } from "node:test";
import { securityHeaders } from "../../security-headers.mjs";
type Redirect = {
  source: string;
  destination: string;
  permanent: boolean;
  has?: { type: string; value: string }[];
};
const config = (await import(new URL("../../next.config.mjs", import.meta.url).href)).default as {
  poweredByHeader: boolean;
  headers(): Promise<{ source: string; headers: { key: string; value: string }[] }[]>;
  redirects(): Promise<Redirect[]>;
};

test("the site policy matches the headers owned by this application", async () => {
  const headers = await config.headers();
  const policy = headers
    .find((rule) => rule.source === "/:path*")!
    .headers.find(({ key }) => key === "Content-Security-Policy")!.value;
  assert.equal(policy, securityHeaders.find(({ key }) => key === "Content-Security-Policy")!.value);
  const connect = policy.match(/connect-src[^;]+;/)![0];
  assert.ok(connect.includes("https://ka-p.fontawesome.com"));
  assert.equal(config.poweredByHeader, false);
});

test("dashboard-only canonical-host redirects are exported with their original statuses", async () => {
  const redirects = await config.redirects();
  for (const [host, source, destination, permanent] of [
    ["prisma.io", "/:path*", "https://dev.kumose.cc/:path*", true],
    ["docs.prisma.io", "/", "https://dev.kumose.cc/docs", true],
    ["blog.prisma.io", "/", "https://dev.kumose.cc/blog", false],
  ] as const) {
    const rule = redirects.find(
      (rule) =>
        rule.source === source &&
        rule.has?.some((condition) => condition.type === "host" && condition.value === host),
    );
    assert.equal(rule?.destination, destination);
    assert.equal(rule?.permanent, permanent);
  }
});
