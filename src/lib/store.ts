import { create } from 'zustand';
import type { SpotifyUser, SpotifyPlaylist, SpotifyTrack, AudioFeatures } from './spotify-api';

// User Store
interface UserStore {
  user: SpotifyUser | null;
  isLoading: boolean;
  error: string | null;
  setUser: (user: SpotifyUser | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isLoading: false,
  error: null,
  setUser: (user) => set({ user, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
}));

// Playlists Store
interface PlaylistsStore {
  playlists: SpotifyPlaylist[];
  selectedPlaylist: SpotifyPlaylist | null;
  isLoading: boolean;
  error: string | null;
  setPlaylists: (playlists: SpotifyPlaylist[]) => void;
  setSelectedPlaylist: (playlist: SpotifyPlaylist | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const usePlaylistsStore = create<PlaylistsStore>((set) => ({
  playlists: [],
  selectedPlaylist: null,
  isLoading: false,
  error: null,
  setPlaylists: (playlists) => set({ playlists, error: null }),
  setSelectedPlaylist: (selectedPlaylist) => set({ selectedPlaylist }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
}));

// Tracks Store
interface TracksStore {
  tracks: SpotifyTrack[];
  audioFeatures: Map<string, AudioFeatures>;
  isLoading: boolean;
  error: string | null;
  setTracks: (tracks: SpotifyTrack[]) => void;
  setAudioFeatures: (features: AudioFeatures[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearTracks: () => void;
}

export const useTracksStore = create<TracksStore>((set) => ({
  tracks: [],
  audioFeatures: new Map(),
  isLoading: false,
  error: null,
  setTracks: (tracks) => set({ tracks, error: null }),
  setAudioFeatures: (features) => {
    const audioFeatures = new Map<string, AudioFeatures>();
    features.forEach(feature => {
      if (feature) {
        audioFeatures.set(feature.id, feature);
      }
    });
    set({ audioFeatures });
  },
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  clearTracks: () => set({ tracks: [], audioFeatures: new Map() }),
}));

// Stats Store (for dashboard stats)
interface StatsStore {
  totalPlaylists: number;
  totalTracks: number;
  uniqueArtists: number;
  topGenres: { name: string; count: number }[];
  setStats: (stats: Partial<StatsStore>) => void;
}

export const useStatsStore = create<StatsStore>((set) => ({
  totalPlaylists: 0,
  totalTracks: 0,
  uniqueArtists: 0,
  topGenres: [],
  setStats: (stats) => set(stats),
}));