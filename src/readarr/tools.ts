// Readarr MCP tool registration.
// Each tool maps to one or more Readarr API v1 endpoints.
// Tool names are prefixed with "readarr_" to avoid collisions when other *arr apps are added.

import { FastMCP } from "fastmcp";
import { z } from "zod";
import { ReadarrClient } from "./client.js";
import type { ArrAppConfig } from "../config.js";

export function registerReadarrTools(server: FastMCP, config: ArrAppConfig) {
  const client = new ReadarrClient(config);

  // ============================================================
  // Author Management
  // ============================================================

  // Source: AuthorController.cs - AllAuthors(), GetResourceById()
  server.addTool({
    name: "readarr_get_authors",
    description: "Get all authors from Readarr, or a specific author by ID. Returns name, status, path, statistics, and more.",
    parameters: z.object({
      authorId: z.number().optional().describe("Optional author ID to get a specific author"),
    }),
    execute: async (params) => {
      if (params.authorId) {
        const author = await client.getAuthorById(params.authorId);
        return JSON.stringify(author, null, 2);
      }
      const authors = await client.getAuthors();
      return JSON.stringify(authors, null, 2);
    },
  });

  // Source: AuthorLookupController.cs - Search()
  server.addTool({
    name: "readarr_lookup_author",
    description: "Search for new authors to add to Readarr. Searches by author name or foreign author ID.",
    parameters: z.object({
      term: z.string().describe("Search term (author name or GoodReads/foreign author ID)"),
    }),
    execute: async (params) => {
      const results = await client.lookupAuthor(params.term);
      return JSON.stringify(results, null, 2);
    },
  });

  // Source: AuthorController.cs - AddAuthor()
  // Required fields from PostValidator: authorName, foreignAuthorId, path or rootFolderPath, qualityProfileId, metadataProfileId
  server.addTool({
    name: "readarr_add_author",
    description: "Add a new author to Readarr. Requires foreignAuthorId (use readarr_lookup_author to find it), rootFolderPath, qualityProfileId, and metadataProfileId.",
    parameters: z.object({
      authorName: z.string().describe("Author name"),
      foreignAuthorId: z.string().describe("Foreign author ID (e.g. GoodReads author ID)"),
      qualityProfileId: z.number().describe("Quality profile ID to use"),
      metadataProfileId: z.number().describe("Metadata profile ID to use"),
      rootFolderPath: z.string().describe("Root folder path (use readarr_get_root_folders to list them)"),
      monitored: z.boolean().optional().default(true).describe("Whether to monitor the author"),
      monitorNewItems: z.enum(["all", "none"]).optional().default("all").describe("Whether to monitor new items"),
      tags: z.array(z.number()).optional().describe("Tag IDs to apply"),
      searchForMissingBooks: z.boolean().optional().default(false).describe("Search for missing books after adding"),
    }),
    execute: async (params) => {
      const author = await client.addAuthor({
        authorName: params.authorName,
        foreignAuthorId: params.foreignAuthorId,
        qualityProfileId: params.qualityProfileId,
        metadataProfileId: params.metadataProfileId,
        rootFolderPath: params.rootFolderPath,
        monitored: params.monitored,
        monitorNewItems: params.monitorNewItems,
        tags: params.tags,
        addOptions: {
          searchForMissingBooks: params.searchForMissingBooks,
        },
      });
      return JSON.stringify(author, null, 2);
    },
  });

  // Source: AuthorController.cs - UpdateAuthor()
  server.addTool({
    name: "readarr_update_author",
    description: "Update an existing author in Readarr. Pass the author ID and any fields to update.",
    parameters: z.object({
      id: z.number().describe("Author ID"),
      monitored: z.boolean().optional().describe("Whether the author is monitored"),
      qualityProfileId: z.number().optional().describe("Quality profile ID"),
      metadataProfileId: z.number().optional().describe("Metadata profile ID"),
      path: z.string().optional().describe("Author path on disk"),
      tags: z.array(z.number()).optional().describe("Tag IDs"),
      moveFiles: z.boolean().optional().default(false).describe("Move files if path changed"),
    }),
    execute: async (params) => {
      // Fetch existing author first so we send the full object back
      // Source: AuthorController.cs expects full AuthorResource in PUT body
      const existing = await client.getAuthorById(params.id);
      const updated = {
        ...existing,
        ...(params.monitored !== undefined && { monitored: params.monitored }),
        ...(params.qualityProfileId !== undefined && { qualityProfileId: params.qualityProfileId }),
        ...(params.metadataProfileId !== undefined && { metadataProfileId: params.metadataProfileId }),
        ...(params.path !== undefined && { path: params.path }),
        ...(params.tags !== undefined && { tags: params.tags }),
      };
      const result = await client.updateAuthor(updated, params.moveFiles);
      return JSON.stringify(result, null, 2);
    },
  });

  // Source: AuthorController.cs - DeleteAuthor()
  server.addTool({
    name: "readarr_delete_author",
    description: "Delete an author from Readarr. Optionally delete files from disk.",
    parameters: z.object({
      id: z.number().describe("Author ID to delete"),
      deleteFiles: z.boolean().optional().default(false).describe("Also delete files from disk"),
      addImportListExclusion: z.boolean().optional().default(false).describe("Add to import list exclusion to prevent re-adding"),
    }),
    execute: async (params) => {
      await client.deleteAuthor(params.id, params.deleteFiles, params.addImportListExclusion);
      return `Author ${params.id} deleted successfully.`;
    },
  });

  // ============================================================
  // Book Management
  // ============================================================

  // Source: BookController.cs - GetBooks()
  server.addTool({
    name: "readarr_get_books",
    description: "Get all books from Readarr, or books for a specific author. Returns title, author, editions, statistics, and more.",
    parameters: z.object({
      authorId: z.number().optional().describe("Optional author ID to get books for a specific author"),
    }),
    execute: async (params) => {
      const books = await client.getBooks(params.authorId);
      return JSON.stringify(books, null, 2);
    },
  });

  // Source: BookLookupController.cs - Search()
  server.addTool({
    name: "readarr_lookup_book",
    description: "Search for new books to add to Readarr. Searches by book title, ISBN, or other identifiers.",
    parameters: z.object({
      term: z.string().describe("Search term (book title, ISBN, or other identifier)"),
    }),
    execute: async (params) => {
      const results = await client.lookupBook(params.term);
      return JSON.stringify(results, null, 2);
    },
  });

  // ============================================================
  // Activity
  // ============================================================

  // Source: CalendarController.cs - GetCalendar()
  server.addTool({
    name: "readarr_get_calendar",
    description: "Get upcoming book releases within a date range. Defaults to today through 7 days from now.",
    parameters: z.object({
      start: z.string().optional().describe("Start date (ISO 8601 format, e.g. 2024-01-01). Defaults to today."),
      end: z.string().optional().describe("End date (ISO 8601 format). Defaults to 7 days from start."),
      unmonitored: z.boolean().optional().default(false).describe("Include unmonitored books"),
    }),
    execute: async (params) => {
      const start = params.start || new Date().toISOString().split("T")[0];
      const endDate = params.end || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const books = await client.getCalendar({
        start,
        end: endDate,
        unmonitored: params.unmonitored,
        includeAuthor: true,
      });
      return JSON.stringify(books, null, 2);
    },
  });

  // Source: QueueController.cs - GetQueue()
  server.addTool({
    name: "readarr_get_queue",
    description: "Get the current download queue in Readarr. Shows active downloads and their progress.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page (max 100)"),
    }),
    execute: async (params) => {
      const queue = await client.getQueue({
        page: params.page,
        pageSize: params.pageSize,
        includeAuthor: true,
        includeBook: true,
      });
      return JSON.stringify(queue, null, 2);
    },
  });

  // Source: QueueController.cs - RemoveAction()
  server.addTool({
    name: "readarr_remove_from_queue",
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
    name: "readarr_get_history",
    description: "Get Readarr download/import history. Sorted by date descending.",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
      bookId: z.number().optional().describe("Filter by book ID"),
    }),
    execute: async (params) => {
      const history = await client.getHistory({
        page: params.page,
        pageSize: params.pageSize,
        bookId: params.bookId,
      });
      return JSON.stringify(history, null, 2);
    },
  });

  // Source: MissingController.cs - GetMissingBooks()
  server.addTool({
    name: "readarr_get_wanted_missing",
    description: "Get books that are wanted but missing (not downloaded yet).",
    parameters: z.object({
      page: z.number().optional().default(1).describe("Page number"),
      pageSize: z.number().optional().default(20).describe("Items per page"),
    }),
    execute: async (params) => {
      const missing = await client.getWantedMissing({
        page: params.page,
        pageSize: params.pageSize,
        includeAuthor: true,
      });
      return JSON.stringify(missing, null, 2);
    },
  });

  // ============================================================
  // Commands
  // ============================================================

  // Source: CommandController.cs - StartCommand()
  // Available command names from Readarr source:
  //   RefreshAuthor, RescanAuthor, BookSearch, AuthorSearch,
  //   RssSync, RenameFiles, RenameAuthor, Backup, MissingBookSearch,
  //   CutoffUnmetBookSearch
  server.addTool({
    name: "readarr_execute_command",
    description: `Execute a Readarr command. Available commands:
- RefreshAuthor: Refresh author info (optional authorId)
- RescanAuthor: Rescan author files (optional authorId)
- BookSearch: Search for specific books (requires bookIds array)
- AuthorSearch: Search for all books of an author (requires authorId)
- RssSync: Perform an RSS sync
- MissingBookSearch: Search for all missing books
- CutoffUnmetBookSearch: Search for cutoff unmet books
- RenameFiles: Rename book files (requires authorId, files array)
- RenameAuthor: Rename author folders (requires authorIds array)
- Backup: Trigger a backup`,
    parameters: z.object({
      name: z.string().describe("Command name (e.g. 'AuthorSearch', 'RssSync', 'MissingBookSearch')"),
      authorId: z.number().optional().describe("Author ID (for RefreshAuthor, RescanAuthor, AuthorSearch, RenameFiles)"),
      bookIds: z.array(z.number()).optional().describe("Book IDs (for BookSearch)"),
    }),
    execute: async (params) => {
      const commandParams: Record<string, unknown> = {};
      if (params.authorId !== undefined) commandParams.authorId = params.authorId;
      if (params.bookIds !== undefined) commandParams.bookIds = params.bookIds;

      const command = await client.executeCommand(params.name, commandParams);
      return JSON.stringify(command, null, 2);
    },
  });

  // Source: CommandController.cs - GetResourceById()
  server.addTool({
    name: "readarr_get_command_status",
    description: "Get the status of a previously executed command. Returns status (queued/started/completed/failed), progress, and timing.",
    parameters: z.object({
      commandId: z.number().describe("Command ID (returned by readarr_execute_command)"),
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
    name: "readarr_get_system_status",
    description: "Get Readarr system status including version, OS, runtime, and paths.",
    parameters: z.object({}),
    execute: async () => {
      const status = await client.getSystemStatus();
      return JSON.stringify(status, null, 2);
    },
  });

  // Source: HealthController.cs - GetHealth()
  server.addTool({
    name: "readarr_get_health",
    description: "Get Readarr health check results. Returns any warnings or errors about the system configuration.",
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
    name: "readarr_get_root_folders",
    description: "Get configured root folders in Readarr. Shows path, free space, accessibility, and Calibre library settings. Needed when adding a new author.",
    parameters: z.object({}),
    execute: async () => {
      const folders = await client.getRootFolders();
      return JSON.stringify(folders, null, 2);
    },
  });

  // Source: QualityProfileController.cs
  server.addTool({
    name: "readarr_get_quality_profiles",
    description: "Get available quality profiles in Readarr. Needed when adding a new author.",
    parameters: z.object({}),
    execute: async () => {
      const profiles = await client.getQualityProfiles();
      return JSON.stringify(profiles, null, 2);
    },
  });

  // Source: MetadataProfileController.cs
  server.addTool({
    name: "readarr_get_metadata_profiles",
    description: "Get available metadata profiles in Readarr. Controls which books are monitored based on popularity, language, and other filters. Needed when adding a new author.",
    parameters: z.object({}),
    execute: async () => {
      const profiles = await client.getMetadataProfiles();
      return JSON.stringify(profiles, null, 2);
    },
  });

  // Source: TagController.cs
  server.addTool({
    name: "readarr_get_tags",
    description: "Get all tags configured in Readarr.",
    parameters: z.object({}),
    execute: async () => {
      const tags = await client.getTags();
      return JSON.stringify(tags, null, 2);
    },
  });
}
