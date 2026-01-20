import { Router } from "express";
import { TidalRoutes } from "./tidal/routes/tidal.routes.js";

export class AppRoutes {
  static get routes(): Router {
    const router = Router();

    // Definir las rutas
    //router.use("/api/auth", AuthRoutes.routes);
    router.use("/api/", TidalRoutes.routes);
    return router;
  }
}
