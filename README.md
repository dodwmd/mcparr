# arr-mcp

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server for the *arr application stack. Lets AI assistants interact with your Sonarr, Radarr, and other *arr applications.

## Supported Applications

| Application | Status | Description |
|-------------|--------|-------------|
| **Sonarr**  | Working | TV show management |
| **Radarr**  | Working | Movie management |
| **Lidarr**  | Working | Music management |
| **Readarr** | Working | Book management |
| **Prowlarr**| Working | Indexer management |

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
| `RADARR_URL` | Radarr base URL | `http://localhost:7878` |
| `RADARR_API_KEY` | Radarr API key | `abcdef1234567890` |
| `LIDARR_URL` | Lidarr base URL | `http://localhost:8686` |
| `LIDARR_API_KEY` | Lidarr API key | `abcdef1234567890` |
| `READARR_URL` | Readarr base URL | `http://localhost:8787` |
| `READARR_API_KEY` | Readarr API key | `abcdef1234567890` |
| `PROWLARR_URL` | Prowlarr base URL | `http://localhost:9696` |
| `PROWLARR_API_KEY` | Prowlarr API key | `abcdef1234567890` |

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
        "SONARR_API_KEY": "your-api-key",
        "RADARR_URL": "http://localhost:7878",
        "RADARR_API_KEY": "your-api-key"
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
        "SONARR_API_KEY": "your-api-key",
        "RADARR_URL": "http://localhost:7878",
        "RADARR_API_KEY": "your-api-key"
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

### Radarr

#### Movie Management
| Tool | Description |
|------|-------------|
| `radarr_get_movies` | List all movies or get one by ID |
| `radarr_lookup_movie` | Search for movies (searches TMDB) |
| `radarr_add_movie` | Add a new movie |
| `radarr_update_movie` | Update movie settings |
| `radarr_delete_movie` | Delete a movie |

#### Activity
| Tool | Description |
|------|-------------|
| `radarr_get_calendar` | Get upcoming movies |
| `radarr_get_queue` | Get download queue |
| `radarr_remove_from_queue` | Remove item from queue |
| `radarr_get_history` | Get download/import history |
| `radarr_get_wanted_missing` | Get movies missing files |

#### Commands
| Tool | Description |
|------|-------------|
| `radarr_execute_command` | Run a command (search, refresh, RSS sync, etc.) |
| `radarr_get_command_status` | Check command progress |

#### System
| Tool | Description |
|------|-------------|
| `radarr_get_system_status` | System info |
| `radarr_get_health` | Health check warnings/errors |
| `radarr_get_root_folders` | Available root folders |
| `radarr_get_quality_profiles` | Available quality profiles |
| `radarr_get_tags` | All tags |

### Lidarr

#### Artist Management
| Tool | Description |
|------|-------------|
| `lidarr_get_artists` | List all artists or get one by ID |
| `lidarr_lookup_artist` | Search for artists |
| `lidarr_add_artist` | Add a new artist |
| `lidarr_update_artist` | Update artist settings |
| `lidarr_delete_artist` | Delete an artist |

#### Album Management
| Tool | Description |
|------|-------------|
| `lidarr_get_albums` | Get albums (optionally by artist) |
| `lidarr_lookup_album` | Search for albums |

#### Activity
| Tool | Description |
|------|-------------|
| `lidarr_get_calendar` | Get upcoming albums |
| `lidarr_get_queue` | Get download queue |
| `lidarr_remove_from_queue` | Remove item from queue |
| `lidarr_get_history` | Get download/import history |
| `lidarr_get_wanted_missing` | Get missing albums |

#### Commands
| Tool | Description |
|------|-------------|
| `lidarr_execute_command` | Run a command (search, refresh, RSS sync, etc.) |
| `lidarr_get_command_status` | Check command progress |

#### System
| Tool | Description |
|------|-------------|
| `lidarr_get_system_status` | System info |
| `lidarr_get_health` | Health check warnings/errors |
| `lidarr_get_root_folders` | Available root folders |
| `lidarr_get_quality_profiles` | Available quality profiles |
| `lidarr_get_metadata_profiles` | Available metadata profiles |
| `lidarr_get_tags` | All tags |

