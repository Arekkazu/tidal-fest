import { prisma } from "../../data/postgres/postgres.data.js";
import type { ArtistsDatasourcePersistence } from "../../domain/datasource/artist-persistence.datasource.js";
import type { Album } from "../../domain/entity/albums.entity.js";
import type { Track } from "../../domain/entity/track.entity.js";

export class ArtistPersistenceDataSourceImpl implements ArtistsDatasourcePersistence {
  getArtistFromTrack(track: string): Promise<Track> {
    const artist = await prisma.tracks.findFirst({
      where: {
        link: track,
      },
      include: {
        artist_tracks: {
          select: {
            artist: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });
    const artistTrack: Track = {};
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
