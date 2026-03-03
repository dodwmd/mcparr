// Configuration for *arr application connections.
// Each app follows the same pattern: URL + API key via environment variables.

export interface ArrAppConfig {
  url: string;
  apiKey: string;
}

export interface Config {
  sonarr?: ArrAppConfig;
  radarr?: ArrAppConfig;
  lidarr?: ArrAppConfig;
  readarr?: ArrAppConfig;
  prowlarr?: ArrAppConfig;
}

function getAppConfig(prefix: string): ArrAppConfig | undefined {
  const url = process.env[`${prefix}_URL`];
  const apiKey = process.env[`${prefix}_API_KEY`];

  if (!url || !apiKey) {
    return undefined;
  }

  // Strip trailing slash from URL for consistent path building
  return {
    url: url.replace(/\/+$/, ""),
    apiKey,
  };
}

export function loadConfig(): Config {
  const config: Config = {};

  config.sonarr = getAppConfig("SONARR");
  config.radarr = getAppConfig("RADARR");
  config.lidarr = getAppConfig("LIDARR");
  config.readarr = getAppConfig("READARR");
  config.prowlarr = getAppConfig("PROWLARR");

  return config;
}

export function getEnabledApps(config: Config): string[] {
  const apps: string[] = [];
  if (config.sonarr) apps.push("Sonarr");
  if (config.radarr) apps.push("Radarr");
  if (config.lidarr) apps.push("Lidarr");
  if (config.readarr) apps.push("Readarr");
  if (config.prowlarr) apps.push("Prowlarr");
  return apps;
}
