import remarkDirective from "remark-directive";
import {
  rehypeCodeDefaultOptions,
  remarkDirectiveAdmonition,
  remarkImage,
  remarkMdxFiles,
} from "fumadocs-core/mdx-plugins";
import { defineCollections, defineConfig, frontmatterSchema } from "fumadocs-mdx/config";
import lastModified from "fumadocs-mdx/plugins/last-modified";
import { z } from "zod";
import convert from "npm-to-yarn";
import { answerPageSchema } from "./src/lib/answer-page-schema";
import { codeColourReplacements } from "./src/lib/code-colours";

// The published UI package no longer exports prismaMark. Keep the current
// Kumo mark for `prisma` code blocks; fumadocs still ships the retired triangle.
const prismaMark =
  '<svg viewBox="0 0 263 264" fill="none" aria-hidden="true">' +
  '<path d="M57.3357 92.5003L0 149.939V53.5L53.2105 0.10425V0H149.524L57.3357 92.5003Z" fill="#04D5E7"/>' +
  '<path d="M263 91.7452L91.0537 264H0V172.229L171.92 0H263V91.7452Z" fill="#FE4352"/>' +
  '<path d="M209.686 264H113.373L156.453 220.773L263.001 114.034V210.5L209.686 264Z" fill="#FEBE29"/>' +
  "</svg>";

export const answerPages = defineCollections({
  type: "doc",
  dir: "content/answers",
  files: ["**/*.mdx"],
  schema: frontmatterSchema.extend(answerPageSchema.shape),
  postprocess: { includeProcessedMarkdown: true },
});

export const releaseNotes = defineCollections({
  type: "doc",
  dir: "content/changelog",
  schema: frontmatterSchema.extend({
    // `date: 2024-03-13`, quoted or not, parses as a string and becomes a Date
    // here. Anything but a real YYYY-MM-DD date fails the build: coercing the
    // raw value would turn an empty or numeric one into a 1970 date and roll
    // 2024-02-30 over to March 1.
    date: z.iso.date().pipe(z.coerce.date()),
    version: z.string(),
    summary: z.string().optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    ogImage: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
  postprocess: {
    includeProcessedMarkdown: true,
  },
});

export default defineConfig({
  plugins: [lastModified()],
  mdxOptions: {
    // The fumadocs defaults (Shiki's inline token colours, which this app's CSS
    // relies on), with the current Kumo mark for `prisma` code blocks, as in
    // apps/docs. fumadocs still ships the retired triangle icon.
    rehypeCodeOptions: {
      ...rehypeCodeDefaultOptions,
      icon: { extend: { prisma: prismaMark } },
      colorReplacements: codeColourReplacements,
    },
    remarkPlugins: [
      remarkDirective,
      remarkDirectiveAdmonition,
      [remarkImage, { useImport: false }],
      remarkMdxFiles,
    ],
    remarkCodeTabOptions: { parseMdx: true },
    remarkNpmOptions: {
      persist: { id: "package-manager" },
      packageManagers: [
        {
          command: (cmd: string) => {
            const converted = convert(cmd.replace(/^npm init -y$/, "npm init"), "bun");
            if (!converted) return undefined;
            return converted
              .replace(/^bun x (prisma(?:@\S+)? init\b)/gm, "bunx --bun $1")
              .replace(/^bun x /gm, "bunx ");
          },
          name: "bun",
        },
        {
          command: (cmd: string) => convert(cmd.replace(/^npm init -y$/, "npm init"), "pnpm"),
          name: "pnpm",
        },
        {
          command: (cmd: string) => convert(cmd.replace(/^npm init -y$/, "npm init"), "yarn"),
          name: "yarn",
        },
        {
          command: (cmd: string) => convert(cmd.replace(/^npm init -y$/, "npm init"), "npm"),
          name: "npm",
        },
      ],
    },
  },
});
