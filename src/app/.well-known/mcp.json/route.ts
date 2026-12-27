import { buildMcpDiscovery } from "@/lib/agent-skills";

export const dynamic = "force-static";

export async function GET() {
  return new Response(JSON.stringify(buildMcpDiscovery(), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}
