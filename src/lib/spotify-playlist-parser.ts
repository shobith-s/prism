/**
 * Spotify Playlist Parser
 * Extracts track data from public Spotify playlists
 */

export interface SpotifyPlaylistTrack {
    name: string;
    artists: string[];
    album: string;
    duration_ms: number;
}

/**
 * Extract playlist ID from Spotify URL
 */
export function extractPlaylistId(url: string): string | null {
    // Supports formats:
    // https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M
    // spotify:playlist:37i9dQZF1DXcBWIGoYBM5M

    const patterns = [
        /playlist\/([a-zA-Z0-9]+)/,
        /playlist:([a-zA-Z0-9]+)/
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }

    return null;
}

/**
 * Fetch public playlist data from Spotify (no auth required)
 */
export async function fetchSpotifyPlaylist(playlistId: string): Promise<{
    name: string;
    description: string;
    tracks: SpotifyPlaylistTrack[];
} | null> {
    try {
        // Spotify's public API endpoint (works without auth for public playlists)
        const response = await fetch(
            `https://api.spotify.com/v1/playlists/${playlistId}`,
            {
                headers: {
                    'Accept': 'application/json'
                }
            }
        );

        if (!response.ok) {
            console.error('Spotify API error:', response.status, response.statusText);
            return null;
        }

        const data = await response.json();

        // Extract track information
        const tracks: SpotifyPlaylistTrack[] = data.tracks.items.map((item: any) => ({
            name: item.track.name,
            artists: item.track.artists.map((a: any) => a.name),
            album: item.track.album.name,
            duration_ms: item.track.duration_ms
        }));

        return {
            name: data.name,
            description: data.description || '',
            tracks
        };
    } catch (error) {
        console.error('Failed to fetch Spotify playlist:', error);
        return null;
    }
}

/**
 * Import Spotify playlist and prepare for JioSaavn search
 */
export async function importSpotifyPlaylist(url: string): Promise<{
    playlistName: string;
    tracks: SpotifyPlaylistTrack[];
} | null> {
    const playlistId = extractPlaylistId(url);

    if (!playlistId) {
        console.error('Invalid Spotify playlist URL');
        return null;
    }

    const playlist = await fetchSpotifyPlaylist(playlistId);

    if (!playlist) {
        return null;
    }

    return {
        playlistName: playlist.name,
        tracks: playlist.tracks
    };
}
