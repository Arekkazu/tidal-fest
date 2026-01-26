import axios from "axios";
import type { AxiosInstance } from "axios";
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
  getMe() {
    return this.client.get("/users/me");
  }
  getTracksFromColletion(id: string) {
    return this.client.get(`/users/${id}`);
  }
}
