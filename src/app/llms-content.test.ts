import assert from "node:assert/strict";
import test from "node:test";
import { AGENT_RETRIEVAL_ENDPOINT, buildLlmsIndexContent } from "./llms-content";

test("llms.txt offers the retrieval endpoint under Quick answers for agents", () => {
  const content = buildLlmsIndexContent("https://dev.kumose.cc");
  const quickAnswers = content.slice(
    content.indexOf("## Quick answers for agents"),
    content.indexOf("## Key Pages"),
  );
  assert.ok(quickAnswers.includes(`GET ${AGENT_RETRIEVAL_ENDPOINT}?q=<question>`));
  assert.ok(quickAnswers.includes("https://dev.kumose.cc/docs/llms.txt"));
});
