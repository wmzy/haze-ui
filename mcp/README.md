# haze-ui MCP server

A dependency-free [Model Context Protocol](https://modelcontextprotocol.io)
server exposing the component docs and design tokens to AI coding assistants.
It ships as the `haze-ui-mcp` bin of the npm package:

```json
{
  "mcpServers": {
    "haze-ui": { "command": "npx", "args": ["-y", "haze-ui-mcp"] }
  }
}
```

## Tools

| Tool | Input | Returns |
| --- | --- | --- |
| `haze_list_components` | — | every component with its one-line description |
| `haze_get_component` | `name` (`'Button'`, `'data-table'` and `'DataTable'` all resolve) | full props tables (name / type / default / description) and the component's tokens |
| `haze_get_tokens` | `category`: `color` \| `typography` \| `spacing` \| `radius` \| `shadow` | the design tokens of that category |
| `haze_search_docs` | `query` | components matching the query, ranked |

## Protocol and data

- **Transport**: stdio. One JSON-RPC 2.0 message per line on stdin, one
  response per line on stdout; notifications return nothing. Protocol version
  `2025-06-18`, server info `{ name: 'haze-ui-mcp' }`.
- **Data source**: a generated docs snapshot, resolved in this order —
  `$HAZE_UI_MCP_DOCS`, `dist/mcp-docs.json` (inside the installed package),
  `./mcp-docs.json`. `scripts/generate-mcp-docs.mjs` produces it during
  `pnpm build`; the server exits with a hint when no snapshot is found.

## Development

```bash
node scripts/generate-mcp-docs.mjs   # regenerate the snapshot after doc changes
pnpm test                            # runs mcp/server.test.mjs with the unit suite
node mcp/index.mjs                   # run the server locally against dist/mcp-docs.json
```

`server.mjs` holds the protocol handling (`handleRequest`, pure and unit-tested);
`tools.mjs` holds the tool definitions and their implementations.
