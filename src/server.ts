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

    this.app.get("/", (req: Request, res: Response) => {
      res.json({
        message: "TIDAL OAuth Backend funcionando",
        endpoints: {
          login: "GET /auth/tidal/login",
          callback: "GET /auth/tidal/callback",
          refresh: "POST /auth/tidal/refresh",
          user: "GET /api/user (requiere access_token)",
        },
        config: {
          redirectUri: this.tidalConfig.redirectUri,
          scopes: this.tidalConfig.getScopes().split(" "),
          authEndpoint: this.tidalConfig.getEndpoint,
        },
      });
    });

    this.app.get("/auth/tidal/login", (req: Request, res: Response) => {
      try {
        this.pkceStore.clean();

        const { state, codeChallenge } = this.pkceStore.create();

        const params = new URLSearchParams({
          client_id: this.tidalConfig.getClientID(),
          redirect_uri: this.tidalConfig.getRedirectUri(),
          response_type: "code",
          scope: this.tidalConfig.getScopes(),
          state: state,
          code_challenge: codeChallenge,
          code_challenge_method: this.tidalConfig.getPkceMethod(),
        });

        const authUrl = `${this.tidalConfig.getAuthEndPoint()}?${params.toString()}`;

        console.log(" Redirigiendo a TIDAL para autorización...");
        console.log("URL de autorización:", authUrl);
        console.log(" SCOPES USADOS:", this.tidalConfig.getScopes().split(" "));

        res.redirect(authUrl);
      } catch (error: any) {
        console.error(" Error en login TIDAL:", error);
        res.status(500).json({
          error: "Error en autorización TIDAL",
          details: error.message,
        });
      }
    });

    this.app.get(
      "/auth/tidal/callback",
      async (req: Request, res: Response) => {
        try {
          const { code, state, error, error_description } = req.query;

          if (error) {
            console.error(" Error de TIDAL:", error, error_description);

            return res.status(400).json({
              error: "Error de autorización TIDAL",
              details: error_description?.toString() || "Error desconocido",
            });
          }

          if (!state || typeof state !== "string") {
            console.error(" Estado inválido o no proporcionado");
            return res
              .status(400)
              .json({ error: "Estado inválido - posible ataque CSRF" });
          }

          const pkceData = this.pkceStore.consume(state);
          if (!pkceData) {
            console.error(" Estado no encontrado en almacenamiento");
            return res
              .status(400)
              .json({ error: "Solicitud inválida o expirada" });
          }

          if (Date.now() - pkceData.createdAt > 300000) {
            // opcional: borrar si está expirada
            this.pkceStore.deletePkce(state);
            console.error(" PKCE data expirada");
            return res.status(400).json({
              error: "Solicitud expirada - inicia el proceso nuevamente",
            });
          }

          console.log("Código de autorización recibido");

          if (!code || typeof code !== "string") {
            return res
              .status(400)
              .json({ error: "Código de autorización inválido" });
          }
          this.pkceStore.deletePkce(state);
          const tokenParams = new URLSearchParams({
            grant_type: "authorization_code",
            code: code,
            redirect_uri: this.tidalConfig.getRedirectUri(),
            client_id: this.tidalConfig.getClientID(),
            client_secret: this.tidalConfig.getClientSecret(),
            code_verifier: pkceData.codeVerifier,
          });

          console.log("Intercambiando código por tokens...");

          const response = await axios.post(
            this.tidalConfig.getTokenEndPoint(),
            tokenParams,
            {
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Accept: "application/json",
              },
              timeout: this.tidalConfig.getRequestTimeOut(),
            },
          );

          const tokens = response.data;
          console.log(" Tokens obtenidos exitosamente");
          console.log(
            "Access Token:",
            tokens.access_token.substring(0, 15) + "...",
          );

          res.status(200).json({
            success: true,
            tokens: {
              access_token: tokens.access_token,
              refresh_token: tokens.refresh_token,
              expires_in: tokens.expires_in,
              scope: tokens.scope,
              token_type: tokens.token_type,
            },
            message: "¡Autorización exitosa con TIDAL!",
          });
        } catch (error: any) {
          console.error(
            " Error en callback TIDAL:",
            error.response?.data || error.message,
          );

          if (error.response) {
            return res.status(error.response.status).json({
              error: "Error de TIDAL API",
              details: error.response.data,
              status: error.response.status,
            });
          }

          res.status(500).json({
            error: "Error interno en callback TIDAL",
            details: error.message,
            stack:
              process.env.NODE_ENV === "development" ? error.stack : undefined,
          });
        }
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
