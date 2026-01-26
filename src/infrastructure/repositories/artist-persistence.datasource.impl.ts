import type { ArtistsDatasourcePersistence } from "../../domain/datasource/artist-persistence.datasource.js";
import type { Album } from "../../domain/entity/albums.entity.js";
import type { Track } from "../../domain/entity/track.entity.js";
import type { ArtistRepositoryPersistence } from "../../domain/repositories/artist-persistence.datasource.js";

export class ArtistRepositoryPersistenceImpl implements ArtistRepositoryPersistence {
  constructor(
    private readonly artistDatasourcePersistence: ArtistsDatasourcePersistence,
  ) {}
  getArtistFromTrack(track: string): Promise<Track> {
    throw new Error("Method not implemented.");
  }
  getArtistFromAlbum(album: string): Promise<Album> {
    throw new Error("Method not implemented.");
  }
  updateArtistFromTrack(track: string): Promise<Track> {
    throw new Error("Method not implemented.");
  }
  updateArtistFromAlbum(album: string): Promise<Album> {
    throw new Error("Method not implemented.");
  }
}
