import { Router } from "express";
import { TidalService } from "../service/tidal.service.js";
import { TidalController } from "../controller/tidal.controller.js";
import { ArtistExternalRepositoryImpl } from "../../../infrastructure/repositories/artist-external.repository.impl.js";
import { ArtistExternalDataSourceImpl } from "../../../infrastructure/datasource/artist-external.datasource.impl.js";
import { ArtistStatsDataSourceImpl } from "../../../infrastructure/datasource/artist-stats.datasource.impl.js";
import { ArtistStatsRepositoryImpl } from "../../../infrastructure/repositories/artist-stats.respository.impl.js";
import { ArtistPersistenceRepositoryImpl } from "../../../infrastructure/repositories/artist-persistence.repository.impl.js";
import { ArtistPersistenceDataSourceImpl } from "../../../infrastructure/datasource/artist-persistence.datasource.impl.js";
export class TidalRoutes {
  static get routes(): Router {
    const router = Router();
    const artistExternalDatasource = new ArtistExternalDataSourceImpl();
    const artistStatsDatasource = new ArtistStatsDataSourceImpl();
    const artistPersistenceDatasource = new ArtistPersistenceDataSourceImpl();
    const artistsPersistenceRepository = new ArtistPersistenceRepositoryImpl(
      artistPersistenceDatasource,
    );
    const artistStatsRepository = new ArtistStatsRepositoryImpl(
      artistStatsDatasource,
    );
    const artistExternalRepository = new ArtistExternalRepositoryImpl(
      artistExternalDatasource,
    );
    const tidalService = new TidalService(
      artistExternalRepository,
      artistsPersistenceRepository,
      artistStatsRepository,
    );
    const tidalController = new TidalController(tidalService);
    router.get("/", tidalController.index);
    router.get("/auth/tidal/login", tidalController.authLogin);
    router.get("/auth/tidal/callback", tidalController.Authcallback);
    router.get("/result-fest/:uuid", tidalController.processFest);
    return router;
  }
}
