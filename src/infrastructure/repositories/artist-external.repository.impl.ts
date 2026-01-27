import {
  TidalApiClient,
  TidalApiData,
} from "../../data/tidal-api/tidalRequest.data.js";
import type { ArtistsDatasourceExternal } from "../../domain/datasource/artist-external.datasource.js";
import type { ArtistExternalRepository } from "../../domain/repositories/artist-external.repository.js";

export class ArtistExternalRepositoryImpl implements ArtistExternalRepository {
  constructor(
    private readonly artistExternalDataSource: ArtistsDatasourceExternal,
  ) {}
  async getArtistFromTrack(
    client: TidalApiClient,
    track: string,
  ): Promise<string[]> {
    return await this.artistExternalDataSource.getArtistFromTrack(
      client,
      track,
    );
  }
  async getArtistFromAlbum(
    client: TidalApiClient,
    album: string,
  ): Promise<string[]> {
    return await this.artistExternalDataSource.getArtistFromAlbum(
      client,
      album,
    );
  }
  async getUserInformation(client: TidalApiClient): Promise<number> {
    return await this.artistExternalDataSource.getUserInformation(client);
  }
  async getTracksFromUsersCollections(
    client: TidalApiClient,
    id: number,
    link?: string,
  ): Promise<TidalApiData> {
    return await this.artistExternalDataSource.getTracksFromUsersCollections(
      client,
      id,
      link,
    );
  }
  async getAlbumsFromUserCollections(
    client: TidalApiClient,
    id: number,
    link?: string,
  ): Promise<TidalApiData> {
    return await this.artistExternalDataSource.getAlbumsFromUserCollections(
      client,
      id,
      link,
    );
  }
}
