export interface AudioFeatures {
  danceability: number;
  energy: number; // Used for Height (Y-axis)
  valence: number; // Used for Color
  tempo: number;
  acousticness: number;
  id: string;
}

export interface Track {
  id: string;
  name: string;
  artist: string;
  albumArt: string;
  uri: string; // Spotify URI for playback
  duration_ms: number;
  features?: AudioFeatures; // Optional until we fetch them
  
  // 3D Coordinates (Calculated on client)
  position?: [number, number, number]; 
  color?: string;
}

export interface Playlist {
  id: string;
  name: string;
  image: string;
  tracks: Track[];
}