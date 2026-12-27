import assert from "node:assert/strict";
import test from "node:test";
import GithubSlugger from "github-slugger";
import { getAnswerEntries } from "./answer-page-content";
import { answerProductIds, answerProducts, getAnswerProduct } from "./answer-products";

test("every answer has a unique slug and does not collide with a static route", () => {
  const entries = getAnswerEntries();
  assert.ok(entries.length > 0);

  for (const entry of entries) {
    assert.match(entry.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(
      ![
        "/postgres/guides",
        "/postgres/hipaa",
        "/postgres/free-postgresql-hosting",
        "/compute/guides",
      ].includes(entry.url),
      "answer collides with a static route",
    );
  }
});

test("product collections partition discovery and register their guide indexes", () => {
  const entries = getAnswerEntries();
  const collectedUrls: string[] = [];
  for (const product of answerProductIds) {
    const config = getAnswerProduct(product);
    assert.equal(config, answerProducts[product]);
    const productEntries = getAnswerEntries(product);
    assert.ok(productEntries.length > 0, `empty ${product} collection`);
    for (const entry of productEntries) {
      assert.equal(entry.product, product);
      assert.ok(entry.url.startsWith(`${config.path}/`));
      collectedUrls.push(entry.url);
    }
  }
  assert.deepEqual(collectedUrls.sort(), entries.map((entry) => entry.url).sort());
  assert.equal(new Set(collectedUrls).size, collectedUrls.length);
  assert.throws(() => getAnswerProduct("orm"), /Unknown answer-page product/);
  assert.throws(() => getAnswerProduct("__proto__"), /Unknown answer-page product/);
});

test("every tocLabels key names a real H2 anchor or the FAQ", () => {
  for (const entry of getAnswerEntries()) {
    const labels = entry.data.tocLabels;
    if (!labels) continue;
    // Same slugger, and same duplicate suffixing, as the heading ids fumadocs
    // generates for the rendered page (fumadocs-core uses github-slugger).
    // Every heading goes through the slugger so duplicate suffixes line up with
    // the page, but only H2 anchors count: tocLabels only labels H2 entries.
    const slugger = new GithubSlugger();
    const anchors = new Set<string>(["faq"]);
    for (const [, hashes, text] of entry.content.matchAll(/^(#{1,6}) (.+)$/gm)) {
      const slug = slugger.slug(text.replace(/`/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"));
      if (hashes.length === 2) anchors.add(slug);
    }
    for (const key of Object.keys(labels)) {
      assert.ok(anchors.has(key), `${entry.url}: tocLabels key "${key}" matches no heading`);
    }
  }
});

test("code-first answers show their FAQ once, inside the body", () => {
  const codeFirst = getAnswerEntries().filter((entry) => entry.data.format === "code-first");
  for (const entry of codeFirst) {
    assert.equal(
      (entry.content.match(/<AnswerQuestions\s*\/>/g) ?? []).length,
      1,
      `${entry.url}: place <AnswerQuestions /> once in the body`,
    );
  }
  for (const entry of getAnswerEntries().filter((e) => e.data.format !== "code-first"))
    assert.ok(!entry.content.includes("<AnswerQuestions"), `${entry.url}: standard page`);
});
