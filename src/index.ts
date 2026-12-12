import { createLogger, createNileServer } from "@nilejs/nile";
import { config, isSandbox } from "@/config";
import { services } from "@/services/services.config";

const logger = createLogger("nile-coffee", {
  mode: "dev",
  chunking: "monthly",
});

const server = await createNileServer({
  serverName: "nile-coffee",
  runtime: "bun",
  native: true,
  project: { root: process.cwd(), structure: "error" },
  services,
  resources: { logger },
  rest: {
    baseUrl: "/api",
    host: "localhost",
    port: config.port,
    allowedOrigins: [`http://localhost:${config.port}`],
    enableStatus: true,
    // Serves the shop page and its files from ./assets at /assets/*
    enableStatic: true,
    staticDir: "./assets",
    discovery: { enabled: true },
  },
});

if (!server.nativeRest) {
  throw new Error("Nile's native Bun server is not available");
}

// Open the shop page at http://localhost:8000/
server.nativeRest.route("GET", "/", () => new Response(Bun.file("./assets/index.html")));

const listener = Bun.serve({
  port: config.port,
  fetch: server.nativeRest.fetch,
});

const shutdown = async () => {
  listener.stop();
  await server.lifecycle.shutdown();
};
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

console.log(`\n☕ Nile Coffee is open at http://localhost:${config.port}`);
console.log(isSandbox ? "   Using Nylon Pay sandbox keys (no real money)\n" : "   ⚠️  Using LIVE Nylon Pay keys\n");
