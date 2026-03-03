// TypeScript types for Lidarr API v1 responses.
// Derived from actual Lidarr source code:
//   - src/Lidarr.Api.V1/Artist/ArtistResource.cs
//   - src/Lidarr.Api.V1/Artist/ArtistStatisticsResource.cs
//   - src/Lidarr.Api.V1/Albums/AlbumResource.cs
//   - src/Lidarr.Api.V1/Albums/AlbumStatisticsResource.cs
//   - src/Lidarr.Api.V1/Tracks/TrackResource.cs
//   - src/Lidarr.Api.V1/Queue/QueueResource.cs
//   - src/Lidarr.Api.V1/Queue/QueueStatusResource.cs
//   - src/Lidarr.Api.V1/History/HistoryResource.cs
//   - src/Lidarr.Api.V1/Health/HealthResource.cs
//   - src/Lidarr.Api.V1/System/SystemResource.cs
//   - src/Lidarr.Api.V1/Commands/CommandResource.cs
//   - src/Lidarr.Api.V1/RootFolders/RootFolderResource.cs
//   - src/Lidarr.Api.V1/Tags/TagResource.cs
//   - src/Lidarr.Api.V1/Profiles/Quality/QualityProfileResource.cs
//   - src/Lidarr.Api.V1/Profiles/Metadata/MetadataProfileResource.cs

// Source: NzbDrone.Core.Music.ArtistStatusType
export type ArtistStatusType = "continuing" | "ended";

// Source: NzbDrone.Core.Music.NewItemMonitorTypes
export type NewItemMonitorTypes = "all" | "none" | "new";

// Source: NzbDrone.Core.MediaCover.MediaCover
export interface MediaCover {
  coverType: string;
  url: string;
  remoteUrl?: string;
}

// Source: NzbDrone.Core.Music.Ratings
export interface Ratings {
  votes: number;
  value: number;
}

// Source: NzbDrone.Core.Music.Links
export interface Links {
  url: string;
  name: string;
}

// Source: NzbDrone.Core.Music.Member
export interface Member {
  name: string;
  instrument: string;
  images?: MediaCover[];
}

// Source: Lidarr.Api.V1/Artist/ArtistStatisticsResource.cs
export interface ArtistStatisticsResource {
  albumCount: number;
  trackFileCount: number;
  trackCount: number;
  totalTrackCount: number;
  sizeOnDisk: number;
  percentOfTracks: number;
}

// Source: NzbDrone.Core.Music.AddArtistOptions
export interface AddArtistOptions {
  monitor?: string;
  albumsToMonitor?: string[];
  monitored?: boolean;
  searchForMissingAlbums?: boolean;
}

// Source: Lidarr.Api.V1/Artist/ArtistResource.cs
export interface LidarrArtist {
  id: number;
  status: ArtistStatusType;
  ended: boolean;
  artistName: string;
  foreignArtistId: string;
  mbId: string;
  tadbId: number;
  discogsId: number;
  allMusicId: string;
  overview: string;
  artistType: string;
  disambiguation: string;
  links: Links[];
  nextAlbum?: LidarrAlbum;
  lastAlbum?: LidarrAlbum;
  images: MediaCover[];
  members: Member[];
  remotePoster?: string;
  path: string;
  qualityProfileId: number;
  metadataProfileId: number;
  monitored: boolean;
  monitorNewItems: NewItemMonitorTypes;
  rootFolderPath?: string;
  folder?: string;
  genres: string[];
  cleanName: string;
  sortName: string;
  tags: number[];
  added: string;
  addOptions?: AddArtistOptions;
  ratings?: Ratings;
  statistics?: ArtistStatisticsResource;
}

// Source: Lidarr.Api.V1/Albums/AlbumStatisticsResource.cs
export interface AlbumStatisticsResource {
  trackFileCount: number;
  trackCount: number;
  totalTrackCount: number;
  sizeOnDisk: number;
  percentOfTracks: number;
}

// Source: Lidarr.Api.V1/Albums/AlbumResource.cs - AlbumReleaseResource
export interface AlbumReleaseResource {
  id: number;
  albumId: number;
  foreignReleaseId: string;
  title: string;
  status: string;
  duration: number;
  trackCount: number;
  media: MediumResource[];
  mediumCount: number;
  disambiguation: string;
  country: string[];
  label: string[];
  format: string;
  monitored: boolean;
}

// Source: Lidarr.Api.V1/Albums/AlbumResource.cs - MediumResource
export interface MediumResource {
  mediumNumber: number;
  mediumName: string;
  mediumFormat: string;
}

// Source: Lidarr.Api.V1/Albums/AlbumResource.cs - AddAlbumOptions
export interface AddAlbumOptions {
  addType?: string;
  searchForNewAlbum?: boolean;
}

