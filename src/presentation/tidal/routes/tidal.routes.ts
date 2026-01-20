import { Router } from "express";
import { TidalService } from "../service/tidal.service.js";
import { TidalController } from "../controller/tidal.controller.js";

export class TidalRoutes {
  static get routes(): Router {
    const router = Router();
    const tidalService = new TidalService();
    const tidalController = new TidalController(tidalService);
    router.get("/", tidalController.index);
    router.get("/auth/tidal/login", tidalController.authLogin);
    router.get("/auth/tidal/callback", tidalController.Authcallback);
    return router;
  }
}
