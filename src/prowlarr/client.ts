// Prowlarr API v1 client.
// Methods map directly to controllers in the Prowlarr source:
//   https://github.com/Prowlarr/Prowlarr/tree/develop/src/Prowlarr.Api.V1

import { ArrClient, type PaginatedResponse } from "../arr-client.js";
import type { ArrAppConfig } from "../config.js";
import type {
  ProwlarrIndexer,
  ProwlarrIndexerStatus,
  ProwlarrIndexerStats,
  ProwlarrRelease,
  ProwlarrApplication,
  ProwlarrAppProfile,
  ProwlarrHistoryRecord,
  ProwlarrHealthCheck,
  ProwlarrSystemStatus,
  ProwlarrCommand,
  ProwlarrTag,
} from "./types.js";

export class ProwlarrClient {
  private client: ArrClient;

  constructor(config: ArrAppConfig) {
    // Prowlarr uses API v1 - Source: Prowlarr.Http/V1ApiControllerAttribute.cs
    this.client = new ArrClient(config, "v1");
  }

  // --- Indexers ---
  // Source: IndexerController.cs - inherits ProviderControllerBase which provides GetAll via [HttpGet]
  async getIndexers(): Promise<ProwlarrIndexer[]> {
    return this.client.get<ProwlarrIndexer[]>("indexer");
  }

  // Source: IndexerController.cs - inherits GetResourceById from base
  async getIndexerById(id: number): Promise<ProwlarrIndexer> {
    return this.client.get<ProwlarrIndexer>(`indexer/${id}`);
  }

  // Source: IndexerController.cs - inherits CreateProvider [RestPostById] from ProviderControllerBase
  async addIndexer(indexer: Partial<ProwlarrIndexer>): Promise<ProwlarrIndexer> {
    return this.client.post<ProwlarrIndexer>("indexer", indexer);
  }

  // Source: IndexerController.cs - inherits UpdateProvider [RestPutById] from ProviderControllerBase
  async updateIndexer(indexer: Partial<ProwlarrIndexer> & { id: number }): Promise<ProwlarrIndexer> {
    return this.client.put<ProwlarrIndexer>(`indexer/${indexer.id}`, indexer);
  }

  // Source: IndexerController.cs - inherits DeleteProvider [RestDeleteById] from ProviderControllerBase
  async deleteIndexer(id: number): Promise<void> {
    await this.client.delete(`indexer/${id}`);
  }

  // --- Indexer Status ---
  // Source: IndexerStatusController.cs - GetAll()
  async getIndexerStatuses(): Promise<ProwlarrIndexerStatus[]> {
    return this.client.get<ProwlarrIndexerStatus[]>("indexerstatus");
  }

  // --- Indexer Stats ---
  // Source: IndexerStatsController.cs - GetAll()
  async getIndexerStats(options?: {
    startDate?: string;
    endDate?: string;
    indexers?: string;
    protocols?: string;
    tags?: string;
  }): Promise<ProwlarrIndexerStats> {
    return this.client.get<ProwlarrIndexerStats>("indexerstats", {
      startDate: options?.startDate,
      endDate: options?.endDate,
      indexers: options?.indexers,
      protocols: options?.protocols,
      tags: options?.tags,
    });
  }

  // --- Search ---
  // Source: SearchController.cs - GetAll() via [HttpGet]
  // Query params come from SearchResource.cs
  async search(options?: {
    query?: string;
    type?: string;
    indexerIds?: number[];
    categories?: number[];
    limit?: number;
    offset?: number;
  }): Promise<ProwlarrRelease[]> {
    const params: Record<string, string | number | boolean | undefined> = {
      query: options?.query,
      type: options?.type ?? "search",
      limit: options?.limit,
      offset: options?.offset,
    };
    // SearchResource.cs accepts indexerIds and categories as repeated query params
    // The ArrClient builds URL search params, so we pass comma-separated for array params
    if (options?.indexerIds && options.indexerIds.length > 0) {
      params.indexerIds = options.indexerIds.join(",");
    }
    if (options?.categories && options.categories.length > 0) {
      params.categories = options.categories.join(",");
    }
    return this.client.get<ProwlarrRelease[]>("search", params);
  }

  // --- Applications ---
  // Source: ApplicationController.cs - inherits ProviderControllerBase GetAll via [HttpGet]
  async getApplications(): Promise<ProwlarrApplication[]> {
    return this.client.get<ProwlarrApplication[]>("applications");
  }

  // --- App Profiles ---
  // Source: AppProfileController.cs - GetAll()
  async getAppProfiles(): Promise<ProwlarrAppProfile[]> {
    return this.client.get<ProwlarrAppProfile[]>("appprofile");
  }

  // Source: AppProfileController.cs - GetResourceById()
  async getAppProfileById(id: number): Promise<ProwlarrAppProfile> {
    return this.client.get<ProwlarrAppProfile>(`appprofile/${id}`);
  }

  // --- History ---
  // Source: HistoryController.cs - GetHistory()
  // Default sort: date descending
  async getHistory(options?: {
    page?: number;
    pageSize?: number;
    eventType?: number;
    successful?: boolean;
    indexerIds?: number[];
  }): Promise<PaginatedResponse<ProwlarrHistoryRecord>> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 20,
      sortKey: "date",
      sortDirection: "descending",
      successful: options?.successful,
      eventType: options?.eventType,
    };
    if (options?.indexerIds && options.indexerIds.length > 0) {
      params.indexerIds = options.indexerIds.join(",");
    }
    return this.client.get<PaginatedResponse<ProwlarrHistoryRecord>>("history", params);
  }

  // --- Commands ---
  // Source: CommandController.cs - StartCommand()
  // Common commands from Prowlarr source:
  //   ApplicationIndexerSync, IndexerRssSync, IndexerSearch
  async executeCommand(name: string, params?: Record<string, unknown>): Promise<ProwlarrCommand> {
    return this.client.post<ProwlarrCommand>("command", { name, ...params });
  }

  // Source: CommandController.cs - GetStartedCommands()
  async getCommands(): Promise<ProwlarrCommand[]> {
    return this.client.get<ProwlarrCommand[]>("command");
  }

  // Source: CommandController.cs - GetResourceById()
  async getCommandById(id: number): Promise<ProwlarrCommand> {
    return this.client.get<ProwlarrCommand>(`command/${id}`);
  }

  // --- System ---
  // Source: SystemController.cs - GetStatus()
  async getSystemStatus(): Promise<ProwlarrSystemStatus> {
    return this.client.get<ProwlarrSystemStatus>("system/status");
  }

  // --- Health ---
  // Source: HealthController.cs - GetHealth()
  async getHealth(): Promise<ProwlarrHealthCheck[]> {
    return this.client.get<ProwlarrHealthCheck[]>("health");
  }

  // --- Tags ---
  // Source: TagController.cs - GetAll()
  async getTags(): Promise<ProwlarrTag[]> {
    return this.client.get<ProwlarrTag[]>("tag");
  }
}
