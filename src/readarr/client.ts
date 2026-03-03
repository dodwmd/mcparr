// Readarr API v1 client.
// Methods map directly to controllers in the Readarr source:
//   https://github.com/Readarr/Readarr/tree/develop/src/Readarr.Api.V1

import { ArrClient, type PaginatedResponse } from "../arr-client.js";
import type { ArrAppConfig } from "../config.js";
import type {
  ReadarrAuthor,
  ReadarrBook,
  ReadarrBookFile,
  ReadarrQueueItem,
  ReadarrHistoryRecord,
  ReadarrHealthCheck,
  ReadarrSystemStatus,
  ReadarrCommand,
  ReadarrRootFolder,
  ReadarrTag,
  ReadarrQualityProfile,
  ReadarrMetadataProfile,
} from "./types.js";

export class ReadarrClient {
  private client: ArrClient;

  constructor(config: ArrAppConfig) {
    // Readarr uses API v1 - Source: Readarr.Http/V1ApiControllerAttribute.cs
    this.client = new ArrClient(config, "v1");
  }

  // --- Authors ---
  // Source: AuthorController.cs - AllAuthors()
  async getAuthors(): Promise<ReadarrAuthor[]> {
    return this.client.get<ReadarrAuthor[]>("author");
  }

  // Source: AuthorController.cs - GetResourceById()
  async getAuthorById(id: number): Promise<ReadarrAuthor> {
    return this.client.get<ReadarrAuthor>(`author/${id}`);
  }

  // Source: AuthorLookupController.cs - Search()
  async lookupAuthor(term: string): Promise<ReadarrAuthor[]> {
    return this.client.get<ReadarrAuthor[]>("author/lookup", { term });
  }

  // Source: AuthorController.cs - AddAuthor()
  // Required fields from PostValidator: authorName, foreignAuthorId, path or rootFolderPath, qualityProfileId, metadataProfileId
  async addAuthor(author: Partial<ReadarrAuthor>): Promise<ReadarrAuthor> {
    return this.client.post<ReadarrAuthor>("author", author);
  }

  // Source: AuthorController.cs - UpdateAuthor()
  async updateAuthor(author: Partial<ReadarrAuthor> & { id: number }, moveFiles?: boolean): Promise<ReadarrAuthor> {
    return this.client.put<ReadarrAuthor>(`author/${author.id}`, author, {
      moveFiles: moveFiles,
    });
  }

  // Source: AuthorController.cs - DeleteAuthor()
  async deleteAuthor(id: number, deleteFiles = false, addImportListExclusion = false): Promise<void> {
    await this.client.delete(`author/${id}`, {
      deleteFiles,
      addImportListExclusion,
    });
  }

  // --- Books ---
  // Source: BookController.cs - GetBooks()
  async getBooks(authorId?: number): Promise<ReadarrBook[]> {
    return this.client.get<ReadarrBook[]>("book", {
      authorId: authorId,
    });
  }

  // Source: BookController.cs - GetResourceById() (inherited from base)
  async getBookById(id: number): Promise<ReadarrBook> {
    return this.client.get<ReadarrBook>(`book/${id}`);
  }

  // Source: BookLookupController.cs - Search()
  async lookupBook(term: string): Promise<ReadarrBook[]> {
    return this.client.get<ReadarrBook[]>("book/lookup", { term });
  }

  // Source: BookController.cs - AddBook()
  async addBook(book: Partial<ReadarrBook>): Promise<ReadarrBook> {
    return this.client.post<ReadarrBook>("book", book);
  }

  // Source: BookController.cs - UpdateBook()
  async updateBook(book: Partial<ReadarrBook> & { id: number }): Promise<ReadarrBook> {
    return this.client.put<ReadarrBook>(`book/${book.id}`, book);
  }

  // Source: BookController.cs - DeleteBook()
  async deleteBook(id: number, deleteFiles = false, addImportListExclusion = false): Promise<void> {
    await this.client.delete(`book/${id}`, {
      deleteFiles,
      addImportListExclusion,
    });
  }

  // Source: BookController.cs - SetBooksMonitored()
  async setBooksMonitored(bookIds: number[], monitored: boolean): Promise<ReadarrBook[]> {
    return this.client.put<ReadarrBook[]>("book/monitor", {
      bookIds,
      monitored,
    });
  }

  // --- Book Files ---
  // Source: BookFileController.cs - GetBookFiles()
  async getBookFiles(options: {
    authorId?: number;
    bookFileIds?: number[];
    bookId?: number[];
  }): Promise<ReadarrBookFile[]> {
    const params: Record<string, string | number | boolean | undefined> = {};
    if (options.authorId !== undefined) params.authorId = options.authorId;
    // bookFileIds and bookId are passed as repeated query params; simplified here
    return this.client.get<ReadarrBookFile[]>("bookfile", params);
  }

  // Source: BookFileController.cs - GetResourceById()
  async getBookFileById(id: number): Promise<ReadarrBookFile> {
    return this.client.get<ReadarrBookFile>(`bookfile/${id}`);
  }

  // --- Calendar ---
  // Source: CalendarController.cs - GetCalendar()
  // Defaults: start=today, end=today+2d, unmonitored=false
  async getCalendar(options?: {
    start?: string;
    end?: string;
    unmonitored?: boolean;
    includeAuthor?: boolean;
  }): Promise<ReadarrBook[]> {
    return this.client.get<ReadarrBook[]>("calendar", {
      start: options?.start,
      end: options?.end,
      unmonitored: options?.unmonitored,
      includeAuthor: options?.includeAuthor ?? true,
    });
  }

