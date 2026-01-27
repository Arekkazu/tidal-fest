import {
  TidalApiClient,
  TidalApiData,
} from "../../data/tidal-api/tidalRequest.data";

export abstract class ArtistExternalRepository {
  abstract getArtistFromTrack(track: string): Promise<string[]>;
  abstract getArtistFromAlbum(track: string): Promise<string[]>;
  abstract getUserInformation(client: TidalApiClient): Promise<number>;
  abstract getTracksFromUsersCollections(
    client: TidalApiClient,
    id: number,
    link: string,
  ): Promise<TidalApiData>;
  abstract getAlbumsFromUserCollections(
    client: TidalApiClient,
    id: number,
    link: string,
  ): Promise<TidalApiData>;
}
