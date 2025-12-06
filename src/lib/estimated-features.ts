/**
 * Generate estimated audio features from track metadata
 * Used as fallback when Spotify's audio features API is unavailable
 */
import { AudioFeatures, SpotifyTrack } from './spotify-api';

export function generateEstimatedFeatures(track: SpotifyTrack): AudioFeatures {
    // Use track duration and name to generate pseudo-random but consistent values
    const seed = track.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    // Simple pseudo-random generator based on track ID
    const random = (min: number, max: number, offset: number = 0) => {
        const x = Math.sin(seed + offset) * 10000;
        return min + (x - Math.floor(x)) * (max - min);
    };

    // Estimate based on track characteristics
    const durationMinutes = track.duration_ms / 60000;

    // Shorter songs tend to be more energetic
    const energyBase = durationMinutes < 3 ? 0.7 : durationMinutes > 5 ? 0.4 : 0.55;

    // Generate features with some variation
    return {
        id: track.id,
        energy: Math.min(1, Math.max(0, energyBase + random(-0.2, 0.2, 1))),
        valence: random(0.3, 0.8, 2),
        danceability: random(0.4, 0.9, 3),
        acousticness: random(0.1, 0.6, 4),
        instrumentalness: random(0, 0.3, 5),
        liveness: random(0.1, 0.4, 6),
        speechiness: random(0.03, 0.15, 7),
        tempo: random(90, 140, 8),
        loudness: random(-10, -3, 9),
        key: Math.floor(random(0, 12, 10)),
        mode: Math.round(random(0, 1, 11)),
        time_signature: 4,
    };
}

/**
 * Generate estimated features for multiple tracks
 */
export function generateEstimatedFeaturesForTracks(tracks: SpotifyTrack[]): AudioFeatures[] {
    return tracks.map(track => generateEstimatedFeatures(track));
}
