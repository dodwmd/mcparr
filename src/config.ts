// Configuration for *arr application connections.
// Each app follows the same pattern: URL + API key via environment variables.

export interface ArrAppConfig {
  url: string;
  apiKey: string;
}

export interface Config {
  sonarr?: ArrAppConfig;
  // Future: radarr, lidarr, readarr, prowlarr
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
  // Future: config.radarr = getAppConfig("RADARR");

  return config;
}

export function getEnabledApps(config: Config): string[] {
  const apps: string[] = [];
  if (config.sonarr) apps.push("Sonarr");
  return apps;
}
