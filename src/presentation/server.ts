import express, {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import type { TidalConfig } from "./tidal/TidalConfig.Class.js";
import type { PkceStore } from "../data/pkce/pkce.store.js";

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
    this.app.get("/health", (req: Request, res: Response) => {
      res.status(200).send("OK");
    });

    const allowedOrigins = [
      "https://tidalfest.vercel.app",
      "http://localhost:3000",
      "http://localhost:5173",
      Bun.env.FRONTEND_URL,
    ].filter(Boolean);

    this.app.use(
      cors({
        origin: (origin, callback) => {
          // Allow requests with no origin (like mobile apps, Postman, curl)
          if (!origin) return callback(null, true);

          if (allowedOrigins.includes(origin)) {
            callback(null, true);
          } else {
            console.warn(`⚠️  CORS blocked origin: ${origin}`);
            callback(new Error("Not allowed by CORS"));
          }
        },
        credentials: true,
      }),
    );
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

    this.serverListener = this.app.listen(this.port, "0.0.0.0", () => {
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
    });
  }

  public close() {
    this.serverListener?.close();
  }
}
