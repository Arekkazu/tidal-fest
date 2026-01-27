import axios, { isAxiosError } from "axios";
import type { PkceStore } from "../../../data/pkce/pkce.store.js";
import type { TidalConfig } from "../TidalConfig.Class.js";
import { TidalApiClient } from "../../../data/tidal-api/tidalRequest.data.js";
import { decodeToken } from "../../../config/jwt.helper.js";
import { TidalTokens } from "../controller/tidal.controller.js";
import { ArtistExternalRepository } from "../../../domain/repositories/artist-external.repository.js";
import { ArtistPersistenceRepository } from "../../../domain/repositories/artist-persistence.repository.js";
import { ArtistStatsRepository } from "../../../domain/repositories/artist-stats.datasource.js";
import { link } from "fs";
import { Album } from "../../../domain/entity/albums.entity.js";
import { sleep } from "bun";

export class TidalService {
  constructor(
    private readonly artistExternalRepository: ArtistExternalRepository,
    private readonly artistPersistenceRepository: ArtistPersistenceRepository,
    private readonly artistStatsRepository: ArtistStatsRepository,
  ) {}

  generateAuthURL(pkceStore: PkceStore, tidalConfig: TidalConfig): string {
    pkceStore.clean();

    const { state, codeChallenge } = pkceStore.create();

    const params = new URLSearchParams({
      client_id: tidalConfig.getClientID(),
      redirect_uri: tidalConfig.getRedirectUri(),
      response_type: "code",
      scope: tidalConfig.getScopes(),
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: tidalConfig.getPkceMethod(),
    });

    const authUrl = `${tidalConfig.getAuthEndPoint()}?${params.toString()}`;

    console.log(" Redirigiendo a TIDAL para autorización...");
    console.log("URL de autorización:", authUrl);
    console.log(" SCOPES USADOS:", tidalConfig.getScopes().split(" "));
    return authUrl;
  }

  async callbackProcess(
    code,
    state,
    error,
    error_description,
    pkceStore: PkceStore,
    tidalConfig: TidalConfig,
  ) {
    if (error) {
      throw error_description;
    }

    if (!state || typeof state !== "string") {
      throw "Estado inválido - posible ataque CSRF";
    }

    const pkceData = pkceStore.consume(state);
    if (!pkceData) {
      throw "Solicitud inválida o expirada";
    }

    if (Date.now() - pkceData.createdAt > 300_000) {
      // invalidar y lanzar
      pkceStore.deletePkce(state);
      throw "Solicitud expirada - inicia el proceso nuevamente";
    }

    if (!code || typeof code !== "string") {
      throw "Código de autorización inválido";
    }

    // invalidar state para prevenir replay attacks (o podrías hacerlo después del intercambio si quieres permitir reintentos)
    pkceStore.deletePkce(state);

    const tokenParams = new URLSearchParams({
      grant_type: "authorization_code",
      code: code,
      redirect_uri: tidalConfig.getRedirectUri(),
      client_id: tidalConfig.getClientID(),
      client_secret: tidalConfig.getClientSecret(),
      code_verifier: pkceData.codeVerifier,
    });

    try {
      const response = await axios.post(
        tidalConfig.getTokenEndPoint(),
        tokenParams,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
          },
          timeout: tidalConfig.getRequestTimeOut(),
        },
      );

      const tokens = response.data;
      return {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_in: tokens.expires_in,
        scope: tokens.scope,
        token_type: tokens.token_type,
      };
    } catch (err) {
      throw err;
    }
  }

  // OPERACIONES
  async calculingFest(clientTidal: TidalApiClient) {
    const userId: number =
      await this.artistExternalRepository.getUserInformation(clientTidal);
    console.log(userId);
    /*
      Esto tiene dos claves included y linkNext
    */
    const Tracksartist =
      await this.artistExternalRepository.getTracksFromUsersCollections(
        clientTidal,
        userId,
        "",
      );
    const albumsFromUser = await this.calculateAlbums(userId, clientTidal);
    console.log(albumsFromUser);
    //console.log(JSON.stringify(Tracksartist));
  }

  private async calculateTracks(id: number, clientTidal: TidalApiClient) {
    let NextUrl: string = "";
    while (true) {
      const TracksArtist =
        await this.artistExternalRepository.getTracksFromUsersCollections(
          clientTidal,
          id,
          NextUrl,
        );
      const { included } = TracksArtist;
      for (let tracks = 0; tracks < included.length; tracks++) {
        const artistIDLinkFromTrack =
          included[tracks].relationships.artists.links.self;
        let existingArtistFromDB: Album | null =
          await this.artistPersistenceRepository.getArtistFromAlbum(
            artistIDLinkFromTrack,
          );
        if (!existingArtistFromDB) {
          const artistID: string = artistIDLinkFromTrack.match(/\/\d+.*$/)[0];
          const artistNamesFromExternalData =
            await this.artistExternalRepository.getArtistFromAlbum(
              clientTidal,
              artistID,
            );
          existingArtistFromDB =
            await this.artistPersistenceRepository.updateArtistFromAlbum(
              artistIDLinkFromTrack,
              artistNamesFromExternalData,
            );
        }
        await sleep(500);
      }
    }
  }
  private async calculateAlbums(id: number, clientTidal: TidalApiClient) {
    let NextUrl: string = "";
    while (true) {
      const AlbumsArtist =
        await this.artistExternalRepository.getAlbumsFromUserCollections(
          clientTidal,
          id,
          NextUrl,
        );
      //console.log(JSON.stringify(AlbumsArtist));
      const { included } = AlbumsArtist;
      for (let albums = 0; albums < included.length; albums++) {
        const artistIDLinkFromAlbum =
          included[albums].relationships.artists.links.self;

        let existingArtistFromDB: Album | null =
          await this.artistPersistenceRepository.getArtistFromAlbum(
            artistIDLinkFromAlbum,
          );

        if (!existingArtistFromDB) {
          const artistID: string = artistIDLinkFromAlbum.match(/\/\d+.*$/)[0];
          const artistNamesFromExternalData =
            await this.artistExternalRepository.getArtistFromAlbum(
              clientTidal,
              artistID,
            );
          existingArtistFromDB =
            await this.artistPersistenceRepository.updateArtistFromAlbum(
              artistIDLinkFromAlbum,
              artistNamesFromExternalData,
            );
          console.log(existingArtistFromDB);
        }
        await sleep(500);
      }
      if (!AlbumsArtist.linkNext) {
        break;
      }
      NextUrl = AlbumsArtist.linkNext;
    }
  }
}
