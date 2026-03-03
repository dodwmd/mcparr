// TypeScript types for Prowlarr API v1 responses.
// Derived from actual Prowlarr source code:
//   - src/Prowlarr.Api.V1/Indexers/IndexerResource.cs
//   - src/Prowlarr.Api.V1/Indexers/IndexerStatusResource.cs
//   - src/Prowlarr.Api.V1/Indexers/IndexerStatsResource.cs
//   - src/Prowlarr.Api.V1/Indexers/IndexerCapabilityResource.cs
//   - src/Prowlarr.Api.V1/Search/ReleaseResource.cs
//   - src/Prowlarr.Api.V1/Search/SearchResource.cs
//   - src/Prowlarr.Api.V1/Applications/ApplicationResource.cs
//   - src/Prowlarr.Api.V1/Profiles/App/AppProfileResource.cs
//   - src/Prowlarr.Api.V1/History/HistoryResource.cs
//   - src/Prowlarr.Api.V1/Health/HealthResource.cs
//   - src/Prowlarr.Api.V1/System/SystemResource.cs
//   - src/Prowlarr.Api.V1/Commands/CommandResource.cs
//   - src/Prowlarr.Api.V1/Tags/TagResource.cs
//   - src/Prowlarr.Api.V1/ProviderResource.cs

// Source: NzbDrone.Core.Indexers.DownloadProtocol
export type DownloadProtocol = "usenet" | "torrent";

// Source: NzbDrone.Core.Indexers.IndexerPrivacy
export type IndexerPrivacy = "public" | "private" | "semiPublic";

// Source: Prowlarr.Api.V1/Indexers/IndexerCapabilityResource.cs
export interface ProwlarrIndexerCapability {
  limitsMax?: number;
  limitsDefault?: number;
  categories?: IndexerCategory[];
  supportsRawSearch: boolean;
  searchParams?: string[];
  tvSearchParams?: string[];
  movieSearchParams?: string[];
  musicSearchParams?: string[];
  bookSearchParams?: string[];
}

// Source: NzbDrone.Core.Indexers.IndexerCategory (used by IndexerCapabilityResource)
export interface IndexerCategory {
  id: number;
  name: string;
  subCategories?: IndexerCategory[];
}

// Source: Prowlarr.Http.ClientSchema.Field (used by ProviderResource)
export interface ProviderField {
  order: number;
  name: string;
  label: string;
  value: unknown;
  type: string;
  advanced: boolean;
  selectOptions?: unknown[];
  helpText?: string;
  helpLink?: string;
}

// Source: NzbDrone.Core.ThingiProvider.ProviderMessage (used by ProviderResource)
export interface ProviderMessage {
  message: string;
  type: string;
}

// Source: Prowlarr.Api.V1/Indexers/IndexerResource.cs
// Extends ProviderResource<IndexerResource> from ProviderResource.cs
export interface ProwlarrIndexer {
  id: number;
  name: string;
  // Fields from ProviderResource.cs
  fields: ProviderField[];
  implementationName: string;
  implementation: string;
  configContract: string;
  infoLink: string;
  message?: ProviderMessage;
  tags: number[];
  presets?: ProwlarrIndexer[];
  // Fields from IndexerResource.cs
  indexerUrls: string[];
  legacyUrls: string[];
  definitionName: string;
  description: string;
  language: string;
  encoding?: string;
  enable: boolean;
  redirect: boolean;
  supportsRss: boolean;
  supportsSearch: boolean;
  supportsRedirect: boolean;
  supportsPagination: boolean;
  appProfileId: number;
  protocol: DownloadProtocol;
  privacy: IndexerPrivacy;
  capabilities: ProwlarrIndexerCapability;
  priority: number;
  downloadClientId: number;
  added: string;
  status?: ProwlarrIndexerStatus;
  sortName: string;
}

// Source: Prowlarr.Api.V1/Indexers/IndexerStatusResource.cs
export interface ProwlarrIndexerStatus {
  id: number;
  indexerId: number;
  disabledTill?: string;
  mostRecentFailure?: string;
  initialFailure?: string;
}

// Source: Prowlarr.Api.V1/Indexers/IndexerStatsResource.cs
// Inner types from NzbDrone.Core.IndexerStats
export interface ProwlarrIndexerStatistics {
  indexerId: number;
  indexerName: string;
  averageResponseTime: number;
  numberOfQueries: number;
  numberOfGrabs: number;
  numberOfRssQueries: number;
  numberOfAuthQueries: number;
  numberOfFailedQueries: number;
  numberOfFailedGrabs: number;
  numberOfElapsedQueries: number;
}

export interface ProwlarrUserAgentStatistics {
  userAgent: string;
  numberOfQueries: number;
  numberOfGrabs: number;
}

export interface ProwlarrHostStatistics {
  host: string;
  numberOfQueries: number;
  numberOfGrabs: number;
}

export interface ProwlarrIndexerStats {
  indexers: ProwlarrIndexerStatistics[];
  userAgents: ProwlarrUserAgentStatistics[];
  hosts: ProwlarrHostStatistics[];
}

