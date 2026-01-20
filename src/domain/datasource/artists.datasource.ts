export interface ArtistInterface {
  id: bigint;
  link: string;
  artist_tracks: ArtistTrack[] | ArtistTrackFromUpsert[];
}

export interface ArtistTrack {
  artist: Artist;
}

export interface Artist {
  name: string;
}

export interface ArtistTrackFromUpsert {
  id: number;
  id_artist: number;
  id_tracks: number;
  artist: Artist;
}

export abstract class ArtistsDatasource {
  abstract getArtistByLinkTrackFromPrisma(
    linkTrack: string,
  ): Promise<ArtistInterface | null>;

  abstract upsertArtistTrack(
    artistTrackLink: string,
    artistsNames: string[],
  ): Promise<ArtistInterface | null>;
}
