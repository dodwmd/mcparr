// Sonarr API v3 client.
// Methods map directly to controllers in the Sonarr source:
//   https://github.com/Sonarr/Sonarr/tree/develop/src/Sonarr.Api.V3

import { ArrClient, type PaginatedResponse } from "../arr-client.js";
import type { ArrAppConfig } from "../config.js";
import type {
  SonarrSeries,
  SonarrEpisode,
  SonarrQueueItem,
  SonarrQueueStatus,
  SonarrHistoryRecord,
  SonarrHealthCheck,
  SonarrSystemStatus,
  SonarrCommand,
  SonarrRootFolder,
  SonarrTag,
  SonarrQualityProfile,
} from "./types.js";

export class SonarrClient {
  private client: ArrClient;

  constructor(config: ArrAppConfig) {
    // Sonarr uses API v3 - Source: Sonarr.Http/VersionedApiControllerAttribute.cs
    this.client = new ArrClient(config, "v3");
  }

  // --- Series ---
  // Source: SeriesController.cs - AllSeries()
  async getSeries(tvdbId?: number): Promise<SonarrSeries[]> {
    return this.client.get<SonarrSeries[]>("series", {
      tvdbId: tvdbId,
    });
  }

  // Source: SeriesController.cs - GetResourceByIdWithErrorHandler()
  async getSeriesById(id: number): Promise<SonarrSeries> {
    return this.client.get<SonarrSeries>(`series/${id}`);
  }

  // Source: SeriesLookupController.cs - Search()
  async lookupSeries(term: string): Promise<SonarrSeries[]> {
    return this.client.get<SonarrSeries[]>("series/lookup", { term });
  }

  // Source: SeriesController.cs - AddSeries()
  // Required fields from PostValidator: title, tvdbId (>0), path or rootFolderPath, qualityProfileId
  async addSeries(series: Partial<SonarrSeries>): Promise<SonarrSeries> {
    return this.client.post<SonarrSeries>("series", series);
  }

  // Source: SeriesController.cs - UpdateSeries()
  async updateSeries(series: Partial<SonarrSeries> & { id: number }, moveFiles?: boolean): Promise<SonarrSeries> {
    return this.client.put<SonarrSeries>(`series/${series.id}`, series, {
      moveFiles: moveFiles,
    });
  }

  // Source: SeriesController.cs - DeleteSeries()
  async deleteSeries(id: number, deleteFiles = false, addImportListExclusion = false): Promise<void> {
    await this.client.delete(`series/${id}`, {
      deleteFiles,
      addImportListExclusion,
    });
  }

  // --- Episodes ---
  // Source: EpisodeController.cs - GetEpisodes()
  // Must provide seriesId or episodeIds or episodeFileId
  async getEpisodes(seriesId: number, seasonNumber?: number): Promise<SonarrEpisode[]> {
    return this.client.get<SonarrEpisode[]>("episode", {
      seriesId,
      seasonNumber,
      includeSeries: false,
      includeEpisodeFile: true,
    });
  }

  // Source: EpisodeController.cs - GetResourceByIdWithErrorHandler (inherited from base)
  async getEpisodeById(id: number): Promise<SonarrEpisode> {
    return this.client.get<SonarrEpisode>(`episode/${id}`);
  }

  // Source: EpisodeController.cs - SetEpisodeMonitored()
  async setEpisodeMonitored(id: number, monitored: boolean): Promise<SonarrEpisode> {
    return this.client.put<SonarrEpisode>(`episode/${id}`, { monitored });
  }

  // Source: EpisodeController.cs - SetEpisodesMonitored()
  async setEpisodesMonitored(episodeIds: number[], monitored: boolean): Promise<SonarrEpisode[]> {
    return this.client.put<SonarrEpisode[]>("episode/monitor", {
      episodeIds,
      monitored,
    });
  }

  // --- Calendar ---
  // Source: CalendarController.cs - GetCalendar()
  // Defaults: start=today, end=today+2d, unmonitored=false
  async getCalendar(options?: {
    start?: string;
    end?: string;
    unmonitored?: boolean;
    includeSeries?: boolean;
    includeEpisodeFile?: boolean;
  }): Promise<SonarrEpisode[]> {
    return this.client.get<SonarrEpisode[]>("calendar", {
      start: options?.start,
      end: options?.end,
      unmonitored: options?.unmonitored,
      includeSeries: options?.includeSeries ?? true,
      includeEpisodeFile: options?.includeEpisodeFile,
    });
  }

