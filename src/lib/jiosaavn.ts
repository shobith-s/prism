/**
 * JioSaavn API Integration
 * Unofficial API for Indian music streaming
 */

const JIOSAAVN_API_BASE = 'https://saavn.dev/api';

export interface JioSaavnSong {
    id: string;
    name: string;
    type: string;
    year: string;
    releaseDate: string;
    duration: number;
    label: string;
    explicitContent: boolean;
    playCount: number;
    language: string;
    hasLyrics: boolean;
    url: string;
    copyright: string;
    album: {
        id: string;
        name: string;
        url: string;
    };
    artists: {
        primary: Array<{
            id: string;
            name: string;
            role: string;
            image: Array<{ quality: string; url: string }>;
            type: string;
            url: string;
        }>;
        featured: Array<any>;
        all: Array<any>;
    };
    image: Array<{
        quality: string;
        url: string;
    }>;
    downloadUrl: Array<{
        quality: string;
        url: string;
    }>;
}

export interface JioSaavnSearchResponse {
    success: boolean;
    data: {
        total: number;
        start: number;
        results: JioSaavnSong[];
    };
}

/**
 * Search for songs on JioSaavn
 */
export async function searchJioSaavn(query: string, limit: number = 10): Promise<JioSaavnSong[]> {
    try {
        const response = await fetch(
            `/api/jiosaavn?endpoint=/search/songs&query=${encodeURIComponent(query)}&limit=${limit}`
        );

        if (!response.ok) {
            console.error('JioSaavn API error:', response.statusText);
            return [];
        }

        const data: JioSaavnSearchResponse = await response.json();

        if (!data.success || !data.data.results) {
            console.warn('No results from JioSaavn');
            return [];
        }

        return data.data.results;
    } catch (error) {
        console.error('Failed to search JioSaavn:', error);
        return [];
    }
}

/**
 * Get song details by ID
 */
export async function getJioSaavnSong(songId: string): Promise<JioSaavnSong | null> {
    try {
        const response = await fetch(`/api/jiosaavn?endpoint=/songs/${songId}`);

        if (!response.ok) {
            console.error('JioSaavn API error:', response.statusText);
            return null;
        }

        const data = await response.json();
        return data.success ? data.data[0] : null;
    } catch (error) {
        console.error('Failed to get JioSaavn song:', error);
        return null;
    }
}

/**
 * Get best quality download URL (320kbps)
 */
export function getBestQualityUrl(song: JioSaavnSong): string {
    // Try to find 320kbps first
    const highQuality = song.downloadUrl.find(url => url.quality === '320kbps');
    if (highQuality) return highQuality.url;

    // Fallback to highest available
    return song.downloadUrl[song.downloadUrl.length - 1]?.url || '';
}

/**
 * Get proxied audio URL (to bypass CORS)
 */
export function getProxiedAudioUrl(song: JioSaavnSong): string {
    const directUrl = getBestQualityUrl(song);
    return `/api/proxy?url=${encodeURIComponent(directUrl)}`;
}

/**
 * Search for a specific track by name and artist
 */
export async function findJioSaavnTrack(
    trackName: string,
    artistName: string
): Promise<JioSaavnSong | null> {
    const query = `${trackName} ${artistName}`;
    const results = await searchJioSaavn(query, 5);

    if (results.length === 0) return null;

    // Return first result (usually most relevant)
    return results[0];
}

/**
 * Batch search for multiple tracks (for Spotify playlist import)
 */
export async function batchSearchJioSaavn(
    tracks: Array<{ name: string; artists: string[] }>
): Promise<Array<{ original: typeof tracks[0]; jiosaavn: JioSaavnSong | null }>> {
    const results = [];

    for (const track of tracks) {
        const artistName = track.artists.join(' ');
        const jiosaavnTrack = await findJioSaavnTrack(track.name, artistName);

        results.push({
            original: track,
            jiosaavn: jiosaavnTrack
        });

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    return results;
}
