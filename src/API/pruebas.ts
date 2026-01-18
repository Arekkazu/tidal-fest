import axios from "axios";
import { sleep } from "bun";
import { prisma } from "../lib/postgres.data.js";
import { deleteAllById, existArtist, saveArtist } from "../utils/reids.js";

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
    `/tracks/${trackArtistLink}&include=artists`,
  );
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
    `/albums/${albumsArtistLink}&include=artists`,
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
  return artist; // Retorna { name: "...", id_tidal: "..." } o null si no existe
}

async function getTracks() {
  console.time("TRACKS");
  let url =
    "/userCollections/203211601/relationships/tracks?countryCode=US&locale=en-US&include=tracks";

  while (true) {
    const response = await client.get(url); // OBTENIENDO TRACK
    const { data } = response;
    const { included } = data;
    for (let i = 0; i < included.length; i++) {
      const artistIDLINKfromTrack =
        included[i].relationships.artists.links.self;
      const existingArtist = await getArtistByLinkAlbumsFromPrisma(
        artistIDLINKfromTrack,
      );
      // Primero verificamos si existe y obtenemos los datos

      if (!existingArtist) {
        const artistID = artistIDLINKfromTrack.match(/\/\d+.*$/)[0];
        const artisName = await getArtistIDfromTrack(artistID);
        await prisma.tracks.upsert({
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
    }
    if (data.links?.next) {
      url = data.links.next;
    } else {
      break;
    }
  }
  console.timeEnd("TRACKS");
}

async function getAlbums(id: number) {
  let url = `/userCollections/${id}/relationships/albums?countryCode=US&locale=en-US&include=albums`;
  while (true) {
    const response = await client.get(url); // OBTENIENDO TRACK
    const { data } = response;
    const { included } = data;
    for (let i = 0; i < included.length; i++) {
      const artistIDLINKfromAlbum =
        included[i].relationships.artists.links.self;

      const existingArtist = await getArtistByLinkAlbumsFromPrisma(
        artistIDLINKfromAlbum,
      );
      const nameArtist = existingArtist?.artist_albums[0]?.artist.name;
      // Primero verificamos si existe y obtenemos los datos

      if (!existingArtist) {
        const artistID = artistIDLINKfromAlbum.match(/\/\d+.*$/)[0];
        console.log("albums Artist: ", existingArtist);
        const artisName = await getArtistIDfromAlbums(artistID);
        console.log(artisName);
        await prisma.albums.upsert({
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
        await sleep(500);
      }
      if (!(await existArtist(id, nameArtist!))) {
        await saveArtist(id, nameArtist!);
      }
    }
    // REDIS CREO QUE QUEDA MEJOR ACA

    if (data.links?.next) {
      url = data.links.next;
    } else {
      break;
    }
  }
  console.timeEnd("Albums");
}
//await getTracksFOR();

console.time("Promise ALL");
//await Promise.all([getTracks(), getAlbums()]);
console.timeEnd("Promise ALL");

async function main(id: number) {
  Promise.all([getTracks(), getAlbums(id)]);
}
(async () => {
  deleteAllById(203211601);
  // await main(203211601);
})();

// "/userCollections/203211601/relationships/tracks?countryCode=CO&locale=en-US&include=tracks";