// Source: Prowlarr.Api.V1/Search/ReleaseResource.cs
export interface ProwlarrRelease {
  id: number;
  guid: string;
  age: number;
  ageHours: number;
  ageMinutes: number;
  size: number;
  files?: number;
  grabs?: number;
  indexerId: number;
  indexer: string;
  subGroup?: string;
  releaseHash?: string;
  title: string;
  sortTitle: string;
  imdbId: number;
  tmdbId: number;
  tvdbId: number;
  tvMazeId: number;
  publishDate: string;
  commentUrl?: string;
  downloadUrl?: string;
  infoUrl?: string;
  posterUrl?: string;
  indexerFlags: string[];
  categories: IndexerCategory[];
  magnetUrl?: string;
  infoHash?: string;
  seeders?: number;
  leechers?: number;
  protocol: DownloadProtocol;
  fileName: string;
  downloadClientId?: number;
}

// Source: Prowlarr.Api.V1/Applications/ApplicationResource.cs
// Extends ProviderResource<ApplicationResource> from ProviderResource.cs
// Source: NzbDrone.Core.Applications.ApplicationSyncLevel
export type ApplicationSyncLevel = "disabled" | "addOnly" | "fullSync";

export interface ProwlarrApplication {
  id: number;
  name: string;
  // Fields from ProviderResource.cs
  fields: ProviderField[];
  implementationName: string;
  implementation: string;
  configContract: string;
  infoLink: string;
  message?: ProviderMessage;
  tags: number[];
  // Fields from ApplicationResource.cs
  syncLevel: ApplicationSyncLevel;
  testCommand?: string;
}

// Source: Prowlarr.Api.V1/Profiles/App/AppProfileResource.cs
export interface ProwlarrAppProfile {
  id: number;
  name: string;
  enableRss: boolean;
  enableAutomaticSearch: boolean;
  enableInteractiveSearch: boolean;
  minimumSeeders: number;
}

// Source: NzbDrone.Core.History.HistoryEventType
// Prowlarr-specific: indexer query/grab/release events
export type ProwlarrHistoryEventType =
  | "indexerQuery"
  | "releaseGrabbed"
  | "indexerRss"
  | "indexerAuth";

// Source: Prowlarr.Api.V1/History/HistoryResource.cs
export interface ProwlarrHistoryRecord {
  id: number;
  indexerId: number;
  date: string;
  downloadId?: string;
  successful: boolean;
  eventType: ProwlarrHistoryEventType;
  data?: Record<string, string>;
}

// Source: Prowlarr.Api.V1/Health/HealthResource.cs
export interface ProwlarrHealthCheck {
  id: number;
  source: string;
  type: string;   // "ok" | "notice" | "warning" | "error" - Source: NzbDrone.Core.HealthCheck.HealthCheckResult
  message: string;
  wikiUrl?: string;
}

// Source: Prowlarr.Api.V1/System/SystemResource.cs
export interface ProwlarrSystemStatus {
  appName: string;
  instanceName: string;
  version: string;
  buildTime: string;
  isDebug: boolean;
  isProduction: boolean;
  isAdmin: boolean;
  isUserInteractive: boolean;
  startupPath: string;
  appData: string;
  osName: string;
  osVersion: string;
  isNetCore: boolean;
  isLinux: boolean;
  isOsx: boolean;
  isWindows: boolean;
  isDocker: boolean;
  mode: string;
  branch: string;
  databaseType: string;
  databaseVersion: string;
  authentication: string;
  migrationVersion: number;
  urlBase: string;
  runtimeVersion: string;
  runtimeName: string;
  startTime: string;
  packageVersion?: string;
  packageAuthor?: string;
  packageUpdateMechanism?: string;
  packageUpdateMechanismMessage?: string;
}

// Source: Prowlarr.Api.V1/Commands/CommandResource.cs
// Source: NzbDrone.Core.Messaging.Commands.CommandStatus
export type CommandStatus = "queued" | "started" | "completed" | "failed" | "cancelled" | "orphaned";

// Source: NzbDrone.Core.Messaging.Commands.CommandPriority
export type CommandPriority = "normal" | "high" | "low";

// Source: NzbDrone.Core.Messaging.Commands.CommandTrigger
export type CommandTrigger = "unspecified" | "manual" | "scheduled";

export interface ProwlarrCommand {
  id: number;
  name: string;
  commandName: string;
  message?: string;
  body?: unknown;
  priority: CommandPriority;
  status: CommandStatus;
  queued: string;
  started?: string;
  ended?: string;
  duration?: string;
  exception?: string;
  trigger: CommandTrigger;
  clientUserAgent?: string;
  stateChangeTime?: string;
  sendUpdatesToClient: boolean;
  updateScheduledTask: boolean;
  lastExecutionTime?: string;
}

// Source: Prowlarr.Api.V1/Tags/TagResource.cs
export interface ProwlarrTag {
  id: number;
  label: string;
}
