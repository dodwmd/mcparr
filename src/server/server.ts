import { FastMCP } from "fastmcp";
import { loadConfig, getEnabledApps } from "../config.js";
import { registerSonarrTools } from "../sonarr/tools.js";
import { registerRadarrTools } from "../radarr/tools.js";
import { registerLidarrTools } from "../lidarr/tools.js";
import { registerReadarrTools } from "../readarr/tools.js";
import { registerProwlarrTools } from "../prowlarr/tools.js";

async function startServer() {
  const config = loadConfig();
  const enabledApps = getEnabledApps(config);

  const server = new FastMCP({
    name: "arr-mcp",
    version: "0.1.0",
  });

  // Register tools for each enabled *arr application
  if (config.sonarr) {
    registerSonarrTools(server, config.sonarr);
    console.error("Sonarr tools registered");
  }

  if (config.radarr) {
    registerRadarrTools(server, config.radarr);
    console.error("Radarr tools registered");
  }

  if (config.lidarr) {
    registerLidarrTools(server, config.lidarr);
    console.error("Lidarr tools registered");
  }

  if (config.readarr) {
    registerReadarrTools(server, config.readarr);
    console.error("Readarr tools registered");
  }

  if (config.prowlarr) {
    registerProwlarrTools(server, config.prowlarr);
    console.error("Prowlarr tools registered");
  }

  if (enabledApps.length === 0) {
    console.error("WARNING: No *arr applications configured. Set environment variables (e.g. SONARR_URL, SONARR_API_KEY).");
  } else {
    console.error(`Enabled applications: ${enabledApps.join(", ")}`);
  }

  return server;
}

export default startServer;
