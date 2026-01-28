import { prisma } from "../../data/postgres/postgres.data.js";
import type { ArtistsDatasourcePersistence } from "../../domain/datasource/artist-persistence.datasource.js";
import type { Album } from "../../domain/entity/albums.entity.js";
import { Artist } from "../../domain/entity/artist.entity.js";
import type { Track } from "../../domain/entity/track.entity.js";

export class ArtistPersistenceDataSourceImpl implements ArtistsDatasourcePersistence {
  async getArtistFromTrack(track: string): Promise<Track | null> {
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
    if (!artist) {
      return artist;
    }
    const artistTrack: Artist[] = artist.artist_tracks.map(
      (artist): Artist => ({ name: artist.artist.name }),
    );

    return {
      artists: artistTrack,
    };
  }
  async getArtistFromAlbum(album: string): Promise<Album | null> {
    const artist = await prisma.albums.findFirst({
      where: {
        link: album,
      },
      include: {
        artist_albums: {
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
    if (!artist) {
      return artist;
    }
    const artistTrack: Artist[] = artist.artist_albums.map(
      (artist): Artist => ({ name: artist.artist.name }),
    );

    return {
      artists: artistTrack,
    };
  }
  async updateArtistFromTrack(
    track: string,
    artists: string[],
  ): Promise<Track> {
    const artistsFromDatabase = await prisma.tracks.upsert({
      where: {
        link: track,
      },
      update: {}, // Si el track ya existe, no hacemos cambios en el link
      create: {
        link: track,
        artist_tracks: {
          create: artists.map((nombre) => ({
            artist: {
              connectOrCreate: {
                where: { name: nombre },
                create: { name: nombre },
              },
            },
          })),
        },
      },
      include: {
        artist_tracks: {
          include: {
            artist: true,
          },
        },
      },
    });
    const artistsName: Artist[] = artistsFromDatabase.artist_tracks.map(
      (artists) => {
        return { name: artists.artist.name };
      },
    );
    return {
      artists: artistsName,
    };
  }
  async updateArtistFromAlbum(
    album: string,
    artists: string[],
  ): Promise<Album> {
    const artistsFromDataBase = await prisma.albums.upsert({
      where: {
        link: album,
      },
      update: {}, // Si el track ya existe, no hacemos cambios en el link
      create: {
        link: album,
        artist_albums: {
          create: artists.map((nombre) => ({
            artist: {
              connectOrCreate: {
                where: { name: nombre },
                create: { name: nombre },
              },
            },
          })),
        },
      },
      include: {
        artist_albums: {
          include: {
            artist: true,
          },
        },
      },
    });
    const artistsName: Artist[] = artistsFromDataBase.artist_albums.map(
      (artists) => {
        return { name: artists.artist.name };
      },
    );

    return {
      artists: artistsName,
    };
  }
}
