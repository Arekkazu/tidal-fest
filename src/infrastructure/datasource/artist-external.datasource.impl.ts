import {
  TidalApiClient,
  TidalApiData,
} from "../../data/tidal-api/tidalRequest.data.js";
import type { ArtistsDatasourceExternal } from "../../domain/datasource/artist-external.datasource.js";

export class ArtistExternalDataSourceImpl implements ArtistsDatasourceExternal {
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
      console.log(artistResponse);
      throw new Error(artistResponse.error.message);
    }
    return artistResponse.data;
  }
  async getUserInformation(client: TidalApiClient): Promise<number> {
    const userResponse = await client.getMe();

    if (!userResponse.ok) {
      throw new Error("Failed to fetch user information");
    }
    const { data } = userResponse;

    return data.data.id;
  }
  async getTracksFromUsersCollections(
    client: TidalApiClient,
    id: number,
    link?: string | undefined,
  ): Promise<TidalApiData> {
    const tracksResponse = await client.getTracksFromCollection(id, link);
    if (!tracksResponse.ok) {
      throw new Error(`Failed to fetch tracks from user collections: ${tracksResponse.error?.message ?? "unknown error"}`);
    }
    return tracksResponse.data;
  }
  async getAlbumsFromUserCollections(
    client: TidalApiClient,
    id: number,
    link?: string,
  ): Promise<TidalApiData> {
    const albumsResponse = await client.getAlbumsFromCollection(id, link);

    if (!albumsResponse.ok) {
      throw new Error(albumsResponse.error.message);
    }
    const { included, linkNext } = albumsResponse.data;

    return {
      included,
      linkNext,
    };
  }
}
