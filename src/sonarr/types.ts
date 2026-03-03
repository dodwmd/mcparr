// TypeScript types for Sonarr API v3 responses.
// Derived from actual Sonarr source code:
//   - src/Sonarr.Api.V3/Series/SeriesResource.cs
//   - src/Sonarr.Api.V3/Episodes/EpisodeResource.cs
//   - src/Sonarr.Api.V3/Queue/QueueResource.cs
//   - src/Sonarr.Api.V3/History/HistoryResource.cs
//   - src/Sonarr.Api.V3/Health/HealthResource.cs
//   - src/Sonarr.Api.V3/System/SystemResource.cs
//   - src/Sonarr.Api.V3/Commands/CommandResource.cs
//   - src/Sonarr.Api.V3/RootFolders/RootFolderResource.cs
//   - src/Sonarr.Api.V3/Tags/TagResource.cs

// Source: NzbDrone.Core.Tv.SeriesStatusType
export type SeriesStatusType = "continuing" | "ended" | "upcoming" | "deleted";

// Source: NzbDrone.Core.Tv.SeriesTypes
export type SeriesType = "standard" | "daily" | "anime";

// Source: NzbDrone.Core.Tv.NewItemMonitorTypes
export type NewItemMonitorTypes = "all" | "none";

// Source: NzbDrone.Core.MediaCover.MediaCover
export interface MediaCover {
  coverType: string;
  url: string;
  remoteUrl?: string;
}

// Source: NzbDrone.Core.Tv.Ratings
export interface Ratings {
  votes: number;
  value: number;
}

// Source: Sonarr.Api.V3/Series/SeasonResource.cs
export interface SeasonResource {
  seasonNumber: number;
  monitored: boolean;
  statistics?: SeasonStatisticsResource;
  images?: MediaCover[];
}

export interface SeasonStatisticsResource {
  previousAiring?: string;
  nextAiring?: string;
  episodeFileCount: number;
  episodeCount: number;
  totalEpisodeCount: number;
  sizeOnDisk: number;
  releaseGroups: string[];
  percentOfEpisodes: number;
}

export interface SeriesStatisticsResource {
  seasonCount: number;
  episodeFileCount: number;
  episodeCount: number;
  totalEpisodeCount: number;
  sizeOnDisk: number;
  releaseGroups: string[];
  percentOfEpisodes: number;
}

// Source: Sonarr.Api.V3/Series/AlternateTitleResource.cs
export interface AlternateTitleResource {
  title: string;
  seasonNumber?: number;
  sceneSeasonNumber?: number;
  sceneOrigin?: string;
  comment?: string;
}

// Source: NzbDrone.Core.Tv.AddSeriesOptions
export interface AddSeriesOptions {
  monitor?: string;
  searchForMissingEpisodes?: boolean;
  searchForCutoffUnmetEpisodes?: boolean;
}

// Source: Sonarr.Api.V3/Series/SeriesResource.cs
export interface SonarrSeries {
  id: number;
  title: string;
  alternateTitles?: AlternateTitleResource[];
  sortTitle: string;
  status: SeriesStatusType;
  ended: boolean;
  profileName?: string;
  overview: string;
  nextAiring?: string;
  previousAiring?: string;
  network: string;
  airTime?: string;
  images: MediaCover[];
  originalLanguage?: { id: number; name: string };
  remotePoster?: string;
  seasons: SeasonResource[];
  year: number;
  path: string;
  qualityProfileId: number;
  seasonFolder: boolean;
  monitored: boolean;
  monitorNewItems: NewItemMonitorTypes;
  useSceneNumbering: boolean;
  runtime: number;
  tvdbId: number;
  tvRageId: number;
  tvMazeId: number;
  tmdbId: number;
  firstAired?: string;
  lastAired?: string;
  seriesType: SeriesType;
  cleanTitle: string;
  imdbId?: string;
  titleSlug: string;
  rootFolderPath?: string;
  folder?: string;
  certification?: string;
  genres: string[];
  tags: number[];
  added: string;
  addOptions?: AddSeriesOptions;
  ratings?: Ratings;
  statistics?: SeriesStatisticsResource;
}

// Source: Sonarr.Api.V3/Episodes/EpisodeResource.cs
export interface SonarrEpisode {
  id: number;
  seriesId: number;
  tvdbId: number;
  episodeFileId: number;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  airDate?: string;
  airDateUtc?: string;
  lastSearchTime?: string;
  runtime: number;
  finaleType?: string;
  overview?: string;
  episodeFile?: SonarrEpisodeFile;
  hasFile: boolean;
  monitored: boolean;
  absoluteEpisodeNumber?: number;
  sceneAbsoluteEpisodeNumber?: number;
  sceneEpisodeNumber?: number;
  sceneSeasonNumber?: number;
  unverifiedSceneNumbering: boolean;
  series?: SonarrSeries;
  images?: MediaCover[];
}

