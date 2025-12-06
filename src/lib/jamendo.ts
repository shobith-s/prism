/**
 * Jamendo API Integration
 * Free music streaming with full songs
 */

const JAMENDO_CLIENT_ID = process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID || 'demo'; // 'demo' works for testing
const JAMENDO_API_BASE = 'https://api.jamendo.com/v3.0';

export interface JamendoTrack {
    id: string;
    name: string;
    artist_name: string;
    album_name: string;
    duration: number;
    image: string;
    audio: string;
    audiodownload: string;
}

/**
 * Search Jamendo for tracks
 */
export async function searchJamendo(
    query: string,
    limit: number = 5
): Promise<JamendoTrack[]> {
    try {
        const response = await fetch(
            `${JAMENDO_API_BASE}/tracks/?client_id=${JAMENDO_CLIENT_ID}&format=json&limit=${limit}&search=${encodeURIComponent(query)}&include=musicinfo&audioformat=mp32`
        );

        if (!response.ok) {
            console.error('Jamendo API error:', response.statusText);
            return [];
        }

        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Failed to search Jamendo:', error);
        return [];
    }
}

/**
 * Get streaming URL for a Jamendo track
 */
export function getJamendoStreamUrl(trackId: string): string {
    return `${JAMENDO_API_BASE}/tracks/file/?client_id=${JAMENDO_CLIENT_ID}&id=${trackId}&audioformat=mp32`;
}

/**
 * Search for a specific track by name and artist
 */
export async function findJamendoTrack(
    trackName: string,
    artistName: string
): Promise<JamendoTrack | null> {
    const query = `${artistName} ${trackName}`;
    const results = await searchJamendo(query, 1);
    return results.length > 0 ? results[0] : null;
}
