# `chatsights-mcp`

Zero-dependency Model Context Protocol (MCP) server bridge for **ChatSights** — query live AI visibility, brand citations, query fan-out, AI crawler logs, and referral traffic directly from **Claude Desktop**, **Claude Code**, **Cursor**, **VS Code**, and **Windsurf**.

- **Docs & Key Setup**: https://chatsights.com/integrations/mcp
- **Live Streamable HTTP Endpoint**: `https://chatsights.com/api/mcp`
- **Free AEO Grader (no signup)**: https://chatsights.com/aeo-grader

## Quickstart

### Claude Code (Streamable HTTP)

```bash
claude mcp add chatsights \
  --transport http \
  https://chatsights.com/api/mcp \
  --header "Authorization: Bearer csk_live_your_api_key_here"
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "chatsights": {
      "url": "https://chatsights.com/api/mcp",
      "headers": {
        "Authorization": "Bearer csk_live_your_api_key_here"
      }
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "chatsights": {
      "type": "http",
      "url": "https://chatsights.com/api/mcp",
      "headers": {
        "Authorization": "Bearer csk_live_your_api_key_here"
      }
    }
  }
}
```

### Claude Desktop (`stdio` via `npx`)

```json
{
  "mcpServers": {
    "chatsights": {
      "command": "npx",
      "args": ["-y", "chatsights-mcp"],
      "env": {
        "CHATSIGHTS_API_KEY": "csk_live_your_api_key_here",
        "CHATSIGHTS_MCP_URL": "https://chatsights.com/api/mcp"
      }
    }
  }
}
```

Print copy-ready config anytime:

```bash
node bin/cli.mjs --print-config
```

## Available Live Tools (14)

- **Workspace**: `whoami`, `list_projects`
- **Visibility & Traffic**: `get_analytics`, `list_competitors`, `get_traffic_stats`
- **Citations & Fan-Out**: `get_citations`, `get_query_fanout`, `get_opportunities`
- **Prompts & Runs**: `list_prompts`, `get_prompt_runs`, `get_run`, `add_prompt` *(write)*, `set_prompt_enabled` *(write)*
- **Crawler Logs**: `get_crawler_stats`

## Directory Submission Checklist

Submit `chatsights-mcp` (and the hosted endpoint `https://chatsights.com/api/mcp`) to these high-authority MCP ecosystems:

1. **Official MCP Registry** — publish using `server.json` (`com.chatsights/ai-visibility`).
2. **Smithery** — connect repository root with `smithery.yaml`.
3. **MCP.so** — submit `https://chatsights.com/integrations/mcp` + npm package `chatsights-mcp`.
4. **Glama.ai** — list server with `stdio` + `streamable-http` metadata.
5. **PulseMCP / Awesome MCP Servers** — submit concise PR pointing to `https://chatsights.com/integrations/mcp`.

## License

MIT
