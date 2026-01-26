import type { ArtistsDatasourceExternal } from "../../domain/datasource/artist-external.datasource.js";

export class ArtistDataSourceExternalImpl implements ArtistsDatasourceExternal {
  getArtistFromTrack(track: string): Promise<string[]> {
    throw new Error("Method not implemented.");
  }
  getArtistFromAlbum(track: string): Promise<string[]> {
    throw new Error("Method not implemented.");
  }
  getUserInformation(): Promise<number> {
    throw new Error("Method not implemented.");
  }
  getTracksFromUsersCollections(): Promise<number> {
    throw new Error("Method not implemented.");
  }
  getAlbumsFromUserCollections(): Promise<number> {
    throw new Error("Method not implemented.");
  }
}