// Source: Lidarr.Api.V1/Albums/AlbumResource.cs
export interface LidarrAlbum {
  id: number;
  title: string;
  disambiguation: string;
  overview: string;
  artistId: number;
  foreignAlbumId: string;
  monitored: boolean;
  anyReleaseOk: boolean;
  profileId: number;
  duration: number;
  albumType: string;
  secondaryTypes: string[];
  mediumCount: number;
  ratings?: Ratings;
  releaseDate?: string;
  releases: AlbumReleaseResource[];
  genres: string[];
  media: MediumResource[];
  artist?: LidarrArtist;
  images: MediaCover[];
  links: Links[];
  lastSearchTime?: string;
  statistics?: AlbumStatisticsResource;
  addOptions?: AddAlbumOptions;
  remoteCover?: string;
}

// Source: Lidarr.Api.V1/Tracks/TrackResource.cs
export interface LidarrTrack {
  id: number;
  artistId: number;
  foreignTrackId: string;
  foreignRecordingId: string;
  trackFileId: number;
  albumId: number;
  explicit: boolean;
  absoluteTrackNumber: number;
  trackNumber: string;
  title: string;
  duration: number;
  mediumNumber: number;
  hasFile: boolean;
  artist?: LidarrArtist;
  ratings?: Ratings;
}

// Source: Lidarr.Api.V1/Queue/QueueResource.cs
export interface LidarrQueueItem {
  id: number;
  artistId?: number;
  albumId?: number;
  artist?: LidarrArtist;
  album?: LidarrAlbum;
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  size: number;
  title: string;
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
  trackFileCount?: number;
  trackHasFileCount?: number;
  downloadForced?: boolean;
}

// Source: Lidarr.Api.V1/Queue/QueueStatusResource.cs
export interface LidarrQueueStatus {
  totalCount: number;
  count: number;
  unknownCount: number;
  errors: boolean;
  warnings: boolean;
  unknownErrors: boolean;
  unknownWarnings: boolean;
}

// Source: NzbDrone.Core.History.EntityHistoryEventType
// Grabbed=1, AlbumImportIncomplete=2, DownloadImported=3,
// DownloadFailed=4, TrackFileDeleted=5, TrackFileRenamed=6,
// DownloadIgnored=7, TrackFileRetagged=8
export type EntityHistoryEventType =
  | "grabbed"
  | "albumImportIncomplete"
  | "downloadImported"
  | "downloadFailed"
  | "trackFileDeleted"
  | "trackFileRenamed"
  | "downloadIgnored"
  | "trackFileRetagged";

// Source: Lidarr.Api.V1/History/HistoryResource.cs
export interface LidarrHistoryRecord {
  id: number;
  albumId: number;
  artistId: number;
  trackId: number;
  sourceTitle: string;
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  qualityCutoffNotMet: boolean;
  date: string;
  downloadId?: string;
  eventType: EntityHistoryEventType;
  data?: Record<string, string>;
  album?: LidarrAlbum;
  artist?: LidarrArtist;
  track?: LidarrTrack;
}

// Source: Lidarr.Api.V1/Health/HealthResource.cs
export interface LidarrHealthCheck {
  id: number;
  source: string;
  type: string; // "ok" | "notice" | "warning" | "error" - Source: NzbDrone.Core.HealthCheck.HealthCheckResult
  message: string;
  wikiUrl?: string;
}

// Source: Lidarr.Api.V1/System/SystemResource.cs
export interface LidarrSystemStatus {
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

// Source: Lidarr.Api.V1/Commands/CommandResource.cs
// Source: NzbDrone.Core.Messaging.Commands.CommandStatus
export type CommandStatus = "queued" | "started" | "completed" | "failed" | "cancelled" | "orphaned";

// Source: NzbDrone.Core.Messaging.Commands.CommandResult
export type CommandResult = "unknown" | "successful" | "unsuccessful";

export interface LidarrCommand {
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

// Source: Lidarr.Api.V1/RootFolders/RootFolderResource.cs
export interface LidarrRootFolder {
  id: number;
  name: string;
  path: string;
  defaultMetadataProfileId: number;
  defaultQualityProfileId: number;
  defaultMonitorOption: string;
  defaultNewItemMonitorOption: string;
  defaultTags: number[];
  accessible: boolean;
  freeSpace?: number;
  totalSpace?: number;
}

// Source: Lidarr.Api.V1/Tags/TagResource.cs
export interface LidarrTag {
  id: number;
  label: string;
}

// Source: Lidarr.Api.V1/Profiles/Quality/QualityProfileResource.cs
// Assumption: keeping minimal fields since the full profile is complex with nested items/cutoff
export interface LidarrQualityProfile {
  id: number;
  name: string;
  upgradeAllowed: boolean;
  cutoff: number;
  // items is a complex nested structure, keeping as unknown for now
  items: unknown[];
}

// Source: Lidarr.Api.V1/Profiles/Metadata/MetadataProfileResource.cs
// Lidarr-specific: controls which album types (primary/secondary) and release statuses are included
export interface LidarrMetadataProfile {
  id: number;
  name: string;
  primaryAlbumTypes: { albumType: { id: number; name: string }; allowed: boolean }[];
  secondaryAlbumTypes: { albumType: { id: number; name: string }; allowed: boolean }[];
  releaseStatuses: { releaseStatus: { id: number; name: string }; allowed: boolean }[];
}
