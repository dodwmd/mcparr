import { FastMCP } from "fastmcp";
import { loadConfig, getEnabledApps } from "../config.js";
import { registerSonarrTools } from "../sonarr/tools.js";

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

  // Future: if (config.radarr) registerRadarrTools(server, config.radarr);

  if (enabledApps.length === 0) {
    console.error("WARNING: No *arr applications configured. Set SONARR_URL and SONARR_API_KEY environment variables.");
  } else {
    console.error(`Enabled applications: ${enabledApps.join(", ")}`);
  }

  return server;
}

export default startServer;
