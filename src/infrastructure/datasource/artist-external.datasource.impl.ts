import { TidalApiClient } from "../../data/tidal-api/tidalRequest.data.js";
import type { ArtistsDatasourceExternal } from "../../domain/datasource/artist-external.datasource.js";

export class ArtistDataSourceExternalImpl implements ArtistsDatasourceExternal {
  async getArtistFromTrack(
    client: TidalApiClient,
    track: string,
  ): Promise<string[]> {
    const artistRepsonse = await client.getArtistIDfromTrack(track);
    if (!artistRepsonse.ok) {
      throw new Error("Failed to fetch artists from track");
    }
    return artistRepsonse.data;
  }
  async getArtistFromAlbum(
    client: TidalApiClient,
    album: string,
  ): Promise<string[]> {
    const artistResponse = await client.getArtistIDfromAlbums(album);
    if (!artistResponse.ok) {
      throw new Error("Failed to fetch artists from album");
    }
    return artistResponse.data;
  }
  async getUserInformation(client: TidalApiClient): Promise<number> {
    const userResponse = await client.getMe();
    if (!userResponse.ok) {
      throw new Error("Failed to fetch user information");
    }
    console.log(userResponse);
    return userResponse.data.id;
  }
  async getTracksFromUsersCollections(
    client: TidalApiClient,
    id: number,
  ): Promise<number> {
    const tracksResponse = await client.getTracksFromCollection(id);
    if (!tracksResponse.ok) {
      throw new Error("Failed to fetch tracks from user collections");
    }
    return tracksResponse.data;
  }
  async getAlbumsFromUserCollections(
    client: TidalApiClient,
    id: number,
  ): Promise<number> {
    /*
    const albumsResponse = await client.getAlb(id);
    if (!albumsResponse.ok) {
      throw new Error("Failed to fetch albums from user collections");
    }
    return albumsResponse.data;
    */
    return 0;
  }
}
