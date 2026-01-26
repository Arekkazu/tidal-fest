import axios from "axios";
import type { AxiosInstance } from "axios";
import type { Result } from "./tidalRequest.Errors.js";
import { TidalApiError, handleAxiosError } from "./tidalRequest.Errors.js";

export class TidalApiClient {
  private client: AxiosInstance;

  constructor(accessToken: string) {
    this.client = axios.create({
      baseURL: "https://openapi.tidal.com/v2",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.api+json",
      },
      timeout: 10_000,
    });
  }

  // Users
  async getMe(): Promise<Result<any>> {
    try {
      const response = await this.client.get("/users/me");
      return { ok: true, data: response.data };
    } catch (error) {
      return { ok: false, error: handleAxiosError(error) };
    }
  }

  async getArtistIDfromTrack(
    trackArtistLink: string,
  ): Promise<Result<string[]>> {
    try {
      const response = await this.client.get(
        `/tracks${trackArtistLink}&include=artists`,
      );
      const { included } = response.data;
      if (included?.length === 1) {
        return { ok: true, data: [included[0].attributes.name] };
      }
      const artists: string[] = (included ?? []).map(
        (artist: any) => artist.attributes.name,
      );
      return { ok: true, data: artists };
    } catch (error) {
      return { ok: false, error: handleAxiosError(error) };
    }
  }

  async getArtistIDfromAlbums(
    albumsArtistLink: string,
  ): Promise<Result<string[]>> {
    try {
      const response = await this.client.get(
        `/albums${albumsArtistLink}&include=artists`,
      );
      const { included } = response.data;
      if (included?.length === 1) {
        return { ok: true, data: [included[0].attributes.name] };
      }
      const artists: string[] = (included ?? []).map(
        (artist: any) => artist.attributes.name,
      );
      return { ok: true, data: artists };
    } catch (error) {
      return { ok: false, error: handleAxiosError(error) };
    }
  }

  async getTracksFromCollection(id: string): Promise<Result<any>> {
    try {
      const response = await this.client.get(
        `/userCollections/${id}/relationships/tracks?countryCode=CO`,
      );
      return { ok: true, data: response.data };
    } catch (error) {
      return { ok: false, error: handleAxiosError(error) };
    }
  }
}
