#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs/promises";

// Create server instance
const server = new McpServer({
  name: "desktop-mcp",
  version: "1.0.0",
});

// Tool 1: ping (sanity check)
server.tool("ping", "Test tool to verify MCP is working", z.object({}), async () => {
  return { content: [{ type: "text", text: "MCP is alive" }] };
});

// Tool 2: readFile (demo tool)
server.tool(
  "readFile",
  "Read a local UTF-8 text file",
  z.object({ path: z.string() }),
  async ({ path }) => {
    const data = await fs.readFile(path, "utf8");
    return { content: [{ type: "text", text: data }] };
  }
);

// Tool 3: writeFile (demo tool)
server.tool(
  "writeFile",
  "Write UTF-8 text to a local file",
  z.object({ path: z.string(), text: z.string() }),
  async ({ path, text }) => {
    await fs.writeFile(path, text, "utf8");
    return { content: [{ type: "text", text: `Wrote ${text.length} chars to ${path}` }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Use stderr for logs so you don't corrupt stdio protocol
  console.error("desktop-mcp running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
