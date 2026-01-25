export abstract class ArtistsDatasourceExternal {
  abstract getArtistFromTrack(track: string): Promise<string[]>;
  abstract getArtistFromAlbum(track: string): Promise<string[]>;
  abstract getUserInformation(): Promise<number>;
  abstract getTracksFromUsersCollections(): Promise<number>;
  abstract getAlbumsFromUserCollections(): Promise<number>;
}
