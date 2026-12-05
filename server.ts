/**
 * Vercel Node.js server entry point.
 *
 * Vercel detects this root-level server.ts file and starts the existing
 * Node HTTP server from src/server.js. The application remains CommonJS;
 * this file only provides the deployment entry point.
 */
import serverModule from "./src/server.js";

const appServer = serverModule.server;

if (!appServer || typeof appServer.listen !== "function") {
  throw new Error(
    "Unable to load the HTTP server exported by src/server.js."
  );
}

const port = Number(process.env.PORT || 3000);

appServer.listen(port, () => {
  console.log(`Stepwise AI server listening on port ${port}`);
});
