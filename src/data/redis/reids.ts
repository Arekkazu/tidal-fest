import { Redis } from "@upstash/redis";
const redis = new Redis({
  url: "https://loyal-racer-11296.upstash.io",
  token: "ASwgAAIncDFlYzRmOWNjYzg0YWU0YmIzYjY3ZWIxMjI2ZGJhZDZjYnAxMTEyOTY",
});

export const existArtist = async (id: number, artist: string) => {
  return (await redis.sismember(`${id}:artists`, artist)) === 1;
};

const addArtistSet = async (id: number, artist: string) => {
  return await redis.sadd(`${id}:artists`, artist);
};

export const saveArtist = async (id: number, artist: string) => {
  const added = await addArtistSet(id, artist);
  if (added === 1) {
    // Solo si fue creado ahora
    await redis.hset(`${id}:artist:${artist}`, {
      track: 0,
      album: 0,
    });
  }
};

export const updateAlbumArtist = async (
  id: number,
  artist: string,
  album: string,
) => {
  await redis.hincrby(`${id}:artist:${artist}`, "album", 1);
};

export const deleteAllById = async (id: number) => {
  const setKey = `${id}:artists`;

  // 1. Obtener artistas
  const artists = await redis.smembers(setKey);

  if (artists.length > 0) {
    // 2. Construir claves de los hashes
    const hashKeys = artists.map((artist) => `${id}:artist:${artist}`);

    // 3. Borrar hashes
    await redis.del(...hashKeys);
  }

  // 4. Borrar el set
  await redis.del(setKey);
};

/*
await redis.json.set("sesion:usuario123", "$", {
  userId: "123",
  artists: {
    "artista-1": {
      nombre: "Artista Uno",
      tracks: 150,
      album: 10,
    },
    "artista-2": {
      nombre: "Artista Dos",
      tracks: 85,
      album: 5,
    },
  },
});
*/
