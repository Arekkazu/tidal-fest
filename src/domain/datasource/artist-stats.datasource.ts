import type { ArtistsInformation } from "../entity/artist.entity.js";
import type { Stats } from "../entity/stats.entity.js";

export abstract class ArtistsDatasourceStats {
  abstract existArtist(id: number): Promise<boolean>;
  abstract deleteAllFromUserId(id: number): Promise<void>;
  abstract saveArtist(id: number, artist: string): Promise<void>;
  abstract updateTrackArtist(id: number, track: string): Promise<void>;
  abstract updateAlbumArtist(id: number, track: string): Promise<void>;
  abstract getStats(id: number): Promise<Stats>;
  abstract getInformationFromArtists(id: number): Promise<ArtistsInformation>;
}
