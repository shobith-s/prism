import { create } from 'zustand';
import { Track, Playlist } from './types';

interface AppState {
  token: string | null;
  playlists: Playlist[];
  activePlaylist: Playlist | null;
  selectedTrack: Track | null;
  viewMode: 'list' | 'dimension'; // Toggles between Grid and 3D World

  setToken: (token: string) => void;
  setPlaylists: (playlists: Playlist[]) => void;
  setActivePlaylist: (playlist: Playlist) => void;
  setSelectedTrack: (track: Track | null) => void;
  toggleViewMode: () => void;
}

export const useStore = create<AppState>((set) => ({
  token: null,
  playlists: [],
  activePlaylist: null,
  selectedTrack: null,
  viewMode: 'list',

  setToken: (token) => set({ token }),
  setPlaylists: (playlists) => set({ playlists }),
  setActivePlaylist: (playlist) => set({ activePlaylist: playlist }),
  setSelectedTrack: (track) => set({ selectedTrack: track }),
  toggleViewMode: () => set((state) => ({ 
    viewMode: state.viewMode === 'list' ? 'dimension' : 'list' 
  })),
}));