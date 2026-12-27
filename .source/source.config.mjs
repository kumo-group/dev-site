// source.config.ts
import remarkDirective from "remark-directive";
import {
  rehypeCodeDefaultOptions,
  remarkDirectiveAdmonition,
  remarkImage,
  remarkMdxFiles
} from "fumadocs-core/mdx-plugins";
import { defineCollections, defineConfig, frontmatterSchema } from "fumadocs-mdx/config";
import lastModified from "fumadocs-mdx/plugins/last-modified";
import { z as z2 } from "zod";
import convert from "npm-to-yarn";

// src/lib/answer-page-schema.ts
import { z } from "zod";
var answerPageSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1).max(160),
  summary: z.string().min(1),
  author: z.string().min(1),
  authorUrl: z.url(),
  date: z.iso.date(),
  updatedAt: z.iso.date(),
  readingTime: z.string().min(1),
  /** Short "On this page" labels, keyed by heading anchor (and `faq`). */
  tocLabels: z.record(z.string(), z.string().min(1)).optional(),
  /**
   * Page layout. "code-first" pages open with a runnable command, place the
   * FAQ as visible short answers where the body puts `<AnswerQuestions />`,
   * and end with a compact comparison. Omitted means the standard article.
   */
  format: z.enum(["standard", "code-first"]).optional(),
  /**
   * "compact" sizes table columns to their content and keeps each cell on one
   * line, for short numeric tables such as benchmark scores. Omitted means
   * the standard fixed-width article tables.
   */
  tables: z.enum(["compact"]).optional(),
  /** Optional decorative background for the header. */
  headerArt: z.enum(["ripple", "beams", "databases"]).optional(),
  faq: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })).min(3).max(4),
  related: z.array(z.object({ title: z.string().min(1), href: z.string().min(1) })).min(2),
  cta: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    label: z.string().min(1),
    href: z.string().min(1),
    /** Optional one-line shell command shown as a copyable pill next to the button. */
    command: z.string().min(1).optional()
  })
});

// src/lib/code-colours.ts
var codeColourReplacements = { "github-dark": { "#6a737d": "#9198a1" } };

// source.config.ts
var prismaMark = '<svg viewBox="0 0 263 264" fill="none" aria-hidden="true"><path d="M57.3357 92.5003L0 149.939V53.5L53.2105 0.10425V0H149.524L57.3357 92.5003Z" fill="#04D5E7"/><path d="M263 91.7452L91.0537 264H0V172.229L171.92 0H263V91.7452Z" fill="#FE4352"/><path d="M209.686 264H113.373L156.453 220.773L263.001 114.034V210.5L209.686 264Z" fill="#FEBE29"/></svg>';
var answerPages = defineCollections({
  type: "doc",
  dir: "content/answers",
  files: ["**/*.mdx"],
  schema: frontmatterSchema.extend(answerPageSchema.shape),
  postprocess: { includeProcessedMarkdown: true }
});
var releaseNotes = defineCollections({
  type: "doc",
  dir: "content/changelog",
  schema: frontmatterSchema.extend({
    // `date: 2024-03-13`, quoted or not, parses as a string and becomes a Date
    // here. Anything but a real YYYY-MM-DD date fails the build: coercing the
    // raw value would turn an empty or numeric one into a 1970 date and roll
    // 2024-02-30 over to March 1.
    date: z2.iso.date().pipe(z2.coerce.date()),
    version: z2.string(),
    summary: z2.string().optional(),
    metaTitle: z2.string().optional(),
    metaDescription: z2.string().optional(),
    ogImage: z2.string().optional(),
    tags: z2.array(z2.string()).optional()
  }),
  postprocess: {
    includeProcessedMarkdown: true
  }
});
var source_config_default = defineConfig({
  plugins: [lastModified()],
  mdxOptions: {
    // The fumadocs defaults (Shiki's inline token colours, which this app's CSS
    // relies on), with the current Kumo mark for `prisma` code blocks, as in
    // apps/docs. fumadocs still ships the retired triangle icon.
    rehypeCodeOptions: {
      ...rehypeCodeDefaultOptions,
      icon: { extend: { prisma: prismaMark } },
      colorReplacements: codeColourReplacements
    },
    remarkPlugins: [
      remarkDirective,
      remarkDirectiveAdmonition,
      [remarkImage, { useImport: false }],
      remarkMdxFiles
    ],
    remarkCodeTabOptions: { parseMdx: true },
    remarkNpmOptions: {
      persist: { id: "package-manager" },
      packageManagers: [
        {
          command: (cmd) => {
            const converted = convert(cmd.replace(/^npm init -y$/, "npm init"), "bun");
            if (!converted) return void 0;
            return converted.replace(/^bun x (prisma(?:@\S+)? init\b)/gm, "bunx --bun $1").replace(/^bun x /gm, "bunx ");
          },
          name: "bun"
        },
        {
          command: (cmd) => convert(cmd.replace(/^npm init -y$/, "npm init"), "pnpm"),
          name: "pnpm"
        },
        {
          command: (cmd) => convert(cmd.replace(/^npm init -y$/, "npm init"), "yarn"),
          name: "yarn"
        },
        {
          command: (cmd) => convert(cmd.replace(/^npm init -y$/, "npm init"), "npm"),
          name: "npm"
        }
      ]
    }
  }
});
export {
  answerPages,
  source_config_default as default,
  releaseNotes
};
