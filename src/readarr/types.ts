// TypeScript types for Readarr API v1 responses.
// Derived from actual Readarr source code:
//   - src/Readarr.Api.V1/Author/AuthorResource.cs
//   - src/Readarr.Api.V1/Author/AuthorStatisticsResource.cs
//   - src/Readarr.Api.V1/Books/BookResource.cs
//   - src/Readarr.Api.V1/Books/BookStatisticsResource.cs
//   - src/Readarr.Api.V1/Books/EditionResource.cs
//   - src/Readarr.Api.V1/BookFiles/BookFileResource.cs
//   - src/Readarr.Api.V1/Queue/QueueResource.cs
//   - src/Readarr.Api.V1/History/HistoryResource.cs
//   - src/Readarr.Api.V1/Health/HealthResource.cs
//   - src/Readarr.Api.V1/System/SystemResource.cs
//   - src/Readarr.Api.V1/Commands/CommandResource.cs
//   - src/Readarr.Api.V1/RootFolders/RootFolderResource.cs
//   - src/Readarr.Api.V1/Tags/TagResource.cs
//   - src/Readarr.Api.V1/Profiles/Quality/QualityProfileResource.cs
//   - src/Readarr.Api.V1/Profiles/Metadata/MetadataProfileResource.cs

// Source: NzbDrone.Core.Books.AuthorStatusType
export type AuthorStatusType = "continuing" | "ended";

// Source: NzbDrone.Core.Books.NewItemMonitorTypes
export type NewItemMonitorTypes = "all" | "none";

// Source: NzbDrone.Core.MediaCover.MediaCover
export interface MediaCover {
  coverType: string;
  url: string;
  remoteUrl?: string;
}

// Source: NzbDrone.Core.Books.Ratings
export interface Ratings {
  votes: number;
  value: number;
  popularity?: number;
}

// Source: NzbDrone.Core.Books.Links
export interface Links {
  url: string;
  name: string;
}

// Source: Readarr.Api.V1/Author/AuthorStatisticsResource.cs
export interface AuthorStatisticsResource {
  bookFileCount: number;
  bookCount: number;
  availableBookCount: number;
  totalBookCount: number;
  sizeOnDisk: number;
  percentOfBooks: number;
}

// Source: Readarr.Api.V1/Books/BookStatisticsResource.cs
export interface BookStatisticsResource {
  bookFileCount: number;
  bookCount: number;
  totalBookCount: number;
  sizeOnDisk: number;
  percentOfBooks: number;
}

// Source: NzbDrone.Core.Books.AddAuthorOptions
export interface AddAuthorOptions {
  monitor?: string;
  booksToMonitor?: string[];
  monitored?: boolean;
  searchForMissingBooks?: boolean;
}

// Source: Readarr.Api.V1/Books/EditionResource.cs
export interface ReadarrEdition {
  id: number;
  bookId: number;
  foreignEditionId: string;
  titleSlug: string;
  isbn13?: string;
  asin?: string;
  title: string;
  language?: string;
  overview?: string;
  format?: string;
  isEbook: boolean;
  disambiguation?: string;
  publisher?: string;
  pageCount: number;
  releaseDate?: string;
  images: MediaCover[];
  links: Links[];
  ratings: Ratings;
  monitored: boolean;
  manualAdd: boolean;
  remoteCover?: string;
}

// Source: Readarr.Api.V1/Books/BookResource.cs
export interface ReadarrBook {
  id: number;
  title: string;
  authorTitle?: string;
  seriesTitle?: string;
  disambiguation?: string;
  overview?: string;
  authorId: number;
  foreignBookId: string;
  foreignEditionId?: string;
  titleSlug: string;
  monitored: boolean;
  anyEditionOk: boolean;
  ratings: Ratings;
  releaseDate?: string;
  pageCount: number;
  genres: string[];
  author?: ReadarrAuthor;
  images: MediaCover[];
  links: Links[];
  statistics?: BookStatisticsResource;
  added?: string;
  addOptions?: AddBookOptions;
  remoteCover?: string;
  lastSearchTime?: string;
  editions?: ReadarrEdition[];
}

// Source: NzbDrone.Core.Books.AddBookOptions
export interface AddBookOptions {
  addType?: string;
  searchForNewBook?: boolean;
}

// Source: Readarr.Api.V1/Author/AuthorResource.cs
export interface ReadarrAuthor {
  id: number;
  status: AuthorStatusType;
  ended: boolean;
  authorName: string;
  authorNameLastFirst?: string;
  foreignAuthorId: string;
  titleSlug: string;
  overview?: string;
  disambiguation?: string;
  links: Links[];
  nextBook?: ReadarrBook;
  lastBook?: ReadarrBook;
  images: MediaCover[];
  remotePoster?: string;
  path: string;
  qualityProfileId: number;
  metadataProfileId: number;
  monitored: boolean;
  monitorNewItems: NewItemMonitorTypes;
  rootFolderPath?: string;
  folder?: string;
  genres: string[];
  cleanName?: string;
  sortName?: string;
  sortNameLastFirst?: string;
  tags: number[];
  added: string;
  addOptions?: AddAuthorOptions;
  ratings?: Ratings;
  statistics?: AuthorStatisticsResource;
}

