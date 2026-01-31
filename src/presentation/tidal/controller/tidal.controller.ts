import type { Request, Response } from "express";
import type { TidalService } from "../service/tidal.service.js";
import { isAxiosError } from "axios";
import { TidalApiClient } from "../../../data/tidal-api/tidalRequest.data.js";
export interface TidalTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
}

export class TidalController {
  constructor(private readonly tidalService: TidalService) {
    this.index = this.index.bind(this);
    this.authLogin = this.authLogin.bind(this);
    this.Authcallback = this.Authcallback.bind(this);
    this.processFest = this.processFest.bind(this);
  }

  index(req: Request, res: Response) {
    res.json({
      message: "TIDAL OAuth Backend funcionando",
      endpoints: {
        login: "GET api/auth/tidal/login",
        callback: "GET api/auth/tidal/callback",
        refresh: "POST api/auth/tidal/refresh",
        user: "GET /api/user (requiere access_token)",
      },
      config: {
        redirectUri: req.app.locals.tidalConfig.redirectUri,
        scopes: req.app.locals.tidalConfig.getScopes().split(" "),
        authEndpoint: req.app.locals.tidalConfig.getEndpoint,
      },
    });
  }
  authLogin(req: Request, res: Response) {
    try {
      const authUrl = this.tidalService.generateAuthURL(
        req.app.locals.pkceStore,
        req.app.locals.tidalConfig,
      );
      res.redirect(authUrl);
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ error: "Error al generar la URL de autenticación" });
    }
  }

  async Authcallback(req: Request, res: Response) {
    try {
      const { code, state, error, error_description } = req.query;

      if (typeof code !== "string" || typeof state !== "string") {
        return res.status(400).json({
          error: "Invalid request",
          details: "Missing or invalid code/state",
        });
      }

      const { pkceStore, tidalConfig } = req.app.locals;
      const tokens = await this.tidalService.callbackProcess(
        code,
        state,
        typeof error === "string" ? error : undefined,
        typeof error_description === "string" ? error_description : undefined,
        pkceStore,
        tidalConfig,
      );
      const uuid = await this.tidalService.generateUUIDToken(
        tokens.access_token,
        tokens.expires_in,
      );

      const frontendUrl = Bun.env.FRONTEND_URL;
      if (!frontendUrl) {
        return res.status(500).json({
          error: "Frontend URL not configured",
        });
      }
      res.redirect(`${frontendUrl}/festival/${uuid}`);
    } catch (error: any) {
      console.error(" Error en callback TIDAL:", error);
      if (isAxiosError(error)) {
        if (error.response) {
          return res.status(error.response.status).json({
            error: "Error de TIDAL API",
            details: error.response.data,
            status: error.response.status,
          });
        }
      }

      res.status(500).json({
        error,
        details: "Ha ocurrido un error interno en el servidor",
      });
    }
  }
  async processFest(req: Request, res: Response) {
    const uuid = req.params.uuid;
    let access_token;
    try {
      access_token = await this.tidalService.gettingAccessTokenFromUUID(
        uuid as string,
      );
      console.log(access_token);
    } catch (error: any) {
      console.error("Error al obtener el token:", error);
      res.status(500).json({
        error,
        details: "Ha ocurrido un error interno en el servidor",
      });
    }
    if (!access_token) {
      res.status(404).json({
        error: "Token no encontrado",
        details: "No se encontró el token para el UUID proporcionado",
      });
    }
    const clientTidal = new TidalApiClient(access_token!);
    const result = await this.tidalService.calculingFest(clientTidal);
    //const TidalFest = await this.tidalService.calculingFest(tokens);
    res.status(200).json({
      data: result,
    });
  }
}
