// @ts-nocheck
import * as __fd_glob_8 from "../content/answers/postgres/ai-agent-wiped-database.mdx?collection=answerPages"
import * as __fd_glob_7 from "../content/answers/postgres/ai-agent-mcp-databases.mdx?collection=answerPages"
import * as __fd_glob_6 from "../content/answers/postgres/ai-agent-database-benchmark.mdx?collection=answerPages"
import * as __fd_glob_5 from "../content/answers/compute/ai-chat-timeout-streaming.mdx?collection=answerPages"
import * as __fd_glob_4 from "../content/answers/compute/ai-business-api-tool-calls.mdx?collection=answerPages"
import * as __fd_glob_3 from "../content/answers/compute/ai-assistant-conversation-history.mdx?collection=answerPages"
import * as __fd_glob_2 from "../content/changelog/2026-12-18.mdx?collection=releaseNotes"
import * as __fd_glob_1 from "../content/changelog/2026-12-11.mdx?collection=releaseNotes"
import * as __fd_glob_0 from "../content/changelog/2026-12-04.mdx?collection=releaseNotes"
import { server } from 'fumadocs-mdx/runtime/server';
import type * as Config from '../source.config';

const create = server<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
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

export const answerPages = await create.doc("answerPages", "content/answers", {"compute/ai-assistant-conversation-history.mdx": __fd_glob_3, "compute/ai-business-api-tool-calls.mdx": __fd_glob_4, "compute/ai-chat-timeout-streaming.mdx": __fd_glob_5, "postgres/ai-agent-database-benchmark.mdx": __fd_glob_6, "postgres/ai-agent-mcp-databases.mdx": __fd_glob_7, "postgres/ai-agent-wiped-database.mdx": __fd_glob_8, });

export const releaseNotes = await create.doc("releaseNotes", "content/changelog", {"2026-12-04.mdx": __fd_glob_0, "2026-12-11.mdx": __fd_glob_1, "2026-12-18.mdx": __fd_glob_2, });