import {
  TidalApiClient,
  TidalApiData,
} from "../../data/tidal-api/tidalRequest.data.js";

export abstract class ArtistsDatasourceExternal {
  abstract getArtistFromTrack(
    client: TidalApiClient,
    track: string,
  ): Promise<string[]>;
  abstract getArtistFromAlbum(
    client: TidalApiClient,
    album: string,
  ): Promise<string[]>;
  abstract getUserInformation(client: TidalApiClient): Promise<number>;
  abstract getTracksFromUsersCollections(
    client: TidalApiClient,
    id: number,
    link?: string,
  ): Promise<TidalApiData>;
  abstract getAlbumsFromUserCollections(
    client: TidalApiClient,
    id: number,
    link?: string,
  ): Promise<TidalApiData>;
}
