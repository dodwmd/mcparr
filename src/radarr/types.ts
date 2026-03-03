// TypeScript types for Radarr API v3 responses.
// Derived from actual Radarr source code:
//   - src/Radarr.Api.V3/Movies/MovieResource.cs
//   - src/Radarr.Api.V3/Movies/MovieStatisticsResource.cs
//   - src/Radarr.Api.V3/Movies/MovieCollectionResource.cs
//   - src/Radarr.Api.V3/Movies/AlternativeTitleResource.cs
//   - src/Radarr.Api.V3/MovieFiles/MovieFileResource.cs
//   - src/Radarr.Api.V3/Queue/QueueResource.cs
//   - src/Radarr.Api.V3/History/HistoryResource.cs
//   - src/Radarr.Api.V3/Health/HealthResource.cs
//   - src/Radarr.Api.V3/System/SystemResource.cs
//   - src/Radarr.Api.V3/Commands/CommandResource.cs
//   - src/Radarr.Api.V3/RootFolders/RootFolderResource.cs
//   - src/Radarr.Api.V3/Tags/TagResource.cs
//   - src/Radarr.Api.V3/Profiles/Quality/QualityProfileResource.cs

// Source: NzbDrone.Core.Movies.MovieStatusType
export type MovieStatusType = "tba" | "announced" | "inCinemas" | "released" | "deleted";

// Source: NzbDrone.Core.MediaCover.MediaCover
export interface MediaCover {
  coverType: string;
  url: string;
  remoteUrl?: string;
}

// Source: NzbDrone.Core.Movies.Ratings
export interface Ratings {
  votes: number;
  value: number;
}

// Source: Radarr.Api.V3/Movies/AlternativeTitleResource.cs
export interface AlternativeTitleResource {
  id: number;
  sourceType: string;
  movieMetadataId: number;
  title: string;
  cleanTitle?: string;
}

// Source: NzbDrone.Core.Movies.AddMovieOptions
export interface AddMovieOptions {
  searchForMovie?: boolean;
  ignoreEpisodesWithFiles?: boolean;
  ignoreEpisodesWithoutFiles?: boolean;
  monitor?: string;
}

// Source: Radarr.Api.V3/Movies/MovieCollectionResource.cs
export interface MovieCollectionResource {
  title: string;
  tmdbId: number;
}

// Source: Radarr.Api.V3/Movies/MovieStatisticsResource.cs
export interface MovieStatisticsResource {
  movieFileCount: number;
  sizeOnDisk: number;
  releaseGroups: string[];
}

// Source: Radarr.Api.V3/Movies/MovieResource.cs
export interface RadarrMovie {
  id: number;
  title: string;
  originalTitle?: string;
  originalLanguage?: { id: number; name: string };
  alternateTitles?: AlternativeTitleResource[];
  secondaryYear?: number;
  secondaryYearSourceId?: number;
  sortTitle: string;
  sizeOnDisk?: number;
  status: MovieStatusType;
  overview: string;
  inCinemas?: string;
  physicalRelease?: string;
  digitalRelease?: string;
  releaseDate?: string;
  physicalReleaseNote?: string;
  images: MediaCover[];
  website?: string;
  remotePoster?: string;
  year: number;
  youTubeTrailerId?: string;
  studio?: string;
  path: string;
  qualityProfileId: number;
  hasFile?: boolean;
  movieFileId: number;
  monitored: boolean;
  minimumAvailability: MovieStatusType;
  isAvailable: boolean;
  folderName?: string;
  runtime: number;
  cleanTitle: string;
  imdbId?: string;
  tmdbId: number;
  titleSlug: string;
  rootFolderPath?: string;
  folder?: string;
  certification?: string;
  genres: string[];
  keywords?: string[];
  tags: number[];
  added: string;
  addOptions?: AddMovieOptions;
  ratings?: Ratings;
  movieFile?: RadarrMovieFile;
  collection?: MovieCollectionResource;
  popularity?: number;
  lastSearchTime?: string;
  statistics?: MovieStatisticsResource;
}

// Source: Radarr.Api.V3/MovieFiles/MovieFileResource.cs
export interface RadarrMovieFile {
  id: number;
  movieId: number;
  relativePath: string;
  path: string;
  size: number;
  dateAdded: string;
  sceneName?: string;
  releaseGroup?: string;
  edition?: string;
  languages?: unknown[];
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  indexerFlags?: number;
  mediaInfo?: unknown;
  originalFilePath?: string;
  qualityCutoffNotMet?: boolean;
}

// Source: Radarr.Api.V3/Queue/QueueResource.cs
export interface RadarrQueueItem {
  id: number;
  movieId?: number;
  movie?: RadarrMovie;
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
}

// Source: NzbDrone.Core.History.MovieHistoryEventType
// Grabbed=1, DownloadFolderImported=3, DownloadFailed=4,
// MovieFileDeleted=6, MovieFolderImported=7, MovieFileRenamed=8,
// DownloadIgnored=9
export type MovieHistoryEventType =
  | "grabbed"
  | "downloadFolderImported"
  | "downloadFailed"
  | "movieFileDeleted"
  | "movieFolderImported"
  | "movieFileRenamed"
  | "downloadIgnored";

// Source: Radarr.Api.V3/History/HistoryResource.cs
export interface RadarrHistoryRecord {
  id: number;
  movieId: number;
  sourceTitle: string;
  languages?: { id: number; name: string }[];
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  qualityCutoffNotMet: boolean;
  date: string;
  downloadId?: string;
  eventType: MovieHistoryEventType;
  data?: Record<string, string>;
  movie?: RadarrMovie;
}

// Source: Radarr.Api.V3/Health/HealthResource.cs
export interface RadarrHealthCheck {
  id: number;
  source: string;
  type: string; // "ok" | "notice" | "warning" | "error" - Source: NzbDrone.Core.HealthCheck.HealthCheckResult
  message: string;
  wikiUrl?: string;
}

// Source: Radarr.Api.V3/System/SystemResource.cs
export interface RadarrSystemStatus {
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

// Source: Radarr.Api.V3/Commands/CommandResource.cs
// Source: NzbDrone.Core.Messaging.Commands.CommandStatus
export type CommandStatus = "queued" | "started" | "completed" | "failed" | "cancelled" | "orphaned";

// Source: NzbDrone.Core.Messaging.Commands.CommandResult
export type CommandResult = "unknown" | "successful" | "unsuccessful";

export interface RadarrCommand {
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
  clientUserAgent?: string;
  stateChangeTime?: string;
  sendUpdatesToClient: boolean;
  updateScheduledTask: boolean;
  lastExecutionTime?: string;
}

// Source: Radarr.Api.V3/RootFolders/RootFolderResource.cs
export interface RadarrRootFolder {
  id: number;
  path: string;
  accessible: boolean;
  freeSpace?: number;
  unmappedFolders?: { name: string; path: string }[];
}

// Source: Radarr.Api.V3/Tags/TagResource.cs
export interface RadarrTag {
  id: number;
  label: string;
}

// Source: Radarr.Api.V3/Profiles/Quality/QualityProfileResource.cs
// Assumption: keeping minimal fields since the full profile is complex with nested items/cutoff/formatItems
export interface RadarrQualityProfile {
  id: number;
  name: string;
  upgradeAllowed: boolean;
  cutoff: number;
  minFormatScore: number;
  cutoffFormatScore: number;
  minUpgradeFormatScore: number;
  // items is a complex nested structure, keeping as unknown for now
  items: unknown[];
  formatItems?: unknown[];
  language?: { id: number; name: string };
}
