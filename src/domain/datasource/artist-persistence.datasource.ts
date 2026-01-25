import type { Album } from "../entity/albums.entity.js";
import type { Track } from "../entity/track.entity.js";

export abstract class ArtistsDatasourcePersistence {
  abstract getArtistFromTrack(track: string): Promise<Track>;
  abstract getArtistFromAlbum(album: string): Promise<Album>;
  abstract updateArtistFromTrack(track: string): Promise<Track>;
  abstract updateArtistFromAlbum(album: string): Promise<Album>;
}
