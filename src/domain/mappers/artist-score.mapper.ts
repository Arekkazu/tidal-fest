import type { Artist, ArtistScore } from "../entity/artist.entity.js";

export class ArtistScoreMapper {
  static calculate(
    artist: Artist,
    maxTracks: number,
    maxAlbums: number,
  ): ArtistScore {
    return {
      ...artist,
      score:
        (artist.tracks / maxTracks) * 0.4 + (artist.albums / maxAlbums) * 0.6,
    };
  }
}
