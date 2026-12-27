// @ts-nocheck
import { browser } from 'fumadocs-mdx/runtime/browser';
import type * as Config from '../source.config';

const create = browser<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
    answerPages: {
      /**
       * Last modified date of document file, obtained from version control.
       */
      lastModified?: Date;
    },
    releaseNotes: {
      /**
       * Last modified date of document file, obtained from version control.
       */
      lastModified?: Date;
    },
  }
}>();
const browserCollections = {
  answerPages: create.doc("answerPages", {"compute/ai-assistant-conversation-history.mdx": () => import("../content/answers/compute/ai-assistant-conversation-history.mdx?collection=answerPages"), "compute/ai-business-api-tool-calls.mdx": () => import("../content/answers/compute/ai-business-api-tool-calls.mdx?collection=answerPages"), "compute/ai-chat-timeout-streaming.mdx": () => import("../content/answers/compute/ai-chat-timeout-streaming.mdx?collection=answerPages"), "postgres/ai-agent-database-benchmark.mdx": () => import("../content/answers/postgres/ai-agent-database-benchmark.mdx?collection=answerPages"), "postgres/ai-agent-mcp-databases.mdx": () => import("../content/answers/postgres/ai-agent-mcp-databases.mdx?collection=answerPages"), "postgres/ai-agent-wiped-database.mdx": () => import("../content/answers/postgres/ai-agent-wiped-database.mdx?collection=answerPages"), }),
  releaseNotes: create.doc("releaseNotes", {"2026-12-04.mdx": () => import("../content/changelog/2026-12-04.mdx?collection=releaseNotes"), "2026-12-11.mdx": () => import("../content/changelog/2026-12-11.mdx?collection=releaseNotes"), "2026-12-18.mdx": () => import("../content/changelog/2026-12-18.mdx?collection=releaseNotes"), }),
};
export default browserCollections;