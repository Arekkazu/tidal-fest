import type { ArtistsDatasourcePersistence } from "../../domain/datasource/artist-persistence.datasource.js";
import type { Album } from "../../domain/entity/albums.entity.js";
import type { Track } from "../../domain/entity/track.entity.js";
import type { ArtistPersistenceRepository } from "../../domain/repositories/artist-persistence.datasource.js";

export class ArtistPersistenceRepositoryImpl implements ArtistPersistenceRepository {
  constructor(
    private readonly artistDatasourcePersistence: ArtistsDatasourcePersistence,
  ) {}
  getArtistFromTrack(track: string): Promise<Track> {
    return this.artistDatasourcePersistence.getArtistFromTrack(track);
  }
  getArtistFromAlbum(album: string): Promise<Album> {
    return this.artistDatasourcePersistence.getArtistFromAlbum(album);
  }
  updateArtistFromTrack(track: string): Promise<Track> {
    return this.artistDatasourcePersistence.updateArtistFromTrack(track);
  }
  updateArtistFromAlbum(album: string): Promise<Album> {
    return this.artistDatasourcePersistence.updateArtistFromAlbum(album);
  }
}
