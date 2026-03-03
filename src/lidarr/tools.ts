// Lidarr MCP tool registration.
// Each tool maps to one or more Lidarr API v1 endpoints.
// Tool names are prefixed with "lidarr_" to avoid collisions with other *arr apps.

import { FastMCP } from "fastmcp";
import { z } from "zod";
import { LidarrClient } from "./client.js";
import type { ArrAppConfig } from "../config.js";

export function registerLidarrTools(server: FastMCP, config: ArrAppConfig) {
  const client = new LidarrClient(config);

  // ============================================================
  // Artist Management
  // ============================================================

  // Source: ArtistController.cs - AllArtists(), GetResourceById()
  server.addTool({
    name: "lidarr_get_artists",
    description: "Get all artists from Lidarr, or a specific artist by ID. Returns name, status, path, statistics, and more.",
    parameters: z.object({
      artistId: z.number().optional().describe("Optional artist ID to get a specific artist"),
    }),
    execute: async (params) => {
      if (params.artistId) {
        const artist = await client.getArtistById(params.artistId);
        return JSON.stringify(artist, null, 2);
      }
      const artists = await client.getArtists();
      return JSON.stringify(artists, null, 2);
    },
  });

  // Source: ArtistLookupController.cs - Search()
  server.addTool({
    name: "lidarr_lookup_artist",
    description: "Search for new artists to add to Lidarr. Searches MusicBrainz by term.",
    parameters: z.object({
      term: z.string().describe("Search term (artist name or MusicBrainz ID with 'lidarr:' prefix)"),
    }),
    execute: async (params) => {
      const results = await client.lookupArtist(params.term);
      return JSON.stringify(results, null, 2);
    },
  });

  // Source: ArtistController.cs - AddArtist()
  // Required fields from PostValidator: artistName, foreignArtistId, path or rootFolderPath, qualityProfileId, metadataProfileId
  server.addTool({
    name: "lidarr_add_artist",
    description: "Add a new artist to Lidarr. Requires foreignArtistId (use lidarr_lookup_artist to find it), rootFolderPath, qualityProfileId, and metadataProfileId.",
    parameters: z.object({
      artistName: z.string().describe("Artist name"),
      foreignArtistId: z.string().describe("MusicBrainz artist ID (use lidarr_lookup_artist to find it)"),
      qualityProfileId: z.number().describe("Quality profile ID (use lidarr_get_quality_profiles to list them)"),
      metadataProfileId: z.number().describe("Metadata profile ID (use lidarr_get_metadata_profiles to list them)"),
      rootFolderPath: z.string().describe("Root folder path (use lidarr_get_root_folders to list them)"),
      monitored: z.boolean().optional().default(true).describe("Whether to monitor the artist"),
      monitorNewItems: z.enum(["all", "none", "new"]).optional().default("all").describe("How to monitor new items"),
      tags: z.array(z.number()).optional().describe("Tag IDs to apply"),
      searchForMissingAlbums: z.boolean().optional().default(false).describe("Search for missing albums after adding"),
    }),
    execute: async (params) => {
      const artist = await client.addArtist({
        artistName: params.artistName,
        foreignArtistId: params.foreignArtistId,
        qualityProfileId: params.qualityProfileId,
        metadataProfileId: params.metadataProfileId,
        rootFolderPath: params.rootFolderPath,
        monitored: params.monitored,
        monitorNewItems: params.monitorNewItems,
        tags: params.tags,
        addOptions: {
          searchForMissingAlbums: params.searchForMissingAlbums,
        },
      });
      return JSON.stringify(artist, null, 2);
    },
  });

  // Source: ArtistController.cs - UpdateArtist()
  server.addTool({
    name: "lidarr_update_artist",
    description: "Update an existing artist in Lidarr. Pass the artist ID and any fields to update.",
    parameters: z.object({
      id: z.number().describe("Artist ID"),
      monitored: z.boolean().optional().describe("Whether the artist is monitored"),
      qualityProfileId: z.number().optional().describe("Quality profile ID"),
      metadataProfileId: z.number().optional().describe("Metadata profile ID"),
      path: z.string().optional().describe("Artist path on disk"),
      tags: z.array(z.number()).optional().describe("Tag IDs"),
      moveFiles: z.boolean().optional().default(false).describe("Move files if path changed"),
    }),
    execute: async (params) => {
      // Fetch existing artist first so we send the full object back
      // Source: ArtistController.cs expects full ArtistResource in PUT body
      const existing = await client.getArtistById(params.id);
      const updated = {
        ...existing,
        ...(params.monitored !== undefined && { monitored: params.monitored }),
        ...(params.qualityProfileId !== undefined && { qualityProfileId: params.qualityProfileId }),
        ...(params.metadataProfileId !== undefined && { metadataProfileId: params.metadataProfileId }),
        ...(params.path !== undefined && { path: params.path }),
        ...(params.tags !== undefined && { tags: params.tags }),
      };
      const result = await client.updateArtist(updated, params.moveFiles);
      return JSON.stringify(result, null, 2);
    },
  });

  // Source: ArtistController.cs - DeleteArtist()
  server.addTool({
    name: "lidarr_delete_artist",
    description: "Delete an artist from Lidarr. Optionally delete files from disk.",
    parameters: z.object({
      id: z.number().describe("Artist ID to delete"),
      deleteFiles: z.boolean().optional().default(false).describe("Also delete files from disk"),
      addImportListExclusion: z.boolean().optional().default(false).describe("Add to import list exclusion to prevent re-adding"),
    }),
    execute: async (params) => {
      await client.deleteArtist(params.id, params.deleteFiles, params.addImportListExclusion);
      return `Artist ${params.id} deleted successfully.`;
    },
  });

  // ============================================================
  // Album Management
  // ============================================================

  // Source: AlbumController.cs - GetAlbums()
  server.addTool({
    name: "lidarr_get_albums",
    description: "Get albums from Lidarr. Can filter by artist ID or get all albums.",
    parameters: z.object({
      artistId: z.number().optional().describe("Optional artist ID to filter albums by artist"),
      foreignAlbumId: z.string().optional().describe("Optional MusicBrainz album ID to find a specific album"),
    }),
    execute: async (params) => {
      const albums = await client.getAlbums(params.artistId, undefined, params.foreignAlbumId);
      return JSON.stringify(albums, null, 2);
    },
  });

  // Source: AlbumLookupController.cs - Search()
  server.addTool({
    name: "lidarr_lookup_album",
    description: "Search for new albums to add to Lidarr. Searches MusicBrainz by term.",
    parameters: z.object({
      term: z.string().describe("Search term (album name)"),
    }),
    execute: async (params) => {
      const results = await client.lookupAlbum(params.term);
      return JSON.stringify(results, null, 2);
    },
  });

  // ============================================================
  // Activity
  // ============================================================

  // Source: CalendarController.cs - GetCalendar()
  server.addTool({
    name: "lidarr_get_calendar",
    description: "Get upcoming album releases within a date range. Defaults to today through 7 days from now.",
    parameters: z.object({
      start: z.string().optional().describe("Start date (ISO 8601 format, e.g. 2024-01-01). Defaults to today."),
      end: z.string().optional().describe("End date (ISO 8601 format). Defaults to 7 days from start."),
      unmonitored: z.boolean().optional().default(false).describe("Include unmonitored albums"),
    }),
    execute: async (params) => {
      const start = params.start || new Date().toISOString().split("T")[0];
      const endDate = params.end || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const albums = await client.getCalendar({
        start,
        end: endDate,
        unmonitored: params.unmonitored,
        includeArtist: true,
      });
      return JSON.stringify(albums, null, 2);
    },
  });

  // Source: QueueController.cs - GetQueue()
  server.addTool({
    name: "lidarr_get_queue",
    description: "Get the current download queue in Lidarr. Shows active downloads and their progress.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page (max 100)"),
    }),
    execute: async (params) => {
      const queue = await client.getQueue({
        page: params.page,
        pageSize: params.pageSize,
        includeArtist: true,
        includeAlbum: true,
      });
      return JSON.stringify(queue, null, 2);
    },
  });

  // Source: QueueController.cs - RemoveAction()
  server.addTool({
    name: "lidarr_remove_from_queue",
    description: "Remove an item from the Lidarr download queue.",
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
    name: "lidarr_get_history",
    description: "Get Lidarr download/import history. Sorted by date descending.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
      albumId: z.number().optional().describe("Filter by album ID"),
    }),
    execute: async (params) => {
      const history = await client.getHistory({
        page: params.page,
        pageSize: params.pageSize,
        albumId: params.albumId,
      });
      return JSON.stringify(history, null, 2);
    },
  });

  // Source: MissingController.cs - GetMissingAlbums()
  server.addTool({
    name: "lidarr_get_wanted_missing",
    description: "Get albums that are wanted but missing (not downloaded yet).",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
    }),
    execute: async (params) => {
      const missing = await client.getWantedMissing({
        page: params.page,
        pageSize: params.pageSize,
        includeArtist: true,
      });
      return JSON.stringify(missing, null, 2);
    },
  });

  // ============================================================
  // Commands
  // ============================================================

  // Source: CommandController.cs - StartCommand()
  // Available command names from Lidarr source (NzbDrone.Core.Music.Commands/):
  //   RefreshArtist, RescanArtist, AlbumSearch, ArtistSearch,
  //   RssSync, RenameFiles, RenameArtist, Backup, MissingAlbumSearch,
  //   CutoffUnmetAlbumSearch
  server.addTool({
    name: "lidarr_execute_command",
    description: `Execute a Lidarr command. Available commands:
- RefreshArtist: Refresh artist info (optional artistId)
- RescanArtist: Rescan artist files (optional artistId)
- AlbumSearch: Search for specific albums (requires albumIds array)
- ArtistSearch: Search for all albums of an artist (requires artistId)
- RssSync: Perform an RSS sync
- MissingAlbumSearch: Search for all missing albums
- CutoffUnmetAlbumSearch: Search for cutoff unmet albums
- RenameFiles: Rename track files (requires artistId, files array)
- RenameArtist: Rename artist folders (requires artistIds array)
- Backup: Trigger a backup`,
    parameters: z.object({
      name: z.string().describe("Command name (e.g. 'ArtistSearch', 'RssSync', 'MissingAlbumSearch')"),
      artistId: z.number().optional().describe("Artist ID (for RefreshArtist, RescanArtist, ArtistSearch, RenameFiles)"),
      albumIds: z.array(z.number()).optional().describe("Album IDs (for AlbumSearch)"),
    }),
    execute: async (params) => {
      const commandParams: Record<string, unknown> = {};
      if (params.artistId !== undefined) commandParams.artistId = params.artistId;
      if (params.albumIds !== undefined) commandParams.albumIds = params.albumIds;

      const command = await client.executeCommand(params.name, commandParams);
      return JSON.stringify(command, null, 2);
    },
  });

  // Source: CommandController.cs - GetResourceById()
  server.addTool({
    name: "lidarr_get_command_status",
    description: "Get the status of a previously executed command. Returns status (queued/started/completed/failed), progress, and timing.",
    parameters: z.object({
      commandId: z.number().describe("Command ID (returned by lidarr_execute_command)"),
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
    name: "lidarr_get_system_status",
    description: "Get Lidarr system status including version, OS, runtime, and paths.",
    parameters: z.object({}),
    execute: async () => {
      const status = await client.getSystemStatus();
      return JSON.stringify(status, null, 2);
    },
  });

  // Source: HealthController.cs - GetHealth()
  server.addTool({
    name: "lidarr_get_health",
    description: "Get Lidarr health check results. Returns any warnings or errors about the system configuration.",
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
    name: "lidarr_get_root_folders",
    description: "Get configured root folders in Lidarr. Shows path, free space, and accessibility. Needed when adding a new artist.",
    parameters: z.object({}),
    execute: async () => {
      const folders = await client.getRootFolders();
      return JSON.stringify(folders, null, 2);
    },
  });

  // Source: QualityProfileController.cs
  server.addTool({
    name: "lidarr_get_quality_profiles",
    description: "Get available quality profiles in Lidarr. Needed when adding a new artist.",
    parameters: z.object({}),
    execute: async () => {
      const profiles = await client.getQualityProfiles();
      return JSON.stringify(profiles, null, 2);
    },
  });

  // Source: MetadataProfileController.cs (Lidarr-specific)
  server.addTool({
    name: "lidarr_get_metadata_profiles",
    description: "Get available metadata profiles in Lidarr. Controls which album types and release statuses are included. Needed when adding a new artist.",
    parameters: z.object({}),
    execute: async () => {
      const profiles = await client.getMetadataProfiles();
      return JSON.stringify(profiles, null, 2);
    },
  });

  // Source: TagController.cs
  server.addTool({
    name: "lidarr_get_tags",
    description: "Get all tags configured in Lidarr.",
    parameters: z.object({}),
    execute: async () => {
      const tags = await client.getTags();
      return JSON.stringify(tags, null, 2);
    },
  });
}