  // --- Queue ---
  // Source: QueueController.cs - GetQueue()
  async getQueue(options?: {
    page?: number;
    pageSize?: number;
    includeSeries?: boolean;
    includeEpisode?: boolean;
  }): Promise<PaginatedResponse<SonarrQueueItem>> {
    return this.client.get<PaginatedResponse<SonarrQueueItem>>("queue", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeSeries: options?.includeSeries ?? true,
      includeEpisode: options?.includeEpisode ?? true,
    });
  }

  // Source: QueueStatusController.cs - GetQueueStatus()
  async getQueueStatus(): Promise<SonarrQueueStatus> {
    return this.client.get<SonarrQueueStatus>("queue/status");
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
  // Source: MissingController.cs - GetMissingEpisodes()
  // Default sort: episodes.airDateUtc ascending
  async getWantedMissing(options?: {
    page?: number;
    pageSize?: number;
    includeSeries?: boolean;
    monitored?: boolean;
  }): Promise<PaginatedResponse<SonarrEpisode>> {
    return this.client.get<PaginatedResponse<SonarrEpisode>>("wanted/missing", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeSeries: options?.includeSeries ?? true,
      monitored: options?.monitored ?? true,
      sortKey: "episodes.airDateUtc",
      sortDirection: "ascending",
    });
  }

  // --- History ---
  // Source: HistoryController.cs - GetHistory()
  // Default sort: date descending
  async getHistory(options?: {
    page?: number;
    pageSize?: number;
    includeSeries?: boolean;
    includeEpisode?: boolean;
    seriesIds?: number[];
    episodeId?: number;
  }): Promise<PaginatedResponse<SonarrHistoryRecord>> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeSeries: options?.includeSeries ?? true,
      includeEpisode: options?.includeEpisode ?? true,
      sortKey: "date",
      sortDirection: "descending",
      episodeId: options?.episodeId,
    };
    return this.client.get<PaginatedResponse<SonarrHistoryRecord>>("history", params);
  }

  // Source: HistoryController.cs - GetHistorySince()
  async getHistorySince(date: string, includeSeries = true, includeEpisode = true): Promise<SonarrHistoryRecord[]> {
    return this.client.get<SonarrHistoryRecord[]>("history/since", {
      date,
      includeSeries,
      includeEpisode,
    });
  }

  // Source: HistoryController.cs - GetSeriesHistory()
  async getSeriesHistory(seriesId: number, seasonNumber?: number): Promise<SonarrHistoryRecord[]> {
    return this.client.get<SonarrHistoryRecord[]>("history/series", {
      seriesId,
      seasonNumber,
      includeSeries: true,
      includeEpisode: true,
    });
  }

  // --- Commands ---
  // Source: CommandController.cs - StartCommand()
  // The name field determines command type. Common commands from Sonarr source:
  //   RefreshSeries, RescanSeries, EpisodeSearch, SeasonSearch, SeriesSearch,
  //   RssSync, RenameFiles, RenameSeries, Backup, MissingEpisodeSearch,
  //   CutoffUnmetEpisodeSearch, ManualImport
  async executeCommand(name: string, params?: Record<string, unknown>): Promise<SonarrCommand> {
    return this.client.post<SonarrCommand>("command", { name, ...params });
  }

  // Source: CommandController.cs - GetStartedCommands()
  async getCommands(): Promise<SonarrCommand[]> {
    return this.client.get<SonarrCommand[]>("command");
  }

  // Source: CommandController.cs - GetResourceById()
  async getCommandById(id: number): Promise<SonarrCommand> {
    return this.client.get<SonarrCommand>(`command/${id}`);
  }

  // --- System ---
  // Source: SystemController.cs - GetStatus()
  async getSystemStatus(): Promise<SonarrSystemStatus> {
    return this.client.get<SonarrSystemStatus>("system/status");
  }

  // Source: HealthController.cs - GetHealth()
  async getHealth(): Promise<SonarrHealthCheck[]> {
    return this.client.get<SonarrHealthCheck[]>("health");
  }

  // --- Root Folders ---
  // Source: RootFolderController.cs
  async getRootFolders(): Promise<SonarrRootFolder[]> {
    return this.client.get<SonarrRootFolder[]>("rootfolder");
  }

  // --- Quality Profiles ---
  // Source: QualityProfileController.cs
  async getQualityProfiles(): Promise<SonarrQualityProfile[]> {
    return this.client.get<SonarrQualityProfile[]>("qualityprofile");
  }

  // --- Tags ---
  // Source: TagController.cs
  async getTags(): Promise<SonarrTag[]> {
    return this.client.get<SonarrTag[]>("tag");
  }
}
