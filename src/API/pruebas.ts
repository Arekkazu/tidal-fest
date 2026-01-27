import axios from "axios";
import { sleep } from "bun";
import { prisma } from "../data/postgres/postgres.data.js";
import {
  deleteAllById,
  existArtist,
  getArtistDetails,
  getArtists,
  getInformationArtist,
  getStats,
  saveArtist,
  updateAlbumArtist,
  updateTrackArtist,
} from "../data/redis/redis.local.js";
import type { ArtistInterface } from "../domain/datasource/artist-persistence.datasource.js";

const token = Bun.env.acces_token;

const client = axios.create({
  baseURL: "https://openapi.tidal.com/v2",
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.api+json",
  },
  timeout: 10_000,
});

async function getArtistIDfromTrack(
  trackArtistLink: string,
): Promise<string[]> {
  //console.log(`/tracks${trackArtistLink}&include=artists`);
  const response = await client.get(
    `/tracks${trackArtistLink}&include=artists`,
  );
  //console.log(`/tracks/${trackArtistLink}&include=artists`);
  const { data, included } = response.data;

  if (included.length === 1) {
    return [included[0].attributes.name];
  }
  const artists: string[] = included.map((artist) => artist.attributes.name);
  return artists;
}

async function getArtistIDfromAlbums(
  albumsArtistLink: string,
): Promise<string[]> {
  //console.log(`/tracks${trackArtistLink}&include=artists`);
  const response = await client.get(
    `/albums${albumsArtistLink}&include=artists`,
  );
  const { data, included } = response.data;

  if (included.length === 1) {
    return [included[0].attributes.name];
  }
  const artists: string[] = included.map((artist) => artist.attributes.name);
  return artists;
}

async function getArtisFromID(artistID: string) {
  const response = await client.get(`/artists/${artistID}`);
  const { data } = response.data;
  const { attributes } = data;
  return attributes.name;
}

async function getMe() {
  try {
    const response = await client.get("/users/me");
    const { data } = response.data;
    return data.id;
  } catch (error) {
    console.error("Error al obtener los datos del usuario:", error);
    throw error;
  }
}

async function getTracksFromCollection(id: string) {
  try {
    const response = await client.get(
      `/userCollections/${id}/relationships/tracks?countryCode=CO`,
    );

    return response.data;
  } catch (error) {
    console.error("Error al obtener las canciones de la colección:", error);
    throw error;
  }
}

function getCollection(id: string) {
  return client.get(`/userCollections/203211601?countryCode=CO`);
}

console.log(await getMe());

async function getArtis() {
  return await client.get(
    "/userCollections/203211601/relationships/artists?countryCode=CO",
  );
}

