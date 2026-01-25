import express, {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import type { TidalConfig } from "./tidal/TidalConfig.Class.js";
import type { PkceStore } from "./secure/pkce.store.js";
import {
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
} from "./helpers/crypto.helper.js";
import axios from "axios";

export interface Options {
  port: number;
  routes: Router;
}
export class Server {
  public readonly app = express();
  private serverListener?: any;
  private readonly port: number;
  private readonly routes: Router;

  constructor(
    options: Options,
    private readonly tidalConfig: TidalConfig,
    private readonly pkceStore: PkceStore,
  ) {
    const { port, routes } = options;
    this.port = port;
    this.routes = routes;
  }

  async start() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(this.routes);
    this.app.locals.tidalConfig = this.tidalConfig;
    this.app.locals.pkceStore = this.pkceStore;
    // Middleware de manejo de errores
    this.app.use(
      (err: Error, req: Request, res: Response, next: NextFunction) => {
        console.error(" Error global:", err);
        res.status(500).json({
          error: "Error interno del servidor",
          details:
            process.env.NODE_ENV === "development" ? err.message : undefined,
        });
      },
    );
    // Middleware para rutas no encontradas
    this.app.use((req: Request, res: Response) => {
      res.status(404).json({ error: "Ruta no encontrada" });
    });

    this.serverListener = this.app.listen(this.port, () => {
      console.log(
        ` Servidor TIDAL OAuth iniciado en http://localhost:${this.port}`,
      );
      console.log(
        `flujo OAuth: http://localhost:${this.port}/auth/tidal/login`,
      );
      console.log(" CONFIGURACIÓN ACTUAL:");
      console.log(`   - Redirect URI: ${this.tidalConfig.redirectUri}`);
      console.log(
        "   - Scopes configurados:",
        this.tidalConfig.getScopes().split(" "),
      );
      console.log(
        "   - Client ID:",
        this.tidalConfig.getClientID().substring(0, 8) + "...",
      );
      console.log("Tener en cuenta:");
      console.log("redirect_uri esté EXACTAMENTE igual en el portal de TIDAL");
      console.log(
        "   - Los scopes deben coincidir EXACTAMENTE con los del portal",
      );
      console.log("   - Usa tus credenciales reales en el archivo .env");
    });
  }

  public close() {
    this.serverListener?.close();
  }
}
