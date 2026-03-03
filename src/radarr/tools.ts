// Radarr MCP tool registration.
// Each tool maps to one or more Radarr API v3 endpoints.
// Tool names are prefixed with "radarr_" to avoid collisions when other *arr apps are added.

import { FastMCP } from "fastmcp";
import { z } from "zod";
import { RadarrClient } from "./client.js";
import type { ArrAppConfig } from "../config.js";

export function registerRadarrTools(server: FastMCP, config: ArrAppConfig) {
  const client = new RadarrClient(config);

  // ============================================================
  // Movie Management
  // ============================================================

  // Source: MovieController.cs - AllMovie(), GetResourceById()
  server.addTool({
    name: "radarr_get_movies",
    description: "Get all movies from Radarr, or a specific movie by ID. Returns title, status, path, statistics, and more.",
    parameters: z.object({
      movieId: z.number().optional().describe("Optional movie ID to get a specific movie"),
    }),
    execute: async (params) => {
      if (params.movieId) {
        const movie = await client.getMovieById(params.movieId);
        return JSON.stringify(movie, null, 2);
      }
      const movies = await client.getMovies();
      return JSON.stringify(movies, null, 2);
    },
  });

  // Source: MovieLookupController.cs - Search()
  server.addTool({
    name: "radarr_lookup_movie",
    description: "Search for new movies to add to Radarr. Searches TMDB by term.",
    parameters: z.object({
      term: z.string().describe("Search term (movie name, TMDB ID with 'tmdb:' prefix, or IMDB ID with 'imdb:' prefix)"),
    }),
    execute: async (params) => {
      const results = await client.lookupMovie(params.term);
      return JSON.stringify(results, null, 2);
    },
  });

  // Source: MovieController.cs - AddMovie()
  // Required fields from PostValidator: title (when tmdbId <= 0), tmdbId, path or rootFolderPath, qualityProfileId
  server.addTool({
    name: "radarr_add_movie",
    description: "Add a new movie to Radarr. Requires tmdbId (use radarr_lookup_movie to find it), rootFolderPath, and qualityProfileId (use radarr_get_quality_profiles to list them).",
    parameters: z.object({
      title: z.string().describe("Movie title"),
      tmdbId: z.number().describe("TMDB ID of the movie"),
      qualityProfileId: z.number().describe("Quality profile ID to use"),
      rootFolderPath: z.string().describe("Root folder path (use radarr_get_root_folders to list them)"),
      monitored: z.boolean().optional().default(true).describe("Whether to monitor the movie"),
      minimumAvailability: z.enum(["tba", "announced", "inCinemas", "released"]).optional().default("released").describe("Minimum availability before downloading"),
      tags: z.array(z.number()).optional().describe("Tag IDs to apply"),
      searchForMovie: z.boolean().optional().default(false).describe("Search for the movie after adding"),
    }),
    execute: async (params) => {
      const movie = await client.addMovie({
        title: params.title,
        tmdbId: params.tmdbId,
        qualityProfileId: params.qualityProfileId,
        rootFolderPath: params.rootFolderPath,
        monitored: params.monitored,
        minimumAvailability: params.minimumAvailability,
        tags: params.tags,
        addOptions: {
          searchForMovie: params.searchForMovie,
        },
      });
      return JSON.stringify(movie, null, 2);
    },
  });

  // Source: MovieController.cs - UpdateMovie()
  server.addTool({
    name: "radarr_update_movie",
    description: "Update an existing movie in Radarr. Pass the movie ID and any fields to update.",
    parameters: z.object({
      id: z.number().describe("Movie ID"),
      monitored: z.boolean().optional().describe("Whether the movie is monitored"),
      minimumAvailability: z.enum(["tba", "announced", "inCinemas", "released"]).optional().describe("Minimum availability before downloading"),
      qualityProfileId: z.number().optional().describe("Quality profile ID"),
      path: z.string().optional().describe("Movie path on disk"),
      tags: z.array(z.number()).optional().describe("Tag IDs"),
      moveFiles: z.boolean().optional().default(false).describe("Move files if path changed"),
    }),
    execute: async (params) => {
      // Fetch existing movie first so we send the full object back
      // Source: MovieController.cs expects full MovieResource in PUT body
      const existing = await client.getMovieById(params.id);
      const updated = {
        ...existing,
        ...(params.monitored !== undefined && { monitored: params.monitored }),
        ...(params.minimumAvailability !== undefined && { minimumAvailability: params.minimumAvailability }),
        ...(params.qualityProfileId !== undefined && { qualityProfileId: params.qualityProfileId }),
        ...(params.path !== undefined && { path: params.path }),
        ...(params.tags !== undefined && { tags: params.tags }),
      };
      const result = await client.updateMovie(updated, params.moveFiles);
      return JSON.stringify(result, null, 2);
    },
  });

  // Source: MovieController.cs - DeleteMovie()
  server.addTool({
    name: "radarr_delete_movie",
    description: "Delete a movie from Radarr. Optionally delete files from disk.",
    parameters: z.object({
      id: z.number().describe("Movie ID to delete"),
      deleteFiles: z.boolean().optional().default(false).describe("Also delete files from disk"),
      addImportExclusion: z.boolean().optional().default(false).describe("Add to import exclusion list to prevent re-adding"),
    }),
    execute: async (params) => {
      await client.deleteMovie(params.id, params.deleteFiles, params.addImportExclusion);
      return `Movie ${params.id} deleted successfully.`;
    },
  });

  // ============================================================
  // Activity
  // ============================================================

  // Source: CalendarController.cs - GetCalendar()
  server.addTool({
    name: "radarr_get_calendar",
    description: "Get upcoming movies within a date range. Defaults to today through 7 days from now.",
    parameters: z.object({
      start: z.string().optional().describe("Start date (ISO 8601 format, e.g. 2024-01-01). Defaults to today."),
      end: z.string().optional().describe("End date (ISO 8601 format). Defaults to 7 days from start."),
      unmonitored: z.boolean().optional().default(false).describe("Include unmonitored movies"),
    }),
    execute: async (params) => {
      const start = params.start || new Date().toISOString().split("T")[0];
      const endDate = params.end || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const movies = await client.getCalendar({
        start,
        end: endDate,
        unmonitored: params.unmonitored,
      });
      return JSON.stringify(movies, null, 2);
    },
  });

  // Source: QueueController.cs - GetQueue()
  server.addTool({
    name: "radarr_get_queue",
    description: "Get the current download queue in Radarr. Shows active downloads and their progress.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page (max 100)"),
    }),
    execute: async (params) => {
      const queue = await client.getQueue({
        page: params.page,
        pageSize: params.pageSize,
        includeMovie: true,
      });
      return JSON.stringify(queue, null, 2);
    },
  });

  // Source: QueueController.cs - RemoveAction()
  server.addTool({
    name: "radarr_remove_from_queue",
    description: "Remove an item from the download queue.",
    parameters: z.object({
      id: z.number().describe("Queue item ID"),
      removeFromClient: z.boolean().optional().default(true).describe("Remove from download client too"),
      blocklist: z.boolean().optional().default(false).describe("Add release to blocklist"),
      skipRedownload: z.boolean().optional().default(false).describe("Skip automatic re-download"),
      changeCategory: z.boolean().optional().default(false).describe("Change category in download client"),
    }),
    execute: async (params) => {
      await client.removeFromQueue(params.id, {
        removeFromClient: params.removeFromClient,
        blocklist: params.blocklist,
        skipRedownload: params.skipRedownload,
        changeCategory: params.changeCategory,
      });
      return `Queue item ${params.id} removed.`;
    },
  });

  // Source: HistoryController.cs - GetHistory()
  server.addTool({
    name: "radarr_get_history",
    description: "Get Radarr download/import history. Sorted by date descending.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
    }),
    execute: async (params) => {
      const history = await client.getHistory({
        page: params.page,
        pageSize: params.pageSize,
      });
      return JSON.stringify(history, null, 2);
    },
  });

  // Source: MissingController.cs - GetMissingMovies()
  server.addTool({
    name: "radarr_get_wanted_missing",
    description: "Get movies that are wanted but missing (not downloaded yet).",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
    }),
    execute: async (params) => {
      const missing = await client.getWantedMissing({
        page: params.page,
        pageSize: params.pageSize,
      });
      return JSON.stringify(missing, null, 2);
    },
  });

  // ============================================================
  // Commands
  // ============================================================

  // Source: CommandController.cs - StartCommand()
  // Available command names from Radarr source (NzbDrone.Core.Movies.Commands/):
  //   RefreshMovie, RescanMovie, MoviesSearch, RssSync, RenameFiles,
  //   RenameMovie, Backup, MissingMoviesSearch, CutoffUnmetMoviesSearch
  server.addTool({
    name: "radarr_execute_command",
    description: `Execute a Radarr command. Available commands:
- RefreshMovie: Refresh movie info (optional movieIds)
- RescanMovie: Rescan movie files (optional movieId)
- MoviesSearch: Search for specific movies (requires movieIds array)
- RssSync: Perform an RSS sync
- MissingMoviesSearch: Search for all missing movies
- CutoffUnmetMoviesSearch: Search for cutoff unmet movies
- RenameFiles: Rename movie files (requires movieId, files array)
- RenameMovie: Rename movie folders (requires movieIds array)
- Backup: Trigger a backup`,
    parameters: z.object({
      name: z.string().describe("Command name (e.g. 'MoviesSearch', 'RssSync', 'MissingMoviesSearch')"),
      movieIds: z.array(z.number()).optional().describe("Movie IDs (for RefreshMovie, MoviesSearch, RenameMovie)"),
      movieId: z.number().optional().describe("Movie ID (for RescanMovie, RenameFiles)"),
    }),
    execute: async (params) => {
      const commandParams: Record<string, unknown> = {};
      if (params.movieIds !== undefined) commandParams.movieIds = params.movieIds;
      if (params.movieId !== undefined) commandParams.movieId = params.movieId;

      const command = await client.executeCommand(params.name, commandParams);
      return JSON.stringify(command, null, 2);
    },
  });

  // Source: CommandController.cs - GetResourceById()
  server.addTool({
    name: "radarr_get_command_status",
    description: "Get the status of a previously executed command. Returns status (queued/started/completed/failed), progress, and timing.",
    parameters: z.object({
      commandId: z.number().describe("Command ID (returned by radarr_execute_command)"),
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
    name: "radarr_get_system_status",
    description: "Get Radarr system status including version, OS, runtime, and paths.",
    parameters: z.object({}),
    execute: async () => {
      const status = await client.getSystemStatus();
      return JSON.stringify(status, null, 2);
    },
  });

  // Source: HealthController.cs - GetHealth()
  server.addTool({
    name: "radarr_get_health",
    description: "Get Radarr health check results. Returns any warnings or errors about the system configuration.",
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
    name: "radarr_get_root_folders",
    description: "Get configured root folders in Radarr. Shows path, free space, and accessibility. Needed when adding a new movie.",
    parameters: z.object({}),
    execute: async () => {
      const folders = await client.getRootFolders();
      return JSON.stringify(folders, null, 2);
    },
  });

  // Source: QualityProfileController.cs
  server.addTool({
    name: "radarr_get_quality_profiles",
    description: "Get available quality profiles in Radarr. Needed when adding a new movie.",
    parameters: z.object({}),
    execute: async () => {
      const profiles = await client.getQualityProfiles();
      return JSON.stringify(profiles, null, 2);
    },
  });

  // Source: TagController.cs
  server.addTool({
    name: "radarr_get_tags",
    description: "Get all tags configured in Radarr.",
    parameters: z.object({}),
    execute: async () => {
      const tags = await client.getTags();
      return JSON.stringify(tags, null, 2);
    },
  });
}