// Source: Sonarr.Api.V3/EpisodeFiles/EpisodeFileResource.cs
export interface SonarrEpisodeFile {
  id: number;
  seriesId: number;
  seasonNumber: number;
  relativePath: string;
  path: string;
  size: number;
  dateAdded: string;
  // Assumption: quality and language fields are complex nested objects,
  // keeping as generic for now since their exact shape varies
  quality: unknown;
  languages: unknown[];
  mediaInfo?: unknown;
}

// Source: Sonarr.Api.V3/Queue/QueueResource.cs
export interface SonarrQueueItem {
  id: number;
  seriesId?: number;
  episodeId?: number;
  seasonNumber?: number;
  series?: SonarrSeries;
  episode?: SonarrEpisode;
  languages?: { id: number; name: string }[];
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  size: number;
  title: string;
  // Source: QueueResource.cs uses obsolete Sizeleft/Timeleft (lowercase L)
  sizeleft: number;
  timeleft?: string;
  estimatedCompletionTime?: string;
  added?: string;
  status: string;
  trackedDownloadStatus?: string;
  trackedDownloadState?: string;
  statusMessages?: { title: string; messages: string[] }[];
  errorMessage?: string;
  downloadId?: string;
  protocol: string;
  downloadClient?: string;
  downloadClientHasPostImportCategory?: boolean;
  indexer?: string;
  outputPath?: string;
  episodeHasFile?: boolean;
}

// Source: Sonarr.Api.V3/Queue/QueueStatusResource.cs
export interface SonarrQueueStatus {
  totalCount: number;
  count: number;
  unknownCount: number;
  errors: boolean;
  warnings: boolean;
  unknownErrors: boolean;
  unknownWarnings: boolean;
}

// Source: NzbDrone.Core.History.EpisodeHistoryEventType
// Grabbed=1, SeriesFolderImported=2, DownloadFolderImported=3,
// DownloadFailed=4, EpisodeFileDeleted=5, EpisodeFileRenamed=6, DownloadIgnored=7
export type EpisodeHistoryEventType =
  | "grabbed"
  | "seriesFolderImported"
  | "downloadFolderImported"
  | "downloadFailed"
  | "episodeFileDeleted"
  | "episodeFileRenamed"
  | "downloadIgnored";

// Source: Sonarr.Api.V3/History/HistoryResource.cs
export interface SonarrHistoryRecord {
  id: number;
  episodeId: number;
  seriesId: number;
  sourceTitle: string;
  languages?: { id: number; name: string }[];
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  qualityCutoffNotMet: boolean;
  date: string;
  downloadId?: string;
  eventType: EpisodeHistoryEventType;
  data?: Record<string, string>;
  episode?: SonarrEpisode;
  series?: SonarrSeries;
}

// Source: Sonarr.Api.V3/Health/HealthResource.cs
export interface SonarrHealthCheck {
  id: number;
  source: string;
  type: string;   // "ok" | "notice" | "warning" | "error" - Source: NzbDrone.Core.HealthCheck.HealthCheckResult
  message: string;
  wikiUrl?: string;
}

// Source: Sonarr.Api.V3/System/SystemResource.cs
export interface SonarrSystemStatus {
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
  isContainerized: boolean;
  mode: string;
  branch: string;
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

// Source: Sonarr.Api.V3/Commands/CommandResource.cs
// Source: NzbDrone.Core.Messaging.Commands.CommandStatus
export type CommandStatus = "queued" | "started" | "completed" | "failed" | "cancelled" | "orphaned";

// Source: NzbDrone.Core.Messaging.Commands.CommandResult
export type CommandResult = "unknown" | "successful" | "unsuccessful";

export interface SonarrCommand {
  id: number;
  name: string;
  commandName: string;
  message?: string;
  body?: unknown;
  priority: string;
  status: CommandStatus;
  result: CommandResult;
  queued: string;
  started?: string;
  ended?: string;
  duration?: string;
  exception?: string;
  trigger: string;
  stateChangeTime?: string;
  sendUpdatesToClient: boolean;
  updateScheduledTask: boolean;
  lastExecutionTime?: string;
}

// Source: Sonarr.Api.V3/RootFolders/RootFolderResource.cs
export interface SonarrRootFolder {
  id: number;
  path: string;
  accessible: boolean;
  freeSpace?: number;
  totalSpace?: number;
}

// Source: Sonarr.Api.V3/Tags/TagResource.cs
export interface SonarrTag {
  id: number;
  label: string;
}

// Source: Sonarr.Api.V3/Profiles/Quality/QualityProfileResource.cs
// Assumption: keeping minimal fields since the full profile is complex with nested items/cutoff
export interface SonarrQualityProfile {
  id: number;
  name: string;
  upgradeAllowed: boolean;
  cutoff: number;
  // items is a complex nested structure, keeping as unknown for now
  items: unknown[];
}
