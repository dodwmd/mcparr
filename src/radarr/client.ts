// Radarr API v3 client.
// Methods map directly to controllers in the Radarr source:
//   https://github.com/Radarr/Radarr/tree/develop/src/Radarr.Api.V3

import { ArrClient, type PaginatedResponse } from "../arr-client.js";
import type { ArrAppConfig } from "../config.js";
import type {
  RadarrMovie,
  RadarrMovieFile,
  RadarrQueueItem,
  RadarrHistoryRecord,
  RadarrHealthCheck,
  RadarrSystemStatus,
  RadarrCommand,
  RadarrRootFolder,
  RadarrTag,
  RadarrQualityProfile,
} from "./types.js";

export class RadarrClient {
  private client: ArrClient;

  constructor(config: ArrAppConfig) {
    // Radarr uses API v3 - Source: Radarr.Http/VersionedApiControllerAttribute.cs
    this.client = new ArrClient(config, "v3");
  }

  // --- Movies ---
  // Source: MovieController.cs - AllMovie()
  async getMovies(tmdbId?: number): Promise<RadarrMovie[]> {
    return this.client.get<RadarrMovie[]>("movie", {
      tmdbId: tmdbId,
    });
  }

  // Source: MovieController.cs - GetResourceById()
  async getMovieById(id: number): Promise<RadarrMovie> {
    return this.client.get<RadarrMovie>(`movie/${id}`);
  }

  // Source: MovieLookupController.cs - Search()
  async lookupMovie(term: string): Promise<RadarrMovie[]> {
    return this.client.get<RadarrMovie[]>("movie/lookup", { term });
  }

  // Source: MovieLookupController.cs - SearchByTmdbId()
  async lookupMovieByTmdbId(tmdbId: number): Promise<RadarrMovie> {
    return this.client.get<RadarrMovie>("movie/lookup/tmdb", { tmdbId });
  }

  // Source: MovieLookupController.cs - SearchByImdbId()
  async lookupMovieByImdbId(imdbId: string): Promise<RadarrMovie> {
    return this.client.get<RadarrMovie>("movie/lookup/imdb", { imdbId });
  }

  // Source: MovieController.cs - AddMovie()
  // Required fields from PostValidator: title (when tmdbId <= 0), tmdbId, path or rootFolderPath, qualityProfileId
  async addMovie(movie: Partial<RadarrMovie>): Promise<RadarrMovie> {
    return this.client.post<RadarrMovie>("movie", movie);
  }

  // Source: MovieController.cs - UpdateMovie()
  async updateMovie(movie: Partial<RadarrMovie> & { id: number }, moveFiles?: boolean): Promise<RadarrMovie> {
    return this.client.put<RadarrMovie>(`movie/${movie.id}`, movie, {
      moveFiles: moveFiles,
    });
  }

  // Source: MovieController.cs - DeleteMovie()
  async deleteMovie(id: number, deleteFiles = false, addImportExclusion = false): Promise<void> {
    await this.client.delete(`movie/${id}`, {
      deleteFiles,
      addImportExclusion,
    });
  }

  // --- Movie Files ---
  // Source: MovieFileController.cs - GetMovieFiles()
  async getMovieFiles(movieId: number): Promise<RadarrMovieFile[]> {
    return this.client.get<RadarrMovieFile[]>("moviefile", { movieId });
  }

  // Source: MovieFileController.cs - GetResourceById()
  async getMovieFileById(id: number): Promise<RadarrMovieFile> {
    return this.client.get<RadarrMovieFile>(`moviefile/${id}`);
  }

  // Source: MovieFileController.cs - DeleteMovieFile()
  async deleteMovieFile(id: number): Promise<void> {
    await this.client.delete(`moviefile/${id}`);
  }

  // --- Calendar ---
  // Source: CalendarController.cs - GetCalendar()
  // Defaults: start=today, end=today+2d, unmonitored=false
  async getCalendar(options?: {
    start?: string;
    end?: string;
    unmonitored?: boolean;
    tags?: string;
  }): Promise<RadarrMovie[]> {
    return this.client.get<RadarrMovie[]>("calendar", {
      start: options?.start,
      end: options?.end,
      unmonitored: options?.unmonitored,
      tags: options?.tags,
    });
  }

