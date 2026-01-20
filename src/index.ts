// tidal-oauth.ts
import axios from "axios";
import crypto from "crypto";
import { URLSearchParams } from "url";
import cors from "cors";
import dotenv from "dotenv";
import {
  TidalConfig,
  type Config,
} from "./presentation/tidal/TidalConfig.Class.js";
import type { TidalScope } from "./presentation/tidal/tidal.type.js";
import { AppRoutes } from "./presentation/route.js";
import { Server } from "./presentation/server.js";
import { PkceStore } from "./presentation/services/secure/pkce.store.js";
// Cargar variables de entorno

(async () => {
  await main();
})();

async function main() {
  const tidalConfig: Config = {
    clientID: Bun.env.TIDAL_CLIENT_ID || "TU_CLIENT_ID",
    clientSecret: Bun.env.TIDAL_CLIENT_SECRET || "TU_CLIENT_SECRET",
    redirectUri:
      Bun.env.TIDAL_REDIRECT_URI ||
      "http://localhost:3000/api/auth/tidal/callback",
    authEndPoint: "https://login.tidal.com/authorize",
    tokenEndPoint: "https://auth.tidal.com/v1/oauth2/token",
    scopes: [
      "user.read",
      "collection.read",
      "search.read",
      "playlists.read",
      "recommendations.read",
    ],
    pkceMethod: "S256",
    requestTimeOut: 10000,
    port: parseInt(Bun.env.PORT || "3000", 10),
  };
  const server = new Server(
    { port: parseInt(Bun.env.PORT) || 30000, routes: AppRoutes.routes },
    new TidalConfig(tidalConfig),
    new PkceStore(),
  );
  server.start();
}
