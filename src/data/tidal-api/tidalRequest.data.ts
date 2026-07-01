import axios from "axios";
import type { AxiosInstance } from "axios";
import type { Result } from "./tidalRequest.Errors.js";
import { TidalApiError, handleAxiosError } from "./tidalRequest.Errors.js";

export interface TidalApiData {
  included: any[];
  linkNext: string | null | undefined;
}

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

  async getTracksFromCollection(
    id: number,
    link: string = "",
  ): Promise<Result<any>> {
    if (!link) {
      link = `/userCollections/${id}/relationships/tracks?countryCode=US&locale=en-US&include=tracks`;
    }
    try {
      const response = await this.client.get(link);
      const data: TidalApiData = {
        included: response.data.included ?? [],
        linkNext: response.data.links?.next,
      };
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: handleAxiosError(error) };
    }
  }

  /**
   * Get albums from user collection
   */
  async getAlbumsFromCollection(
    id: number,
    link?: string,
  ): Promise<Result<any>> {
    if (!link) {
      link = `/userCollections/${id}/relationships/albums?countryCode=US&locale=en-US&include=albums`;
    }
    try {
      const response = await this.client.get(link);
      const data: TidalApiData = {
        included: response.data.included ?? [],
        linkNext: response.data.links?.next,
      };
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: handleAxiosError(error) };
    }
  }
}
