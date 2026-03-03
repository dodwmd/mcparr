import startServer from "./server.js";

// Environment variables with default values
const PORT = parseInt(process.env.PORT || "3001", 10);

async function main() {
  try {
    // Create and initialize the FastMCP server
    const server = await startServer();
    
    // Start the server with HTTP stream transport (fastmcp v3 replaced SSE with httpStream)
    server.start({
      transportType: "httpStream",
      httpStream: {
        port: PORT,
      },
    });

    console.error(`MCP Server running at http://localhost:${PORT}`);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Handle process termination gracefully
process.on("SIGINT", () => {
  console.error("Shutting down server...");
  process.exit(0);
});

// Start the server
main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
}); 