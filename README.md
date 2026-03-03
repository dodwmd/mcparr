# arr-mcp

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server for the *arr application stack. Lets AI assistants interact with your Sonarr, Radarr, and other *arr applications.

## Supported Applications

| Application | Status | Description |
|-------------|--------|-------------|
| **Sonarr**  | Working | TV show management |
| **Radarr**  | Planned | Movie management |
| **Lidarr**  | Planned | Music management |
| **Readarr** | Planned | Book management |
| **Prowlarr**| Planned | Indexer management |

## Requirements

- [Bun](https://bun.sh) runtime
- One or more *arr applications running with API access

## Installation

```bash
git clone https://github.com/dodwmd/arr-mcp.git
cd arr-mcp
bun install
```

## Configuration

Configuration is done via environment variables. Each *arr application needs a URL and API key.

You can find your API key in each application under **Settings > General > Security**.

| Variable | Description | Example |
|----------|-------------|---------|
| `SONARR_URL` | Sonarr base URL | `http://localhost:8989` |
| `SONARR_API_KEY` | Sonarr API key | `abcdef1234567890` |

Future applications will follow the same pattern (`RADARR_URL`, `RADARR_API_KEY`, etc.).

Only configured applications will have their tools registered. If no applications are configured, the server starts with a warning.

## Usage

### With Claude Code

Add to your project's `.mcp.json`:

```json
{
  "mcpServers": {
    "arr-mcp": {
      "command": "bun",
      "args": ["run", "/path/to/arr-mcp/src/index.ts"],
      "env": {
        "SONARR_URL": "http://localhost:8989",
        "SONARR_API_KEY": "your-api-key"
      }
    }
  }
}
```

### With Claude Desktop

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "arr-mcp": {
      "command": "bun",
      "args": ["run", "/path/to/arr-mcp/src/index.ts"],
      "env": {
        "SONARR_URL": "http://localhost:8989",
        "SONARR_API_KEY": "your-api-key"
      }
    }
  }
}
```

### Standalone (stdio)

```bash
SONARR_URL=http://localhost:8989 SONARR_API_KEY=your-key bun run src/index.ts
```

### HTTP transport

```bash
SONARR_URL=http://localhost:8989 SONARR_API_KEY=your-key bun run src/server/http-server.ts
```

## Available Tools

### Sonarr

#### Series Management
| Tool | Description |
|------|-------------|
| `sonarr_get_series` | List all series or get one by ID |
| `sonarr_lookup_series` | Search for new series (searches TheTVDB) |
| `sonarr_add_series` | Add a new series |
| `sonarr_update_series` | Update series settings |
| `sonarr_delete_series` | Delete a series |

#### Episode Management
| Tool | Description |
|------|-------------|
| `sonarr_get_episodes` | Get episodes for a series/season |
| `sonarr_get_episode` | Get a single episode by ID |
| `sonarr_set_episode_monitored` | Set monitored status for episodes |

#### Activity
| Tool | Description |
|------|-------------|
| `sonarr_get_calendar` | Get upcoming episodes |
| `sonarr_get_queue` | Get download queue |
| `sonarr_remove_from_queue` | Remove item from queue |
| `sonarr_get_history` | Get download/import history |
| `sonarr_get_wanted_missing` | Get missing episodes |

#### Commands
| Tool | Description |
|------|-------------|
| `sonarr_execute_command` | Run a command (search, refresh, RSS sync, etc.) |
| `sonarr_get_command_status` | Check command progress |

#### System
| Tool | Description |
|------|-------------|
| `sonarr_get_system_status` | System info (version, OS, etc.) |
| `sonarr_get_health` | Health check warnings/errors |
| `sonarr_get_root_folders` | Available root folders |
| `sonarr_get_quality_profiles` | Available quality profiles |
| `sonarr_get_tags` | All tags |

## Project Structure

```
src/
  config.ts              # Environment variable configuration
  arr-client.ts          # Base HTTP client (shared by all *arr apps)
  sonarr/
    types.ts             # TypeScript types (from Sonarr source code)
    client.ts            # Sonarr API v3 client
    tools.ts             # MCP tool registration
  server/
    server.ts            # Server setup
    http-server.ts       # HTTP transport entry point
  index.ts               # stdio transport entry point
```

The architecture is modular - each *arr application gets its own directory with types, client, and tools. The base `arr-client.ts` handles the shared HTTP/auth logic since all *arr apps use the same REST API pattern and `X-Api-Key` authentication.

## Development

```bash
# Dev mode with auto-reload (stdio)
bun run dev

# Dev mode with auto-reload (HTTP)
bun run dev:http

# Type check
npx tsc --noEmit

# Build
bun run build
```

## API Source

All types and endpoints are derived from the actual *arr application source code, not documentation:

- Sonarr: [github.com/Sonarr/Sonarr](https://github.com/Sonarr/Sonarr) (`src/Sonarr.Api.V3/`)

## License

MIT
