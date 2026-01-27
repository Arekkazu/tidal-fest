import { TidalApiClient } from "../../data/tidal-api/tidalRequest.data";

export abstract class ArtistExternalRepository {
  abstract getArtistFromTrack(track: string): Promise<string[]>;
  abstract getArtistFromAlbum(track: string): Promise<string[]>;
  abstract getUserInformation(client: TidalApiClient): Promise<number>;
  abstract getTracksFromUsersCollections(): Promise<number>;
  abstract getAlbumsFromUserCollections(): Promise<number>;
}
