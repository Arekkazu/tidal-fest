import { TidalApiClient } from "../../data/tidal-api/tidalRequest.data";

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
  ): Promise<number>;
  abstract getAlbumsFromUserCollections(
    client: TidalApiClient,
    id: number,
  ): Promise<number>;
}
