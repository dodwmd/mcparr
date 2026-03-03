// Lidarr API v1 client.
// Methods map directly to controllers in the Lidarr source:
//   https://github.com/Lidarr/Lidarr/tree/develop/src/Lidarr.Api.V1

import { ArrClient, type PaginatedResponse } from "../arr-client.js";
import type { ArrAppConfig } from "../config.js";
import type {
  LidarrArtist,
  LidarrAlbum,
  LidarrTrack,
  LidarrQueueItem,
  LidarrHistoryRecord,
  LidarrHealthCheck,
  LidarrSystemStatus,
  LidarrCommand,
  LidarrRootFolder,
  LidarrTag,
  LidarrQualityProfile,
  LidarrMetadataProfile,
} from "./types.js";

export class LidarrClient {
  private client: ArrClient;

  constructor(config: ArrAppConfig) {
    // Lidarr uses API v1 - Source: Lidarr.Http/V1ApiControllerAttribute.cs
    this.client = new ArrClient(config, "v1");
  }

  // --- Artists ---
  // Source: ArtistController.cs - AllArtists()
  async getArtists(mbId?: string): Promise<LidarrArtist[]> {
    return this.client.get<LidarrArtist[]>("artist", {
      mbId: mbId,
    });
  }

  // Source: ArtistController.cs - GetResourceById()
  async getArtistById(id: number): Promise<LidarrArtist> {
    return this.client.get<LidarrArtist>(`artist/${id}`);
  }

  // Source: ArtistLookupController.cs - Search()
  async lookupArtist(term: string): Promise<LidarrArtist[]> {
    return this.client.get<LidarrArtist[]>("artist/lookup", { term });
  }

  // Source: ArtistController.cs - AddArtist()
  // Required fields from PostValidator: artistName, foreignArtistId, path or rootFolderPath, qualityProfileId, metadataProfileId
  async addArtist(artist: Partial<LidarrArtist>): Promise<LidarrArtist> {
    return this.client.post<LidarrArtist>("artist", artist);
  }

  // Source: ArtistController.cs - UpdateArtist()
  async updateArtist(artist: Partial<LidarrArtist> & { id: number }, moveFiles?: boolean): Promise<LidarrArtist> {
    return this.client.put<LidarrArtist>(`artist/${artist.id}`, artist, {
      moveFiles: moveFiles,
    });
  }

  // Source: ArtistController.cs - DeleteArtist()
  async deleteArtist(id: number, deleteFiles = false, addImportListExclusion = false): Promise<void> {
    await this.client.delete(`artist/${id}`, {
      deleteFiles,
      addImportListExclusion,
    });
  }

  // --- Albums ---
  // Source: AlbumController.cs - GetAlbums()
  async getAlbums(artistId?: number, albumIds?: number[], foreignAlbumId?: string): Promise<LidarrAlbum[]> {
    const params: Record<string, string | number | boolean | undefined> = {};
    if (artistId !== undefined) params.artistId = artistId;
    if (foreignAlbumId !== undefined) params.foreignAlbumId = foreignAlbumId;
    // albumIds is passed as repeated query params; for simplicity we use the artistId/foreignAlbumId path
    return this.client.get<LidarrAlbum[]>("album", params);
  }

  // Source: AlbumController.cs - GetResourceById() (inherited)
  async getAlbumById(id: number): Promise<LidarrAlbum> {
    return this.client.get<LidarrAlbum>(`album/${id}`);
  }

  // Source: AlbumLookupController.cs - Search()
  async lookupAlbum(term: string): Promise<LidarrAlbum[]> {
    return this.client.get<LidarrAlbum[]>("album/lookup", { term });
  }

  // --- Tracks ---
  // Source: TrackController.cs - GetTracks()
  async getTracks(artistId?: number, albumId?: number): Promise<LidarrTrack[]> {
    const params: Record<string, string | number | boolean | undefined> = {};
    if (artistId !== undefined) params.artistId = artistId;
    if (albumId !== undefined) params.albumId = albumId;
    return this.client.get<LidarrTrack[]>("track", params);
  }

  // --- Calendar ---
  // Source: CalendarController.cs - GetCalendar()
  // Defaults: start=today, end=today+2d, unmonitored=false
  async getCalendar(options?: {
    start?: string;
    end?: string;
    unmonitored?: boolean;
    includeArtist?: boolean;
  }): Promise<LidarrAlbum[]> {
    return this.client.get<LidarrAlbum[]>("calendar", {
      start: options?.start,
      end: options?.end,
      unmonitored: options?.unmonitored,
      includeArtist: options?.includeArtist ?? true,
    });
  }