### Readarr

#### Author Management
| Tool | Description |
|------|-------------|
| `readarr_get_authors` | List all authors or get one by ID |
| `readarr_lookup_author` | Search for authors |
| `readarr_add_author` | Add a new author |
| `readarr_update_author` | Update author settings |
| `readarr_delete_author` | Delete an author |

#### Book Management
| Tool | Description |
|------|-------------|
| `readarr_get_books` | Get books (optionally by author) |
| `readarr_lookup_book` | Search for books |

#### Activity
| Tool | Description |
|------|-------------|
| `readarr_get_calendar` | Get upcoming books |
| `readarr_get_queue` | Get download queue |
| `readarr_remove_from_queue` | Remove item from queue |
| `readarr_get_history` | Get download/import history |
| `readarr_get_wanted_missing` | Get missing books |

#### Commands
| Tool | Description |
|------|-------------|
| `readarr_execute_command` | Run a command (search, refresh, RSS sync, etc.) |
| `readarr_get_command_status` | Check command progress |

#### System
| Tool | Description |
|------|-------------|
| `readarr_get_system_status` | System info |
| `readarr_get_health` | Health check warnings/errors |
| `readarr_get_root_folders` | Available root folders |
| `readarr_get_quality_profiles` | Available quality profiles |
| `readarr_get_metadata_profiles` | Available metadata profiles |
| `readarr_get_tags` | All tags |

### Prowlarr

#### Indexer Management
| Tool | Description |
|------|-------------|
| `prowlarr_get_indexers` | List all indexers or get one by ID |
| `prowlarr_add_indexer` | Add a new indexer |
| `prowlarr_update_indexer` | Update indexer settings |
| `prowlarr_delete_indexer` | Delete an indexer |

#### Search
| Tool | Description |
|------|-------------|
| `prowlarr_search` | Search across indexers |

#### Status & Stats
| Tool | Description |
|------|-------------|
| `prowlarr_get_indexer_status` | Get disabled indexer statuses |
| `prowlarr_get_indexer_stats` | Get indexer query/grab statistics |
| `prowlarr_get_app_profiles` | Get app sync profiles |
| `prowlarr_get_history` | Get indexer history |

#### Commands
| Tool | Description |
|------|-------------|
| `prowlarr_execute_command` | Run a command (sync, RSS sync, backup) |
| `prowlarr_get_command_status` | Check command progress |

#### System
| Tool | Description |
|------|-------------|
| `prowlarr_get_system_status` | System info |
| `prowlarr_get_health` | Health check warnings/errors |
| `prowlarr_get_tags` | All tags |

## Project Structure

```
src/
  config.ts              # Environment variable configuration
  arr-client.ts          # Base HTTP client (shared by all *arr apps)
  sonarr/
    types.ts             # TypeScript types (from Sonarr source code)
    client.ts            # Sonarr API v3 client
    tools.ts             # MCP tool registration
  radarr/
    types.ts             # TypeScript types (from Radarr source code)
    client.ts            # Radarr API v3 client
    tools.ts             # MCP tool registration
  lidarr/
    types.ts             # TypeScript types (from Lidarr source code)
    client.ts            # Lidarr API v1 client
    tools.ts             # MCP tool registration
  readarr/
    types.ts             # TypeScript types (from Readarr source code)
    client.ts            # Readarr API v1 client
    tools.ts             # MCP tool registration
  prowlarr/
    types.ts             # TypeScript types (from Prowlarr source code)
    client.ts            # Prowlarr API v1 client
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
- Radarr: [github.com/Radarr/Radarr](https://github.com/Radarr/Radarr) (`src/Radarr.Api.V3/`)
- Lidarr: [github.com/Lidarr/Lidarr](https://github.com/Lidarr/Lidarr) (`src/Lidarr.Api.V1/`)
- Readarr: [github.com/Readarr/Readarr](https://github.com/Readarr/Readarr) (`src/Readarr.Api.V1/`)
- Prowlarr: [github.com/Prowlarr/Prowlarr](https://github.com/Prowlarr/Prowlarr) (`src/Prowlarr.Api.V1/`)

## License

MIT
