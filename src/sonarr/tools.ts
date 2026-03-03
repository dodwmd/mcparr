// Sonarr MCP tool registration.
// Each tool maps to one or more Sonarr API v3 endpoints.
// Tool names are prefixed with "sonarr_" to avoid collisions when other *arr apps are added.

import { FastMCP } from "fastmcp";
import { z } from "zod";
import { SonarrClient } from "./client.js";
import type { ArrAppConfig } from "../config.js";

export function registerSonarrTools(server: FastMCP, config: ArrAppConfig) {
  const client = new SonarrClient(config);

  // ============================================================
  // Series Management
  // ============================================================

  // Source: SeriesController.cs - AllSeries(), GetResourceByIdWithErrorHandler()
  server.addTool({
    name: "sonarr_get_series",
    description: "Get all series from Sonarr, or a specific series by ID. Returns title, status, path, statistics, and more.",
    parameters: z.object({
      seriesId: z.number().optional().describe("Optional series ID to get a specific series"),
    }),
    execute: async (params) => {
      if (params.seriesId) {
        const series = await client.getSeriesById(params.seriesId);
        return JSON.stringify(series, null, 2);
      }
      const series = await client.getSeries();
      return JSON.stringify(series, null, 2);
    },
  });

  // Source: SeriesLookupController.cs - Search()
  server.addTool({
    name: "sonarr_lookup_series",
    description: "Search for new series to add to Sonarr. Searches TheTVDB by term.",
    parameters: z.object({
      term: z.string().describe("Search term (series name, TVDB ID with 'tvdb:' prefix, or IMDB ID with 'imdb:' prefix)"),
    }),
    execute: async (params) => {
      const results = await client.lookupSeries(params.term);
      return JSON.stringify(results, null, 2);
    },
  });

  // Source: SeriesController.cs - AddSeries()
  // Required fields from PostValidator: title, tvdbId (>0), path or rootFolderPath, qualityProfileId
  server.addTool({
    name: "sonarr_add_series",
    description: "Add a new series to Sonarr. Requires tvdbId (use sonarr_lookup_series to find it), rootFolderPath, and qualityProfileId (use sonarr_get_quality_profiles to list them).",
    parameters: z.object({
      title: z.string().describe("Series title"),
      tvdbId: z.number().describe("TVDB ID of the series"),
      qualityProfileId: z.number().describe("Quality profile ID to use"),
      rootFolderPath: z.string().describe("Root folder path (use sonarr_get_root_folders to list them)"),
      monitored: z.boolean().optional().default(true).describe("Whether to monitor the series"),
      seasonFolder: z.boolean().optional().default(true).describe("Whether to use season folders"),
      seriesType: z.enum(["standard", "daily", "anime"]).optional().default("standard").describe("Series type"),
      tags: z.array(z.number()).optional().describe("Tag IDs to apply"),
      searchForMissingEpisodes: z.boolean().optional().default(false).describe("Search for missing episodes after adding"),
    }),
    execute: async (params) => {
      const series = await client.addSeries({
        title: params.title,
        tvdbId: params.tvdbId,
        qualityProfileId: params.qualityProfileId,
        rootFolderPath: params.rootFolderPath,
        monitored: params.monitored,
        seasonFolder: params.seasonFolder,
        seriesType: params.seriesType,
        tags: params.tags,
        addOptions: {
          searchForMissingEpisodes: params.searchForMissingEpisodes,
        },
      });
      return JSON.stringify(series, null, 2);
    },
  });

  // Source: SeriesController.cs - UpdateSeries()
  server.addTool({
    name: "sonarr_update_series",
    description: "Update an existing series in Sonarr. Pass the series ID and any fields to update.",
    parameters: z.object({
      id: z.number().describe("Series ID"),
      monitored: z.boolean().optional().describe("Whether the series is monitored"),
      seriesType: z.enum(["standard", "daily", "anime"]).optional().describe("Series type"),
      qualityProfileId: z.number().optional().describe("Quality profile ID"),
      path: z.string().optional().describe("Series path on disk"),
      seasonFolder: z.boolean().optional().describe("Whether to use season folders"),
      tags: z.array(z.number()).optional().describe("Tag IDs"),
      moveFiles: z.boolean().optional().default(false).describe("Move files if path changed"),
    }),
    execute: async (params) => {
      // Fetch existing series first so we send the full object back
      // Source: SeriesController.cs expects full SeriesResource in PUT body
      const existing = await client.getSeriesById(params.id);
      const updated = {
        ...existing,
        ...(params.monitored !== undefined && { monitored: params.monitored }),
        ...(params.seriesType !== undefined && { seriesType: params.seriesType }),
        ...(params.qualityProfileId !== undefined && { qualityProfileId: params.qualityProfileId }),
        ...(params.path !== undefined && { path: params.path }),
        ...(params.seasonFolder !== undefined && { seasonFolder: params.seasonFolder }),
        ...(params.tags !== undefined && { tags: params.tags }),
      };
      const result = await client.updateSeries(updated, params.moveFiles);
      return JSON.stringify(result, null, 2);
    },
  });

  // Source: SeriesController.cs - DeleteSeries()
  server.addTool({
    name: "sonarr_delete_series",
    description: "Delete a series from Sonarr. Optionally delete files from disk.",
    parameters: z.object({
      id: z.number().describe("Series ID to delete"),
      deleteFiles: z.boolean().optional().default(false).describe("Also delete files from disk"),
      addImportListExclusion: z.boolean().optional().default(false).describe("Add to import list exclusion to prevent re-adding"),
    }),
    execute: async (params) => {
      await client.deleteSeries(params.id, params.deleteFiles, params.addImportListExclusion);
      return `Series ${params.id} deleted successfully.`;
    },
  });

  // ============================================================
  // Episode Management
  // ============================================================

  // Source: EpisodeController.cs - GetEpisodes()
  server.addTool({
    name: "sonarr_get_episodes",
    description: "Get episodes for a series, optionally filtered by season number.",
    parameters: z.object({
      seriesId: z.number().describe("Series ID"),
      seasonNumber: z.number().optional().describe("Optional season number to filter by"),
    }),
    execute: async (params) => {
      const episodes = await client.getEpisodes(params.seriesId, params.seasonNumber);
      return JSON.stringify(episodes, null, 2);
    },
  });

  // Source: EpisodeController.cs - GetResourceByIdWithErrorHandler (inherited)
  server.addTool({
    name: "sonarr_get_episode",
    description: "Get a specific episode by ID.",
    parameters: z.object({
      episodeId: z.number().describe("Episode ID"),
    }),
    execute: async (params) => {
      const episode = await client.getEpisodeById(params.episodeId);
      return JSON.stringify(episode, null, 2);
    },
  });

  // Source: EpisodeController.cs - SetEpisodeMonitored(), SetEpisodesMonitored()
  server.addTool({
    name: "sonarr_set_episode_monitored",
    description: "Set the monitored status of one or more episodes.",
    parameters: z.object({
      episodeIds: z.array(z.number()).describe("Episode ID(s) to update"),
      monitored: z.boolean().describe("Whether the episode(s) should be monitored"),
    }),
    execute: async (params) => {
      if (params.episodeIds.length === 1) {
        const episode = await client.setEpisodeMonitored(params.episodeIds[0], params.monitored);
        return JSON.stringify(episode, null, 2);
      }
      const episodes = await client.setEpisodesMonitored(params.episodeIds, params.monitored);
      return JSON.stringify(episodes, null, 2);
    },
  });

  // ============================================================
  // Activity
  // ============================================================

  // Source: CalendarController.cs - GetCalendar()
  server.addTool({
    name: "sonarr_get_calendar",
    description: "Get upcoming episodes within a date range. Defaults to today through 7 days from now.",
    parameters: z.object({
      start: z.string().optional().describe("Start date (ISO 8601 format, e.g. 2024-01-01). Defaults to today."),
      end: z.string().optional().describe("End date (ISO 8601 format). Defaults to 7 days from start."),
      unmonitored: z.boolean().optional().default(false).describe("Include unmonitored episodes"),
    }),
    execute: async (params) => {
      const start = params.start || new Date().toISOString().split("T")[0];
      const endDate = params.end || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const episodes = await client.getCalendar({
        start,
        end: endDate,
        unmonitored: params.unmonitored,
        includeSeries: true,
      });
      return JSON.stringify(episodes, null, 2);
    },
  });

  // Source: QueueController.cs - GetQueue()
  server.addTool({
    name: "sonarr_get_queue",
    description: "Get the current download queue in Sonarr. Shows active downloads and their progress.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page (max 100)"),
    }),
    execute: async (params) => {
      const queue = await client.getQueue({
        page: params.page,
        pageSize: params.pageSize,
        includeSeries: true,
        includeEpisode: true,
      });
      return JSON.stringify(queue, null, 2);
    },
  });

  // Source: QueueController.cs - RemoveAction()
  server.addTool({
    name: "sonarr_remove_from_queue",
    description: "Remove an item from the download queue.",
    parameters: z.object({
      id: z.number().describe("Queue item ID"),
      removeFromClient: z.boolean().optional().default(true).describe("Remove from download client too"),
      blocklist: z.boolean().optional().default(false).describe("Add release to blocklist"),
      skipRedownload: z.boolean().optional().default(false).describe("Skip automatic re-download"),
    }),
    execute: async (params) => {
      await client.removeFromQueue(params.id, {
        removeFromClient: params.removeFromClient,
        blocklist: params.blocklist,
        skipRedownload: params.skipRedownload,
      });
      return `Queue item ${params.id} removed.`;
    },
  });

  // Source: HistoryController.cs - GetHistory()
  server.addTool({
    name: "sonarr_get_history",
    description: "Get Sonarr download/import history. Sorted by date descending.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
      episodeId: z.number().optional().describe("Filter by episode ID"),
    }),
    execute: async (params) => {
      const history = await client.getHistory({
        page: params.page,
        pageSize: params.pageSize,
        episodeId: params.episodeId,
      });
      return JSON.stringify(history, null, 2);
    },
  });

  // Source: MissingController.cs - GetMissingEpisodes()
  server.addTool({
    name: "sonarr_get_wanted_missing",
    description: "Get episodes that are wanted but missing (not downloaded yet).",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
    }),
    execute: async (params) => {
      const missing = await client.getWantedMissing({
        page: params.page,
        pageSize: params.pageSize,
        includeSeries: true,
      });
      return JSON.stringify(missing, null, 2);
    },
  });

  // ============================================================
  // Commands
  // ============================================================

  // Source: CommandController.cs - StartCommand()
  // Available command names from Sonarr source (NzbDrone.Core.Tv.Commands/):
  //   RefreshSeries, RescanSeries, EpisodeSearch, SeasonSearch, SeriesSearch,
  //   RssSync, RenameFiles, RenameSeries, Backup, MissingEpisodeSearch,
  //   CutoffUnmetEpisodeSearch
  server.addTool({
    name: "sonarr_execute_command",
    description: `Execute a Sonarr command. Available commands:
- RefreshSeries: Refresh series info (optional seriesId)
- RescanSeries: Rescan series files (optional seriesId)
- EpisodeSearch: Search for specific episodes (requires episodeIds array)
- SeasonSearch: Search for a full season (requires seriesId, seasonNumber)
- SeriesSearch: Search for all episodes of a series (requires seriesId)
- RssSync: Perform an RSS sync
- MissingEpisodeSearch: Search for all missing episodes
- CutoffUnmetEpisodeSearch: Search for cutoff unmet episodes
- RenameFiles: Rename episode files (requires seriesId, files array)
- RenameSeries: Rename series folders (requires seriesIds array)
- Backup: Trigger a backup`,
    parameters: z.object({
      name: z.string().describe("Command name (e.g. 'SeriesSearch', 'RssSync', 'MissingEpisodeSearch')"),
      seriesId: z.number().optional().describe("Series ID (for RefreshSeries, RescanSeries, SeriesSearch, SeasonSearch, RenameFiles)"),
      seasonNumber: z.number().optional().describe("Season number (for SeasonSearch)"),
      episodeIds: z.array(z.number()).optional().describe("Episode IDs (for EpisodeSearch)"),
    }),
    execute: async (params) => {
      const commandParams: Record<string, unknown> = {};
      if (params.seriesId !== undefined) commandParams.seriesId = params.seriesId;
      if (params.seasonNumber !== undefined) commandParams.seasonNumber = params.seasonNumber;
      if (params.episodeIds !== undefined) commandParams.episodeIds = params.episodeIds;

      const command = await client.executeCommand(params.name, commandParams);
      return JSON.stringify(command, null, 2);
    },
  });

  // Source: CommandController.cs - GetResourceById()
  server.addTool({
    name: "sonarr_get_command_status",
    description: "Get the status of a previously executed command. Returns status (queued/started/completed/failed), progress, and timing.",
    parameters: z.object({
      commandId: z.number().describe("Command ID (returned by sonarr_execute_command)"),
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
    name: "sonarr_get_system_status",
    description: "Get Sonarr system status including version, OS, runtime, and paths.",
    parameters: z.object({}),
    execute: async () => {
      const status = await client.getSystemStatus();
      return JSON.stringify(status, null, 2);
    },
  });

  // Source: HealthController.cs - GetHealth()
  server.addTool({
    name: "sonarr_get_health",
    description: "Get Sonarr health check results. Returns any warnings or errors about the system configuration.",
    parameters: z.object({}),
    execute: async () => {
      const health = await client.getHealth();
      if (health.length === 0) {
        return "No health issues detected.";
      }
      return JSON.stringify(health, null, 2);
    },
  });

  // Source: RootFolderController.cs
  server.addTool({
    name: "sonarr_get_root_folders",
    description: "Get configured root folders in Sonarr. Shows path, free space, and accessibility. Needed when adding a new series.",
    parameters: z.object({}),
    execute: async () => {
      const folders = await client.getRootFolders();
      return JSON.stringify(folders, null, 2);
    },
  });

  // Source: QualityProfileController.cs
  server.addTool({
    name: "sonarr_get_quality_profiles",
    description: "Get available quality profiles in Sonarr. Needed when adding a new series.",
    parameters: z.object({}),
    execute: async () => {
      const profiles = await client.getQualityProfiles();
      return JSON.stringify(profiles, null, 2);
    },
  });

  // Source: TagController.cs
  server.addTool({
    name: "sonarr_get_tags",
    description: "Get all tags configured in Sonarr.",
    parameters: z.object({}),
    execute: async () => {
      const tags = await client.getTags();
      return JSON.stringify(tags, null, 2);
    },
  });
}
