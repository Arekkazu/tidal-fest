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
      const { pkceStore, tidalConfig } = req.app.locals;
      const tokens = await this.tidalService.callbackProcess(
        code,
        state,
        error,
        error_description,
        pkceStore,
        tidalConfig,
      );
      const clientTidal = new TidalApiClient(tokens.access_token);
      await this.tidalService.calculingFest(clientTidal);
      //const TidalFest = await this.tidalService.calculingFest(tokens);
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
}
