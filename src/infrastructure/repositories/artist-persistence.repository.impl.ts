import type { ArtistsDatasourcePersistence } from "../../domain/datasource/artist-persistence.datasource.js";
import type { Album } from "../../domain/entity/albums.entity.js";
import type { Track } from "../../domain/entity/track.entity.js";
import type { ArtistPersistenceRepository } from "../../domain/repositories/artist-persistence.repository.js";

export class ArtistPersistenceRepositoryImpl implements ArtistPersistenceRepository {
  constructor(
    private readonly artistDatasourcePersistence: ArtistsDatasourcePersistence,
  ) {}
  getArtistFromTrack(track: string): Promise<Track | null> {
    return this.artistDatasourcePersistence.getArtistFromTrack(track);
  }
  getArtistFromAlbum(album: string): Promise<Album | null> {
    return this.artistDatasourcePersistence.getArtistFromAlbum(album);
  }
  updateArtistFromTrack(track: string, artists: string[]): Promise<Track> {
    return this.artistDatasourcePersistence.updateArtistFromTrack(
      track,
      artists,
    );
  }
  updateArtistFromAlbum(album: string, artists: string[]): Promise<Album> {
    return this.artistDatasourcePersistence.updateArtistFromAlbum(
      album,
      artists,
    );
  }
}
