#!/usr/bin/env node
/**
 * chatsights-mcp — Zero-dependency stdio-to-Streamable-HTTP bridge
 * for the live ChatSights Model Context Protocol endpoint.
 *
 * Endpoint: https://chatsights.com/api/mcp
 * Auth:     Authorization: Bearer csk_...
 */

import readline from "node:readline";

const DEFAULT_URL = "https://chatsights.com/api/mcp";
const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  process.stdout.write(
    [
      "chatsights-mcp — MCP stdio bridge for ChatSights AI Visibility & GEO",
      "",
      "Usage:",
      "  CHATSIGHTS_API_KEY=csk_... npx -y chatsights-mcp",
      "  npx -y chatsights-mcp --print-config",
      "",
      "Environment variables:",
      "  CHATSIGHTS_API_KEY   Required scoped workspace API key (csk_...)",
      `  CHATSIGHTS_MCP_URL   Optional endpoint override (default: ${DEFAULT_URL})`,
      "",
      "Docs: https://chatsights.com/integrations/mcp",
      "",
    ].join("\n"),
  );
  process.exit(0);
}

const mcpUrl = (process.env.CHATSIGHTS_MCP_URL || DEFAULT_URL).trim();

if (args.includes("--print-config")) {
  const sample = {
    mcpServers: {
      chatsights: {
        url: mcpUrl,
        headers: {
          Authorization: "Bearer csk_live_your_api_key_here",
        },
      },
    },
    claudeDesktopStdio: {
      mcpServers: {
        chatsights: {
          command: "npx",
          args: ["-y", "chatsights-mcp"],
          env: {
            CHATSIGHTS_API_KEY: "csk_live_your_api_key_here",
            CHATSIGHTS_MCP_URL: mcpUrl,
          },
        },
      },
    },
    claudeCodeCli: `claude mcp add chatsights --transport http ${mcpUrl} --header "Authorization: Bearer csk_live_your_api_key_here"`,
  };
  process.stdout.write(`${JSON.stringify(sample, null, 2)}\n`);
  process.exit(0);
}

const apiKey = (process.env.CHATSIGHTS_API_KEY || "").trim();
if (!apiKey) {
  process.stderr.write(
    "[chatsights-mcp] Missing CHATSIGHTS_API_KEY. Create a scoped csk_... key at https://chatsights.com/app\n",
  );
  process.exit(1);
}

let sessionId = null;

async function forwardJsonRpc(rawLine) {
  let parsed;
  try {
    parsed = JSON.parse(rawLine);
  } catch {
    process.stderr.write("[chatsights-mcp] Ignored invalid JSON line on stdin.\n");
    return;
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    Authorization: `Bearer ${apiKey}`,
  };
  if (sessionId) {
    headers["mcp-session-id"] = sessionId;
  }

  let response;
  try {
    response = await fetch(mcpUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(parsed),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (parsed && parsed.id !== undefined) {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: "2.0",
          id: parsed.id,
          error: { code: -32000, message: `Network error reaching ${mcpUrl}: ${message}` },
        })}\n`,
      );
    } else {
      process.stderr.write(`[chatsights-mcp] Network error: ${message}\n`);
    }
    return;
  }

  const returnedSession = response.headers.get("mcp-session-id");
  if (returnedSession) {
    sessionId = returnedSession;
  }

  if (response.status === 202 || response.status === 204) {
    return;
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const bodyText = await response.text();
  if (!bodyText.trim()) {
    return;
  }

  if (contentType.includes("text/event-stream")) {
    const lines = bodyText.split(/\r?\n/);
    for (const line of lines) {
      if (line.startsWith("data:")) {
        const data = line.slice(5).trim();
        if (data) {
          process.stdout.write(`${data}\n`);
        }
      }
    }
    return;
  }

  if (!response.ok) {
    if (parsed && parsed.id !== undefined) {
      try {
        const errJson = JSON.parse(bodyText);
        process.stdout.write(`${JSON.stringify(errJson)}\n`);
      } catch {
        process.stdout.write(
          `${JSON.stringify({
            jsonrpc: "2.0",
            id: parsed.id,
            error: {
              code: -32000,
              message: `HTTP ${response.status} from ${mcpUrl}: ${bodyText.slice(0, 240)}`,
            },
          })}\n`,
        );
      }
    } else {
      process.stderr.write(`[chatsights-mcp] HTTP ${response.status}: ${bodyText.slice(0, 240)}\n`);
    }
    return;
  }

  process.stdout.write(`${bodyText.trim()}\n`);
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

let queue = Promise.resolve();
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  queue = queue.then(() => forwardJsonRpc(trimmed));
});
