import { createClient } from "redis";
const redis = createClient({ url: "redis://localhost:6379" });

redis.on("error", (err) => {
  console.error("Redis error", err);
});

await redis.connect();
export const existArtist = async (id: number, artist: string) => {
  return (await redis.sIsMember(`${id}:artists`, artist)) === 1;
};

const addArtistSet = async (id: number, artist: string) => {
  return await redis.sAdd(`${id}:artists`, artist);
};

export const saveArtist = async (id: number, artist: string) => {
  const added = await addArtistSet(id, artist);
  if (added === 1) {
    // Solo si fue creado ahora
    await redis.hSet(`${id}:artist:${artist}`, {
      track: 0,
      album: 0,
    });
  }
};

export const updateAlbumArtist = async (id: number, artist: string) => {
  const newValue = await redis.hIncrBy(`${id}:artist:${artist}`, "album", 1);
  await updateMaxStats(id, "albums", newValue); // Actualiza el máximo global
};

export const updateTrackArtist = async (id: number, artist: string) => {
  const newValue = await redis.hIncrBy(`${id}:artist:${artist}`, "track", 1);
  await updateMaxStats(id, "tracks", newValue); // Actualiza el máximo global
};

export const deleteAllById = async (id: number) => {
  const setKey = `${id}:artists`;
  const stats = `${id}:stats`;
  // 1. Obtener artistas
  const artists = await redis.sMembers(setKey);

  if (artists.length > 0) {
    // 2. Construir claves de los hashes
    const hashKeys = artists.map((artist) => `${id}:artist:${artist}`);

    // 3. Borrar hashes
    await redis.del(hashKeys);
  }

  await redis.del(stats);
  // 4. Borrar el set
  await redis.del(setKey);
};

export const getArtists = async (id: number) => {
  const artists = await redis.sMembers(`${id}:artists`);
  return artists;
};

export const getArtistDetails = async (
  id: number,
  artist: string,
): Promise<{ track: number; albums: number }> => {
  const details = await redis.hGetAll(`${id}:artist:${artist}`);

  return {
    track: parseInt(details.track || "0"),
    albums: parseInt(details.album || "0"),
  };
};

export const getInformationArtist = async (id: number) => {
  const artists = await getArtists(id);
  const information: { [key: string]: { track: number; albums: number } } = {};
  for (const artist of artists) {
    const details = await getArtistDetails(id, artist);
    information[artist] = details;
  }
  return information;
};

const updateMaxStats = async (id, type, newValue) => {
  const statsKey = `${id}:stats`;
  const currentMax = await redis.hGet(statsKey, `max_${type}`);

  if (!currentMax || newValue > parseInt(currentMax)) {
    await redis.hSet(statsKey, `max_${type}`, newValue);
  }
};

export const getStats = async (id: number) => {
  const statsKey = `${id}:stats`;
  const stats = await redis.hGetAll(statsKey);
  return stats;
};
