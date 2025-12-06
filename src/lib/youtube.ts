/**
 * YouTube Integration Service
 * Searches YouTube for tracks and provides playback URLs
 */

const YOUTUBE_API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY || '';
const YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';

export interface YouTubeVideo {
    id: string;
    title: string;
    channelTitle: string;
    thumbnail: string;
}

/**
 * Search YouTube for a track
 */
export async function searchYouTube(
    trackName: string,
    artistName: string
): Promise<YouTubeVideo | null> {
    try {
        const query = `${artistName} ${trackName} official audio`;

        const response = await fetch(
            `${YOUTUBE_SEARCH_URL}?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=1&key=${YOUTUBE_API_KEY}`
        );

        if (!response.ok) {
            console.error('YouTube API error:', response.statusText);
            return null;
        }

        const data = await response.json();

        if (!data.items || data.items.length === 0) {
            console.warn('No YouTube results found for:', query);
            return null;
        }

        const video = data.items[0];

        return {
            id: video.id.videoId,
            title: video.snippet.title,
            channelTitle: video.snippet.channelTitle,
            thumbnail: video.snippet.thumbnails.medium.url,
        };
    } catch (error) {
        console.error('Failed to search YouTube:', error);
        return null;
    }
}

/**
 * Get YouTube embed URL
 */
export function getYouTubeEmbedUrl(videoId: string): string {
    return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=1`;
}

/**
 * Get YouTube watch URL
 */
export function getYouTubeWatchUrl(videoId: string): string {
    return `https://www.youtube.com/watch?v=${videoId}`;
}
