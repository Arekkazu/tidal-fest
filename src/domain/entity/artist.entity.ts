export interface Artist {
  name: string;
}
export interface ArtistsInformation {
  [key: string]: { track: number; albums: number };
}

export interface ArtistScore {
  name: string;
  score: number;
}