  // --- Queue ---
  // Source: QueueController.cs - GetQueue()
  async getQueue(options?: {
    page?: number;
    pageSize?: number;
    includeArtist?: boolean;
    includeAlbum?: boolean;
  }): Promise<PaginatedResponse<LidarrQueueItem>> {
    return this.client.get<PaginatedResponse<LidarrQueueItem>>("queue", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeArtist: options?.includeArtist ?? true,
      includeAlbum: options?.includeAlbum ?? true,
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
  // Source: MissingController.cs - GetMissingAlbums()
  // Default sort: releaseDate descending
  async getWantedMissing(options?: {
    page?: number;
    pageSize?: number;
    includeArtist?: boolean;
    monitored?: boolean;
  }): Promise<PaginatedResponse<LidarrAlbum>> {
    return this.client.get<PaginatedResponse<LidarrAlbum>>("wanted/missing", {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeArtist: options?.includeArtist ?? true,
      monitored: options?.monitored ?? true,
      sortKey: "releaseDate",
      sortDirection: "descending",
    });
  }

  // --- History ---
  // Source: HistoryController.cs - GetHistory()
  // Default sort: date descending
  async getHistory(options?: {
    page?: number;
    pageSize?: number;
    includeArtist?: boolean;
    includeAlbum?: boolean;
    includeTrack?: boolean;
    albumId?: number;
  }): Promise<PaginatedResponse<LidarrHistoryRecord>> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      includeArtist: options?.includeArtist ?? true,
      includeAlbum: options?.includeAlbum ?? true,
      includeTrack: options?.includeTrack ?? false,
      sortKey: "date",
      sortDirection: "descending",
      albumId: options?.albumId,
    };
    return this.client.get<PaginatedResponse<LidarrHistoryRecord>>("history", params);
  }

  // Source: HistoryController.cs - GetHistorySince()
  async getHistorySince(date: string, includeArtist = true, includeAlbum = true): Promise<LidarrHistoryRecord[]> {
    return this.client.get<LidarrHistoryRecord[]>("history/since", {
      date,
      includeArtist,
      includeAlbum,
    });
  }

  // Source: HistoryController.cs - GetArtistHistory()
  async getArtistHistory(artistId: number, albumId?: number): Promise<LidarrHistoryRecord[]> {
    return this.client.get<LidarrHistoryRecord[]>("history/artist", {
      artistId,
      albumId,
      includeArtist: true,
      includeAlbum: true,
    });
  }

  // --- Commands ---
  // Source: CommandController.cs - StartCommand()
  // Common Lidarr commands:
  //   RefreshArtist, RescanArtist, AlbumSearch, ArtistSearch,
  //   RssSync, RenameFiles, RenameArtist, Backup, MissingAlbumSearch,
  //   CutoffUnmetAlbumSearch
  async executeCommand(name: string, params?: Record<string, unknown>): Promise<LidarrCommand> {
    return this.client.post<LidarrCommand>("command", { name, ...params });
  }

  // Source: CommandController.cs - GetStartedCommands()
  async getCommands(): Promise<LidarrCommand[]> {
    return this.client.get<LidarrCommand[]>("command");
  }

  // Source: CommandController.cs - GetResourceById()
  async getCommandById(id: number): Promise<LidarrCommand> {
    return this.client.get<LidarrCommand>(`command/${id}`);
  }

  // --- System ---
  // Source: SystemController.cs - GetStatus()
  async getSystemStatus(): Promise<LidarrSystemStatus> {
    return this.client.get<LidarrSystemStatus>("system/status");
  }

  // Source: HealthController.cs - GetHealth()
  async getHealth(): Promise<LidarrHealthCheck[]> {
    return this.client.get<LidarrHealthCheck[]>("health");
  }

  // --- Root Folders ---
  // Source: RootFolderController.cs
  async getRootFolders(): Promise<LidarrRootFolder[]> {
    return this.client.get<LidarrRootFolder[]>("rootfolder");
  }

  // --- Quality Profiles ---
  // Source: QualityProfileController.cs
  async getQualityProfiles(): Promise<LidarrQualityProfile[]> {
    return this.client.get<LidarrQualityProfile[]>("qualityprofile");
  }

  // --- Metadata Profiles ---
  // Source: MetadataProfileController.cs (Lidarr-specific)
  async getMetadataProfiles(): Promise<LidarrMetadataProfile[]> {
    return this.client.get<LidarrMetadataProfile[]>("metadataprofile");
  }

  // --- Tags ---
  // Source: TagController.cs
  async getTags(): Promise<LidarrTag[]> {
    return this.client.get<LidarrTag[]>("tag");
  }
}
