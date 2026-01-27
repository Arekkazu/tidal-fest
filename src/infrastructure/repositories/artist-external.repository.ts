import { TidalApiClient } from "../../data/tidal-api/tidalRequest.data.js";
import type { ArtistsDatasourceExternal } from "../../domain/datasource/artist-external.datasource.js";
import type { ArtistExternalRepository } from "../../domain/repositories/artist-external.repository.js";

export class ArtistExternalRepositoryImpl implements ArtistExternalRepository {
  constructor(
    private readonly artistExternalDataSource: ArtistsDatasourceExternal,
  ) {}
  getArtistFromTrack(track: string): Promise<string[]> {
    throw new Error("Method not implemented.");
  }
  getArtistFromAlbum(track: string): Promise<string[]> {
    throw new Error("Method not implemented.");
  }
  getUserInformation(client: TidalApiClient): Promise<number> {
    return this.artistExternalDataSource.getUserInformation(client);
  }
  getTracksFromUsersCollections(): Promise<number> {
    throw new Error("Method not implemented.");
  }
  getAlbumsFromUserCollections(): Promise<number> {
    throw new Error("Method not implemented.");
  }
}
