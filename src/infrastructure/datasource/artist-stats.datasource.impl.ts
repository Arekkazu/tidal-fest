import { randomUUID } from "crypto";
import { OAuthUUID, redis } from "../../data/redis/redis.data.js";
import type { ArtistsDatasourceStats } from "../../domain/datasource/artist-stats.datasource.js";
import type { ArtistsInformation } from "../../domain/entity/artist.entity.js";
import type { Stats } from "../../domain/entity/stats.entity.js";

export class ArtistStatsDataSourceImpl implements ArtistsDatasourceStats {
  async consumeTidalOAuthToken(uuid: string): Promise<string | null> {
    const key = `oauth:tidal:${uuid}`;

    const data = await redis.hgetall(key);

    if (!data || !data.access_token) {
      return null;
    }

    await redis.del(key);

    return data.access_token;
  }
  async existArtist(id: number, artist: string): Promise<boolean> {
    return (await redis.sIsMember(`${id}:artists`, artist)) == 1;
  }
  async deleteAllFromUserId(id: number): Promise<void> {
    const setKey = `${id}:artists`;
    const stats = `${id}:stats`;
    // 1. Obtener artistas
    const artists = await redis.smembers(setKey);

    if (artists.length > 0) {
      // 2. Construir claves de los hashes
      const hashKeys = artists.map((artist) => `${id}:artist:${artist}`);

      // 3. Borrar hashes
      await redis.del(hashKeys);
    }

    await redis.del(stats);
    // 4. Borrar el set
    await redis.del(setKey);
  }
  async addArtistSet(id: number, artist: string): Promise<number> {
    return await redis.sAdd(`${id}:artists`, artist);
  }
  async saveArtist(id: number, artist: string): Promise<void> {
    const added = await this.addArtistSet(id, artist);
    if (added === 1) {
      // Solo si fue creado ahora
      await redis.hSet(`${id}:artist:${artist}`, {
        track: 0,
        album: 0,
      });
    }
  }
  async updateTrackArtist(id: number, artist: string): Promise<void> {
    const newValue: number = await redis.hIncrBy(
      `${id}:artist:${artist}`,
      "track",
      1,
    );
    await this.updateMaxStats(id, "tracks", newValue); // Actualiza el máximo global
  }
  async updateAlbumArtist(id: number, artist: string): Promise<void> {
    const newValue: number = await redis.hIncrBy(
      `${id}:artist:${artist}`,
      "album",
      1,
    );
    await this.updateMaxStats(id, "albums", newValue); // Actualiza el máximo global
  }
  async updateMaxStats(
    id: number,
    type: string,
    maxValue: number,
  ): Promise<void> {
    const statsKey = `${id}:stats`;
    const currentMax = await redis.hget(statsKey, `max_${type}`);

    if (!currentMax || maxValue > parseInt(currentMax)) {
      await redis.hSet(statsKey, { [`max_${type}`]: maxValue });
    }
  }

  async getStats(id: number): Promise<Stats> {
    const statsKey = `${id}:stats`;
    const stats = await redis.hgetall(statsKey);

    return {
      totalAlbums: stats.albums || 1,
      totalTracks: stats.tracks || 1,
    };
  }
  async getArtists(id: number): Promise<string[]> {
    const artists = await redis.smembers(`${id}:artists`);
    return artists;
  }
  async getArtistDetails(
    id: number,
    artist: string,
  ): Promise<{ track: number; albums: number }> {
    const details = await redis.hgetall(`${id}:artist:${artist}`);

    return {
      track: parseInt(details.track || "0"),
      albums: parseInt(details.album || "0"),
    };
  }
  async getInformationFromArtists(id: number): Promise<ArtistsInformation> {
    const artists = await this.getArtists(id);
    const information: { [key: string]: { track: number; albums: number } } =
      {};
    for (const artist of artists) {
      const details = await this.getArtistDetails(id, artist);
      information[artist] = details;
    }
    return information;
  }
  async saveTidalOAuthToken(
    accessToken: string,
    expiresIn: number,
  ): Promise<OAuthUUID> {
    const uuid = randomUUID();
    const key = `oauth:tidal:${uuid}`;

    await redis.hSet(key, {
      access_token: accessToken,
      expires_at: Date.now() + expiresIn * 1000,
    });

    // TTL corto: solo para el redirect frontend → backend
    await redis.expire(key, 60);

    return uuid;
  }
}
