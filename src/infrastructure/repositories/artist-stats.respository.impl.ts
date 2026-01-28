import { OAuthUUID } from "../../data/redis/redis.data.js";
import type { ArtistsDatasourceStats } from "../../domain/datasource/artist-stats.datasource.js";
import type { ArtistsInformation } from "../../domain/entity/artist.entity.js";
import type { Stats } from "../../domain/entity/stats.entity.js";
import type { ArtistStatsRepository } from "../../domain/repositories/artist-stats.repository.js";

export class ArtistStatsRepositoryImpl implements ArtistStatsRepository {
  constructor(private readonly artistDatasourceStats: ArtistsDatasourceStats) {}
  async consumeTidalOAuthToken(uuid: string): Promise<string | null> {
    return await this.artistDatasourceStats.consumeTidalOAuthToken(uuid);
  }
  async existArtist(id: number, artist: string): Promise<boolean> {
    return await this.artistDatasourceStats.existArtist(id, artist);
  }
  async deleteAllFromUserId(id: number): Promise<void> {
    await this.artistDatasourceStats.deleteAllFromUserId(id);
  }

  async saveArtist(id: number, artist: string): Promise<void> {
    await this.artistDatasourceStats.saveArtist(id, artist);
  }
  async addArtistSet(id: number, artist: string): Promise<number> {
    return await this.artistDatasourceStats.addArtistSet(id, artist);
  }
  async updateTrackArtist(id: number, artist: string): Promise<void> {
    await this.artistDatasourceStats.updateTrackArtist(id, artist);
  }
  async updateAlbumArtist(id: number, artist: string): Promise<void> {
    await this.artistDatasourceStats.updateAlbumArtist(id, artist);
  }
  async updateMaxStats(
    id: number,
    type: string,
    maxValue: number,
  ): Promise<void> {
    await this.artistDatasourceStats.updateMaxStats(id, type, maxValue);
  }
  async getStats(id: number): Promise<Stats> {
    return await this.artistDatasourceStats.getStats(id);
  }
  async getArtists(id: number): Promise<string[]> {
    return await this.artistDatasourceStats.getArtists(id);
  }
  async getInformationFromArtists(id: number): Promise<ArtistsInformation> {
    return await this.artistDatasourceStats.getInformationFromArtists(id);
  }
  async saveTidalOAuthToken(
    accessToken: string,
    expiresIn: number,
  ): Promise<OAuthUUID> {
    return await this.artistDatasourceStats.saveTidalOAuthToken(
      accessToken,
      expiresIn,
    );
  }
  async getArtistDetails(
    id: number,
    artist: string,
  ): Promise<{ track: number; albums: number }> {
    return await this.artistDatasourceStats.getArtistDetails(id, artist);
  }
}
