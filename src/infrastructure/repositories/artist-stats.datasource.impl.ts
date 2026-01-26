import type { ArtistsDatasourceStats } from "../../domain/datasource/artist-stats.datasource.js";
import type { ArtistsInformation } from "../../domain/entity/artist.entity.js";
import type { Stats } from "../../domain/entity/stats.entity.js";
import type { ArtistRepositoryStats } from "../../domain/repositories/artist-stats.datasource.js";

export class ArtistRepositoryStatsImpl implements ArtistRepositoryStats {
  constructor(private readonly artistDatasourceStats: ArtistsDatasourceStats) {}

  existArtist(id: number): Promise<boolean> {
    throw new Error("Method not implemented.");
  }
  deleteAllFromUserId(id: number): Promise<void> {
    throw new Error("Method not implemented.");
  }
  saveArtist(id: number, artist: string): Promise<void> {
    throw new Error("Method not implemented.");
  }
  updateTrackArtist(id: number, track: string): Promise<void> {
    throw new Error("Method not implemented.");
  }
  updateAlbumArtist(id: number, track: string): Promise<void> {
    throw new Error("Method not implemented.");
  }
  getStats(id: number): Promise<Stats> {
    throw new Error("Method not implemented.");
  }
  getInformationFromArtists(id: number): Promise<ArtistsInformation> {
    throw new Error("Method not implemented.");
  }
}
