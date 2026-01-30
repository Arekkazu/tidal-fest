import type { OAuthUUID } from "../../data/redis/redis.data.js";
import type { ArtistsInformation } from "../entity/artist.entity.js";
import type { Stats } from "../entity/stats.entity.js";

export abstract class ArtistsDatasourceStats {
  abstract existArtist(id: number, artist: string): Promise<boolean>;

  abstract deleteAllFromUserId(id: number): Promise<void>;
  abstract addArtistSet(id: number, artist: string): Promise<number>;
  abstract saveArtist(id: number, artist: string): Promise<void>;
  abstract updateTrackArtist(id: number, artist: string): Promise<void>;
  abstract updateAlbumArtist(id: number, artist: string): Promise<void>;
  abstract updateMaxStats(
    id: number,
    type: string,
    maxValue: number,
  ): Promise<void>;
  abstract getStats(id: number): Promise<Stats>;
  abstract getArtists(id: number): Promise<string[]>;
  abstract getInformationFromArtists(id: number): Promise<ArtistsInformation>;
  abstract saveTidalOAuthToken(
    accessToken: string,
    expiresIn: number,
  ): Promise<OAuthUUID>;
  abstract getArtistDetails(
    id: number,
    artist: string,
  ): Promise<{ track: number; albums: number }>;
  abstract consumeTidalOAuthToken(uuid: string): Promise<string | null>;
}
