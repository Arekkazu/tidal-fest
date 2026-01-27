import type { ArtistsDatasourceStats } from "../../domain/datasource/artist-stats.datasource.js";
import type { ArtistsInformation } from "../../domain/entity/artist.entity.js";
import type { Stats } from "../../domain/entity/stats.entity.js";
import type { ArtistRepositoryStats } from "../../domain/repositories/artist-stats.datasource.js";

export class ArtistRepositoryStatsImpl implements ArtistRepositoryStats {
  constructor(private readonly artistDatasourceStats: ArtistsDatasourceStats) {}

  existArtist(id: number): Promise<boolean> {
    return this.artistDatasourceStats.existArtist(id);
  }
  deleteAllFromUserId(id: number): Promise<void> {
    return this.artistDatasourceStats.deleteAllFromUserId(id);
  }
  saveArtist(id: number, artist: string): Promise<void> {
    return this.artistDatasourceStats.saveArtist(id, artist);
  }
  updateTrackArtist(id: number, track: string): Promise<void> {
    return this.artistDatasourceStats.updateTrackArtist(id, track);
  }
  updateAlbumArtist(id: number, track: string): Promise<void> {
    return this.artistDatasourceStats.updateAlbumArtist(id, track);
  }
  getStats(id: number): Promise<Stats> {
    return this.artistDatasourceStats.getStats(id);
  }
  getInformationFromArtists(id: number): Promise<ArtistsInformation> {
    return this.artistDatasourceStats.getInformationFromArtists(id);
  }
}