  // --- Queue ---
  // Source: QueueController.cs - GetQueue()
  async getQueue(options?: {
    page?: number;
    pageSize?: number;
    includeUnknownMovieItems?: boolean;
    includeMovie?: boolean;
  }): Promise<PaginatedResponse<RadarrQueueItem>> {
    return this.client.get<PaginatedResponse<RadarrQueueItem>>("queue", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeUnknownMovieItems: options?.includeUnknownMovieItems ?? false,
      includeMovie: options?.includeMovie ?? true,
    });
  }

  // Source: QueueController.cs - RemoveAction()
  async removeFromQueue(id: number, options?: {
    removeFromClient?: boolean;
    blocklist?: boolean;
    skipRedownload?: boolean;
    changeCategory?: boolean;
  }): Promise<void> {
    await this.client.delete(`queue/${id}`, {
      removeFromClient: options?.removeFromClient ?? true,
      blocklist: options?.blocklist ?? false,
      skipRedownload: options?.skipRedownload ?? false,
      changeCategory: options?.changeCategory ?? false,
    });
  }

  // --- Wanted / Missing ---
  // Source: MissingController.cs - GetMissingMovies()
  // Default sort: movieMetadata.sortTitle ascending
  async getWantedMissing(options?: {
    page?: number;
    pageSize?: number;
    monitored?: boolean;
  }): Promise<PaginatedResponse<RadarrMovie>> {
    return this.client.get<PaginatedResponse<RadarrMovie>>("wanted/missing", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      monitored: options?.monitored ?? true,
      sortKey: "movieMetadata.sortTitle",
      sortDirection: "ascending",
    });
  }

  // --- History ---
  // Source: HistoryController.cs - GetHistory()
  // Default sort: date descending
  async getHistory(options?: {
    page?: number;
    pageSize?: number;
    includeMovie?: boolean;
    movieIds?: number[];
    downloadId?: string;
  }): Promise<PaginatedResponse<RadarrHistoryRecord>> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeMovie: options?.includeMovie ?? true,
      sortKey: "date",
      sortDirection: "descending",
    };
    if (options?.downloadId) {
      params.downloadId = options.downloadId;
    }
    return this.client.get<PaginatedResponse<RadarrHistoryRecord>>("history", params);
  }

  // Source: HistoryController.cs - GetHistorySince()
  async getHistorySince(date: string, includeMovie = true): Promise<RadarrHistoryRecord[]> {
    return this.client.get<RadarrHistoryRecord[]>("history/since", {
      date,
      includeMovie,
    });
  }

  // Source: HistoryController.cs - GetMovieHistory()
  async getMovieHistory(movieId: number, includeMovie = true): Promise<RadarrHistoryRecord[]> {
    return this.client.get<RadarrHistoryRecord[]>("history/movie", {
      movieId,
      includeMovie,
    });
  }

  // --- Commands ---
  // Source: CommandController.cs - StartCommand()
  // The name field determines command type. Common commands from Radarr source:
  //   RefreshMovie, RescanMovie, MoviesSearch, RssSync, RenameFiles,
  //   RenameMovie, Backup, MissingMoviesSearch, CutoffUnmetMoviesSearch,
  //   ManualImport
  async executeCommand(name: string, params?: Record<string, unknown>): Promise<RadarrCommand> {
    return this.client.post<RadarrCommand>("command", { name, ...params });
  }

  // Source: CommandController.cs - GetStartedCommands()
  async getCommands(): Promise<RadarrCommand[]> {
    return this.client.get<RadarrCommand[]>("command");
  }

  // Source: CommandController.cs - GetResourceById()
  async getCommandById(id: number): Promise<RadarrCommand> {
    return this.client.get<RadarrCommand>(`command/${id}`);
  }

  // --- System ---
  // Source: SystemController.cs - GetStatus()
  async getSystemStatus(): Promise<RadarrSystemStatus> {
    return this.client.get<RadarrSystemStatus>("system/status");
  }

  // Source: HealthController.cs - GetHealth()
  async getHealth(): Promise<RadarrHealthCheck[]> {
    return this.client.get<RadarrHealthCheck[]>("health");
  }

  // --- Root Folders ---
  // Source: RootFolderController.cs
  async getRootFolders(): Promise<RadarrRootFolder[]> {
    return this.client.get<RadarrRootFolder[]>("rootfolder");
  }

  // --- Quality Profiles ---
  // Source: QualityProfileController.cs
  async getQualityProfiles(): Promise<RadarrQualityProfile[]> {
    return this.client.get<RadarrQualityProfile[]>("qualityprofile");
  }

  // --- Tags ---
  // Source: TagController.cs
  async getTags(): Promise<RadarrTag[]> {
    return this.client.get<RadarrTag[]>("tag");
  }
}