// Source: Readarr.Api.V1/BookFiles/BookFileResource.cs
export interface ReadarrBookFile {
  id: number;
  authorId: number;
  bookId: number;
  path: string;
  size: number;
  dateAdded: string;
  quality: unknown;
  qualityWeight: number;
  indexerFlags?: number;
  mediaInfo?: unknown;
  qualityCutoffNotMet: boolean;
  audioTags?: unknown;
}

// Source: Readarr.Api.V1/Queue/QueueResource.cs
export interface ReadarrQueueItem {
  id: number;
  authorId?: number;
  bookId?: number;
  author?: ReadarrAuthor;
  book?: ReadarrBook;
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  size: number;
  title: string;
  sizeleft: number;
  timeleft?: string;
  estimatedCompletionTime?: string;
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
  downloadForced?: boolean;
}

// Source: NzbDrone.Core.History.EntityHistoryEventType
// Grabbed=1, BookFileImported=2, DownloadFailed=3,
// BookFileDeleted=4, BookFileRenamed=5, BookImportIncomplete=6,
// DownloadImported=7, BookFileRetagged=8, DownloadIgnored=9
export type EntityHistoryEventType =
  | "grabbed"
  | "bookFileImported"
  | "downloadFailed"
  | "bookFileDeleted"
  | "bookFileRenamed"
  | "bookImportIncomplete"
  | "downloadImported"
  | "bookFileRetagged"
  | "downloadIgnored";

// Source: Readarr.Api.V1/History/HistoryResource.cs
export interface ReadarrHistoryRecord {
  id: number;
  bookId: number;
  authorId: number;
  sourceTitle: string;
  quality?: unknown;
  customFormats?: unknown[];
  customFormatScore?: number;
  qualityCutoffNotMet: boolean;
  date: string;
  downloadId?: string;
  eventType: EntityHistoryEventType;
  data?: Record<string, string>;
  book?: ReadarrBook;
  author?: ReadarrAuthor;
}

// Source: Readarr.Api.V1/Health/HealthResource.cs
export interface ReadarrHealthCheck {
  id: number;
  source: string;
  type: string; // "ok" | "notice" | "warning" | "error" - Source: NzbDrone.Core.HealthCheck.HealthCheckResult
  message: string;
  wikiUrl?: string;
}

// Source: Readarr.Api.V1/System/SystemResource.cs
export interface ReadarrSystemStatus {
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

// Source: Readarr.Api.V1/Commands/CommandResource.cs
// Source: NzbDrone.Core.Messaging.Commands.CommandStatus
export type CommandStatus = "queued" | "started" | "completed" | "failed" | "cancelled" | "orphaned";

// Source: NzbDrone.Core.Messaging.Commands.CommandResult
export type CommandResult = "unknown" | "successful" | "unsuccessful";

export interface ReadarrCommand {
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

// Source: Readarr.Api.V1/RootFolders/RootFolderResource.cs
export interface ReadarrRootFolder {
  id: number;
  name?: string;
  path: string;
  defaultMetadataProfileId: number;
  defaultQualityProfileId: number;
  defaultMonitorOption: string;
  defaultNewItemMonitorOption: string;
  defaultTags: number[];
  isCalibreLibrary: boolean;
  host?: string;
  port: number;
  urlBase?: string;
  username?: string;
  password?: string;
  library?: string;
  outputFormat?: string;
  outputProfile?: string;
  useSsl: boolean;
  accessible: boolean;
  freeSpace?: number;
  totalSpace?: number;
}

// Source: Readarr.Api.V1/Tags/TagResource.cs
export interface ReadarrTag {
  id: number;
  label: string;
}

// Source: Readarr.Api.V1/Profiles/Quality/QualityProfileResource.cs
// Assumption: keeping minimal fields since the full profile is complex with nested items/cutoff
export interface ReadarrQualityProfile {
  id: number;
  name: string;
  upgradeAllowed: boolean;
  cutoff: number;
  // items is a complex nested structure, keeping as unknown for now
  items: unknown[];
  minFormatScore: number;
  cutoffFormatScore: number;
  formatItems?: unknown[];
}

// Source: Readarr.Api.V1/Profiles/Metadata/MetadataProfileResource.cs
export interface ReadarrMetadataProfile {
  id: number;
  name: string;
  minPopularity: number;
  skipMissingDate: boolean;
  skipMissingIsbn: boolean;
  skipPartsAndSets: boolean;
  skipSeriesSecondary: boolean;
  allowedLanguages?: string;
  minPages: number;
  ignored?: string[];
}