  // --- Queue ---
  // Source: QueueController.cs - GetQueue()
  async getQueue(options?: {
    page?: number;
    pageSize?: number;
    includeAuthor?: boolean;
    includeBook?: boolean;
  }): Promise<PaginatedResponse<ReadarrQueueItem>> {
    return this.client.get<PaginatedResponse<ReadarrQueueItem>>("queue", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeAuthor: options?.includeAuthor ?? true,
      includeBook: options?.includeBook ?? true,
    });
  }

  // Source: QueueController.cs - RemoveAction()
  async removeFromQueue(id: number, options?: {
    removeFromClient?: boolean;
    blocklist?: boolean;
    skipRedownload?: boolean;
  }): Promise<void> {
    await this.client.delete(`queue/${id}`, {
      removeFromClient: options?.removeFromClient ?? true,
      blocklist: options?.blocklist ?? false,
      skipRedownload: options?.skipRedownload ?? false,
    });
  }

  // --- Wanted / Missing ---
  // Source: MissingController.cs - GetMissingBooks()
  async getWantedMissing(options?: {
    page?: number;
    pageSize?: number;
    includeAuthor?: boolean;
    monitored?: boolean;
  }): Promise<PaginatedResponse<ReadarrBook>> {
    return this.client.get<PaginatedResponse<ReadarrBook>>("wanted/missing", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeAuthor: options?.includeAuthor ?? true,
      monitored: options?.monitored ?? true,
    });
  }

  // Source: CutoffController.cs - GetCutoffUnmetBooks()
  async getWantedCutoff(options?: {
    page?: number;
    pageSize?: number;
    includeAuthor?: boolean;
    monitored?: boolean;
  }): Promise<PaginatedResponse<ReadarrBook>> {
    return this.client.get<PaginatedResponse<ReadarrBook>>("wanted/cutoff", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeAuthor: options?.includeAuthor ?? true,
      monitored: options?.monitored ?? true,
    });
  }

  // --- History ---
  // Source: HistoryController.cs - GetHistory()
  // Default sort: date descending
  async getHistory(options?: {
    page?: number;
    pageSize?: number;
    includeAuthor?: boolean;
    includeBook?: boolean;
    bookId?: number;
  }): Promise<PaginatedResponse<ReadarrHistoryRecord>> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeAuthor: options?.includeAuthor ?? true,
      includeBook: options?.includeBook ?? true,
      sortKey: "date",
      sortDirection: "descending",
      bookId: options?.bookId,
    };
    return this.client.get<PaginatedResponse<ReadarrHistoryRecord>>("history", params);
  }

  // Source: HistoryController.cs - GetHistorySince()
  async getHistorySince(date: string, includeAuthor = true, includeBook = true): Promise<ReadarrHistoryRecord[]> {
    return this.client.get<ReadarrHistoryRecord[]>("history/since", {
      date,
      includeAuthor,
      includeBook,
    });
  }

  // Source: HistoryController.cs - GetAuthorHistory()
  async getAuthorHistory(authorId: number, bookId?: number): Promise<ReadarrHistoryRecord[]> {
    return this.client.get<ReadarrHistoryRecord[]>("history/author", {
      authorId,
      bookId,
      includeAuthor: true,
      includeBook: true,
    });
  }

  // --- Commands ---
  // Source: CommandController.cs - StartCommand()
  // Common Readarr commands:
  //   RefreshAuthor, RescanAuthor, BookSearch, AuthorSearch,
  //   RssSync, RenameFiles, RenameAuthor, Backup, MissingBookSearch,
  //   CutoffUnmetBookSearch
  async executeCommand(name: string, params?: Record<string, unknown>): Promise<ReadarrCommand> {
    return this.client.post<ReadarrCommand>("command", { name, ...params });
  }

  // Source: CommandController.cs - GetStartedCommands()
  async getCommands(): Promise<ReadarrCommand[]> {
    return this.client.get<ReadarrCommand[]>("command");
  }

  // Source: CommandController.cs - GetResourceById()
  async getCommandById(id: number): Promise<ReadarrCommand> {
    return this.client.get<ReadarrCommand>(`command/${id}`);
  }

  // --- System ---
  // Source: SystemController.cs - GetStatus()
  async getSystemStatus(): Promise<ReadarrSystemStatus> {
    return this.client.get<ReadarrSystemStatus>("system/status");
  }

  // Source: HealthController.cs - GetHealth()
  async getHealth(): Promise<ReadarrHealthCheck[]> {
    return this.client.get<ReadarrHealthCheck[]>("health");
  }

  // --- Root Folders ---
  // Source: RootFolderController.cs
  async getRootFolders(): Promise<ReadarrRootFolder[]> {
    return this.client.get<ReadarrRootFolder[]>("rootfolder");
  }

  // --- Quality Profiles ---
  // Source: QualityProfileController.cs
  async getQualityProfiles(): Promise<ReadarrQualityProfile[]> {
    return this.client.get<ReadarrQualityProfile[]>("qualityprofile");
  }

  // --- Metadata Profiles ---
  // Source: MetadataProfileController.cs
  async getMetadataProfiles(): Promise<ReadarrMetadataProfile[]> {
    return this.client.get<ReadarrMetadataProfile[]>("metadataprofile");
  }

  // --- Tags ---
  // Source: TagController.cs
  async getTags(): Promise<ReadarrTag[]> {
    return this.client.get<ReadarrTag[]>("tag");
  }
}
