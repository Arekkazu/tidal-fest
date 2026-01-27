import type { Album } from "../entity/albums.entity.js";
import type { Track } from "../entity/track.entity.js";

export abstract class ArtistsDatasourcePersistence {
  abstract getArtistFromTrack(track: string): Promise<Track | null>;
  abstract getArtistFromAlbum(album: string): Promise<Album | null>;
  abstract updateArtistFromTrack(
    track: string,
    artists: string[],
  ): Promise<Track>;
  abstract updateArtistFromAlbum(
    album: string,
    artists: string[],
  ): Promise<Album>;
}
