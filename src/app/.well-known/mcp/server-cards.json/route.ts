import { buildMcpServerCards } from "@/lib/agent-skills";

export const dynamic = "force-static";

export async function GET() {
  return new Response(JSON.stringify(buildMcpServerCards(), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}
