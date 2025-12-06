import { getAccessToken } from './spotify';

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

// Generic API request function
async function spotifyFetch<T>(endpoint: string): Promise<T> {
    const token = getAccessToken();

    if (!token) {
        throw new Error('No access token available');
    }

    const response = await fetch(`${SPOTIFY_API_BASE}${endpoint}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Unauthorized - token may be expired');
        }
        throw new Error(`Spotify API error: ${response.statusText}`);
    }

    return response.json();
}

// Types
export interface SpotifyUser {
    id: string;
    display_name: string;
    email: string;
    images: { url: string }[];
    followers: { total: number };
    country: string;
}

export interface SpotifyPlaylist {
    id: string;
    name: string;
    description: string;
    images: { url: string }[];
    tracks: {
        total: number;
        href: string;
    };
    owner: {
        display_name: string;
    };
}

export interface SpotifyTrack {
    id: string;
    name: string;
    artists: { name: string; id: string }[];
    album: {
        name: string;
        images: { url: string }[];
    };
    duration_ms: number;
    preview_url: string | null;
}

export interface AudioFeatures {
    id: string;
    energy: number;
    valence: number;
    danceability: number;
    acousticness: number;
    instrumentalness: number;
    liveness: number;
    speechiness: number;
    tempo: number;
    loudness: number;
    key: number;
    mode: number;
    time_signature: number;
}

export interface PlaylistTracksResponse {
    items: {
        track: SpotifyTrack;
    }[];
    next: string | null;
    total: number;
}

// API Functions

/**
 * Get current user's profile
 */
export async function getCurrentUser(): Promise<SpotifyUser> {
    return spotifyFetch<SpotifyUser>('/me');
}

/**
 * Get current user's playlists
 */
export async function getUserPlaylists(limit = 50): Promise<SpotifyPlaylist[]> {
    const response = await spotifyFetch<{ items: SpotifyPlaylist[] }>(
        `/me/playlists?limit=${limit}`
    );
    return response.items;
}

/**
 * Get tracks from a playlist
 */
export async function getPlaylistTracks(playlistId: string): Promise<SpotifyTrack[]> {
    const tracks: SpotifyTrack[] = [];
    let url = `/playlists/${playlistId}/tracks?limit=100`;

    while (url) {
        const response = await spotifyFetch<PlaylistTracksResponse>(url);
        tracks.push(...response.items.map(item => item.track));

        // Get next page if available
        url = response.next ? response.next.replace(SPOTIFY_API_BASE, '') : '';
    }

    return tracks;
}

/**
 * Get audio features for multiple tracks
 * Spotify API allows max 100 tracks per request
 */
export async function getAudioFeatures(trackIds: string[]): Promise<AudioFeatures[]> {
    const features: AudioFeatures[] = [];

    // Split into chunks of 100
    for (let i = 0; i < trackIds.length; i += 100) {
        const chunk = trackIds.slice(i, i + 100);
        const response = await spotifyFetch<{ audio_features: AudioFeatures[] }>(
            `/audio-features?ids=${chunk.join(',')}`
        );
        features.push(...response.audio_features.filter(f => f !== null));
    }

    return features;
}

/**
 * Get user's top tracks
 */
export async function getTopTracks(limit = 50): Promise<SpotifyTrack[]> {
    const response = await spotifyFetch<{ items: SpotifyTrack[] }>(
        `/me/top/tracks?limit=${limit}&time_range=medium_term`
    );
    return response.items;
}

/**
 * Get user's top artists
 */
export async function getTopArtists(limit = 50) {
    const response = await spotifyFetch<{ items: any[] }>(
        `/me/top/artists?limit=${limit}&time_range=medium_term`
    );
    return response.items;
}

/**
 * Get user's recently played tracks
 */
export async function getRecentlyPlayed(limit = 50) {
    const response = await spotifyFetch<{ items: any[] }>(
        `/me/player/recently-played?limit=${limit}`
    );
    return response.items;
}