async function getArtistByLinkTrackFromPrisma(link) {
  const artist = await prisma.tracks.findFirst({
    where: {
      link: link,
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
  return artist; // Retorna { name: "...", id_tidal: "..." } o null si no existe
}

async function getArtistByLinkAlbumsFromPrisma(link) {
  const artist = await prisma.albums.findFirst({
    where: {
      link: link,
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
  const jsonString = JSON.stringify(artist, (key, value) => {
    if (typeof value === "bigint") {
      return parseInt(value.toString()); // Convierte BigInt a string
    }
    return value;
  });
  console.log("--> ", jsonString);
  return artist; // Retorna { name: "...", id_tidal: "..." } o null si no existe
}

async function getTracks(id: number) {
  console.time("TRACKS");
  let url =
    "/userCollections/203211601/relationships/tracks?countryCode=US&locale=en-US&include=tracks";
  let countTracks: number = 0;
  while (true) {
    const response = await client.get(url); // OBTENIENDO TRACK
    const { data } = response;
    const { included } = data;

    for (let i = 0; i < included.length; i++) {
      const artistIDLINKfromTrack =
        included[i].relationships.artists.links.self;

      let existingArtist: ArtistInterface | null =
        await getArtistByLinkTrackFromPrisma(artistIDLINKfromTrack);
      // Primero verificamos si existe y obtenemos los datos

      if (!existingArtist) {
        const artistID: string = artistIDLINKfromTrack.match(/\/\d+.*$/)[0];
        const artisName: string[] = await getArtistIDfromTrack(artistID);
        existingArtist = await prisma.tracks.upsert({
          where: {
            link: artistIDLINKfromTrack,
          },
          update: {}, // Si el track ya existe, no hacemos cambios en el link
          create: {
            link: artistIDLINKfromTrack,
            artist_tracks: {
              create: artisName.map((nombre) => ({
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
      }

      await sleep(500);
      const nameArtist: string | undefined =
        existingArtist?.artist_tracks[0]?.artist.name;
      console.log(existingArtist?.artist_tracks);
      if (nameArtist) {
        if (!(await existArtist(id, nameArtist))) {
          await saveArtist(id, nameArtist);
        }
        await updateTrackArtist(id, nameArtist);
      }
    }
    ++countTracks;
    if (data.links?.next) {
      url = data.links.next;
    } else {
      break;
    }
  }
  console.timeEnd("TRACKS");
  return countTracks;
}

async function getAlbums(id: number) {
  console.time("ALBUMS");
  let url = `/userCollections/${id}/relationships/albums?countryCode=US&locale=en-US&include=albums`;
  let countAlbums: number = 0;
  while (true) {
    const response = await client.get(url); // OBTENIENDO TRACK
    const { data } = response;
    const { included } = data;
    for (let i = 0; i < included.length; i++) {
      const artistIDLINKfromAlbum =
        included[i].relationships.artists.links.self;

      let existingArtist = await getArtistByLinkAlbumsFromPrisma(
        artistIDLINKfromAlbum,
      );

      // Primero verificamos si existe y obtenemos los datos

      if (!existingArtist) {
        const artistID = artistIDLINKfromAlbum.match(/\/\d+.*$/)[0];
        const artisName = await getArtistIDfromAlbums(artistID);
        existingArtist = await prisma.albums.upsert({
          where: {
            link: artistIDLINKfromAlbum,
          },
          update: {}, // Si el track ya existe, no hacemos cambios en el link
          create: {
            link: artistIDLINKfromAlbum,
            artist_albums: {
              create: artisName.map((nombre) => ({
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
        const jsonString = JSON.stringify(existingArtist, (key, value) => {
          if (typeof value === "bigint") {
            return parseInt(value.toString()); // Convierte BigInt a string
          }
          return value;
        });
        console.log(" UPSERTPRIMSA ALBUM--> ", jsonString);
        await sleep(500);
      }

      // REDIS CREO QUE QUEDA MEJOR ACA
      const nameArtist = existingArtist?.artist_albums[0]?.artist.name;
      if (nameArtist) {
        if (!(await existArtist(id, nameArtist))) {
          await saveArtist(id, nameArtist);
        }
        await updateAlbumArtist(id, nameArtist);
      }
    }
    ++countAlbums;
    if (data.links?.next) {
      url = data.links.next;
    } else {
      break;
    }
  }
  console.timeEnd("ALBUMS");
  return countAlbums;
}
//await getTracksFOR();

//await Promise.all([getTracks(), getAlbums()]);

async function main(id: number) {
  await Promise.all([getTracks(id), getAlbums(id)]);

  const userInfo = await getInformationArtist(id);
  // Obtenemos los máximos que guardamos en tiempo real
  const stats = await getStats(id);
  const maxT = parseInt(stats.tracks || "1");
  const maxA = parseInt(stats.albums || "1");

  const lineup = Object.entries(userInfo).map(([name, data]) => {
    // Cálculo de pesos entre 0 y 1
    const trackScore = (data.track / maxT) * 0.4;
    const albumScore = (data.albums / maxA) * 0.6;
    const totalScore = trackScore + albumScore;

    return {
      name,
      score: totalScore.toFixed(4),
      details: data,
    };
  });

  // Ordenar de mayor a menor
  const sortedLineup = lineup.sort((a, b) => b.score - a.score);

  const generateTiers = (sortedLineup) => {
    return {
      headliners: sortedLineup.slice(0, 5), // Los 5 fantásticos
      specialGuests: sortedLineup.slice(5, 20), // Siguientes 15 (Total 20)
      undercard: sortedLineup.slice(20, 50), // Siguientes 30 (Total 50)
      tinyLetters: sortedLineup.slice(50, 80), // El relleno del festival
    };
  };

  const tiers = generateTiers(sortedLineup);

  console.log("--- TOP 5 HEADLINERS ---");
  console.table(tiers.headliners);

  console.log("--- SPECIAL GUESTS ---");
  console.table(tiers.specialGuests);

  console.log("--- UNDERCARD ---");
  console.table(tiers.undercard);

  console.log("--- TINY LETTERS ---");
  console.table(tiers.tinyLetters);
}
(async () => {
  console.time("Promise ALL");
  await deleteAllById(203211601);
  await main(203211601);
  console.timeEnd("Promise ALL");
})();

// "/userCollections/203211601/relationships/tracks?countryCode=CO&locale=en-US&include=tracks";
