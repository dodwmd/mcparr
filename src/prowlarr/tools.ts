// Prowlarr MCP tool registration.
// Each tool maps to one or more Prowlarr API v1 endpoints.
// Tool names are prefixed with "prowlarr_" to avoid collisions with other *arr apps.

import { FastMCP } from "fastmcp";
import { z } from "zod";
import { ProwlarrClient } from "./client.js";
import type { ArrAppConfig } from "../config.js";

export function registerProwlarrTools(server: FastMCP, config: ArrAppConfig) {
  const client = new ProwlarrClient(config);

  // ============================================================
  // Indexer Management
  // ============================================================

  // Source: IndexerController.cs - GetAll(), GetResourceById()
  server.addTool({
    name: "prowlarr_get_indexers",
    description: "Get all indexers from Prowlarr, or a specific indexer by ID. Returns name, URLs, capabilities, status, and more.",
    parameters: z.object({
      indexerId: z.number().optional().describe("Optional indexer ID to get a specific indexer"),
    }),
    execute: async (params) => {
      if (params.indexerId) {
        const indexer = await client.getIndexerById(params.indexerId);
        return JSON.stringify(indexer, null, 2);
      }
      const indexers = await client.getIndexers();
      return JSON.stringify(indexers, null, 2);
    },
  });

  // Source: IndexerController.cs - CreateProvider (inherited from ProviderControllerBase)
  server.addTool({
    name: "prowlarr_add_indexer",
    description: "Add a new indexer to Prowlarr. Requires the full indexer configuration including name, implementation, fields, and appProfileId.",
    parameters: z.object({
      name: z.string().describe("Indexer name"),
      implementation: z.string().describe("Indexer implementation class name (e.g. 'Cardigann', 'Newznab')"),
      configContract: z.string().describe("Config contract name matching the implementation"),
      appProfileId: z.number().describe("App sync profile ID (use prowlarr_get_app_profiles to list them)"),
      enable: z.boolean().optional().default(true).describe("Whether the indexer is enabled"),
      redirect: z.boolean().optional().default(false).describe("Whether to redirect downloads through Prowlarr"),
      priority: z.number().optional().default(25).describe("Indexer priority (1-50)"),
      fields: z.array(z.object({
        name: z.string(),
        value: z.unknown(),
      })).optional().describe("Indexer-specific configuration fields"),
      tags: z.array(z.number()).optional().describe("Tag IDs to apply"),
    }),
    execute: async (params) => {
      const indexer = await client.addIndexer({
        name: params.name,
        implementation: params.implementation,
        configContract: params.configContract,
        appProfileId: params.appProfileId,
        enable: params.enable,
        redirect: params.redirect,
        priority: params.priority,
        fields: params.fields as any,
        tags: params.tags ?? [],
      });
      return JSON.stringify(indexer, null, 2);
    },
  });

  // Source: IndexerController.cs - UpdateProvider (inherited from ProviderControllerBase)
  server.addTool({
    name: "prowlarr_update_indexer",
    description: "Update an existing indexer in Prowlarr. Pass the indexer ID and any fields to update.",
    parameters: z.object({
      id: z.number().describe("Indexer ID"),
      enable: z.boolean().optional().describe("Whether the indexer is enabled"),
      redirect: z.boolean().optional().describe("Whether to redirect downloads through Prowlarr"),
      priority: z.number().optional().describe("Indexer priority (1-50)"),
      appProfileId: z.number().optional().describe("App sync profile ID"),
      tags: z.array(z.number()).optional().describe("Tag IDs"),
    }),
    execute: async (params) => {
      // Fetch existing indexer first so we send the full object back
      // Source: ProviderControllerBase expects full resource in PUT body
      const existing = await client.getIndexerById(params.id);
      const updated = {
        ...existing,
        ...(params.enable !== undefined && { enable: params.enable }),
        ...(params.redirect !== undefined && { redirect: params.redirect }),
        ...(params.priority !== undefined && { priority: params.priority }),
        ...(params.appProfileId !== undefined && { appProfileId: params.appProfileId }),
        ...(params.tags !== undefined && { tags: params.tags }),
      };
      const result = await client.updateIndexer(updated);
      return JSON.stringify(result, null, 2);
    },
  });

  // Source: IndexerController.cs - DeleteProvider (inherited from ProviderControllerBase)
  server.addTool({
    name: "prowlarr_delete_indexer",
    description: "Delete an indexer from Prowlarr.",
    parameters: z.object({
      id: z.number().describe("Indexer ID to delete"),
    }),
    execute: async (params) => {
      await client.deleteIndexer(params.id);
      return `Indexer ${params.id} deleted successfully.`;
    },
  });

  // ============================================================
  // Search
  // ============================================================

  // Source: SearchController.cs - GetAll()
  server.addTool({
    name: "prowlarr_search",
    description: "Search for releases across Prowlarr indexers. Returns results from all enabled indexers or specific ones.",
    parameters: z.object({
      query: z.string().optional().describe("Search query string"),
      type: z.string().optional().default("search").describe("Search type (e.g. 'search', 'tvsearch', 'moviesearch', 'musicsearch', 'booksearch')"),
      indexerIds: z.array(z.number()).optional().describe("Specific indexer IDs to search (omit for all enabled indexers)"),
      categories: z.array(z.number()).optional().describe("Category IDs to filter results"),
      limit: z.number().optional().describe("Max results per indexer"),
      offset: z.number().optional().describe("Result offset for pagination"),
    }),
    execute: async (params) => {
      const results = await client.search({
        query: params.query,
        type: params.type,
        indexerIds: params.indexerIds,
        categories: params.categories,
        limit: params.limit,
        offset: params.offset,
      });
      return JSON.stringify(results, null, 2);
    },
  });

  // ============================================================
  // Indexer Status & Stats
  // ============================================================

  // Source: IndexerStatusController.cs - GetAll()
  server.addTool({
    name: "prowlarr_get_indexer_status",
    description: "Get indexer status information. Shows which indexers are currently disabled and when they will be re-enabled.",
    parameters: z.object({}),
    execute: async () => {
      const statuses = await client.getIndexerStatuses();
      if (statuses.length === 0) {
        return "All indexers are currently active (none disabled).";
      }
      return JSON.stringify(statuses, null, 2);
    },
  });

  // Source: IndexerStatsController.cs - GetAll()
  server.addTool({
    name: "prowlarr_get_indexer_stats",
    description: "Get indexer statistics including query counts, grab counts, and response times. Optionally filter by date range, indexer IDs, or protocols.",
    parameters: z.object({
      startDate: z.string().optional().describe("Start date (ISO 8601 format)"),
      endDate: z.string().optional().describe("End date (ISO 8601 format)"),
    }),
    execute: async (params) => {
      const stats = await client.getIndexerStats({
        startDate: params.startDate,
        endDate: params.endDate,
      });
      return JSON.stringify(stats, null, 2);
    },
  });

  // ============================================================
  // App Profiles
  // ============================================================

  // Source: AppProfileController.cs - GetAll()
  server.addTool({
    name: "prowlarr_get_app_profiles",
    description: "Get available app sync profiles in Prowlarr. Shows RSS, automatic search, and interactive search settings. Needed when adding indexers.",
    parameters: z.object({}),
    execute: async () => {
      const profiles = await client.getAppProfiles();
      return JSON.stringify(profiles, null, 2);
    },
  });

  // ============================================================
  // History
  // ============================================================

  // Source: HistoryController.cs - GetHistory()
  server.addTool({
    name: "prowlarr_get_history",
    description: "Get Prowlarr indexer query/grab history. Sorted by date descending.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
      successful: z.boolean().optional().describe("Filter by successful status"),
    }),
    execute: async (params) => {
      const history = await client.getHistory({
        page: params.page,
        pageSize: params.pageSize,
        successful: params.successful,
      });
      return JSON.stringify(history, null, 2);
    },
  });

  // ============================================================
  // Commands
  // ============================================================

  // Source: CommandController.cs - StartCommand()
  // Available commands from Prowlarr source:
  //   ApplicationIndexerSync: Sync indexers to applications
  //   IndexerRssSync: Perform an RSS sync of all indexers
  //   IndexerSearch: Trigger a search
  server.addTool({
    name: "prowlarr_execute_command",
    description: `Execute a Prowlarr command. Available commands:
- ApplicationIndexerSync: Sync indexers to connected applications
- IndexerRssSync: Perform an RSS sync across all indexers
- Backup: Trigger a backup`,
    parameters: z.object({
      name: z.string().describe("Command name (e.g. 'ApplicationIndexerSync', 'IndexerRssSync', 'Backup')"),
    }),
    execute: async (params) => {
      const command = await client.executeCommand(params.name);
      return JSON.stringify(command, null, 2);
    },
  });

  // Source: CommandController.cs - GetResourceById()
  server.addTool({
    name: "prowlarr_get_command_status",
    description: "Get the status of a previously executed command. Returns status (queued/started/completed/failed), progress, and timing.",
    parameters: z.object({
      commandId: z.number().describe("Command ID (returned by prowlarr_execute_command)"),
    }),
    execute: async (params) => {
      const command = await client.getCommandById(params.commandId);
      return JSON.stringify(command, null, 2);
    },
  });

  // ============================================================
  // System & Configuration
  // ============================================================

  // Source: SystemController.cs - GetStatus()
  server.addTool({
    name: "prowlarr_get_system_status",
    description: "Get Prowlarr system status including version, OS, runtime, and paths.",
    parameters: z.object({}),
    execute: async () => {
      const status = await client.getSystemStatus();
      return JSON.stringify(status, null, 2);
    },
  });

  // Source: HealthController.cs - GetHealth()
  server.addTool({
    name: "prowlarr_get_health",
    description: "Get Prowlarr health check results. Returns any warnings or errors about the system configuration.",
    parameters: z.object({}),
    execute: async () => {
      const health = await client.getHealth();
      if (health.length === 0) {
        return "No health issues detected.";
      }
      return JSON.stringify(health, null, 2);
    },
  });

  // Source: TagController.cs - GetAll()
  server.addTool({
    name: "prowlarr_get_tags",
    description: "Get all tags configured in Prowlarr.",
    parameters: z.object({}),
    execute: async () => {
      const tags = await client.getTags();
      return JSON.stringify(tags, null, 2);
    },
  });
}
