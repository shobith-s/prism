"use client";

import { useState } from 'react';
import { Search, Link as LinkIcon, Loader2, Music, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { searchJioSaavn, JioSaavnSong } from '@/lib/jiosaavn';
import { importSpotifyPlaylist, SpotifyPlaylistTrack } from '@/lib/spotify-playlist-parser';
import { batchSearchJioSaavn } from '@/lib/jiosaavn';

export default function StringTheoryPage() {
    const [searchMode, setSearchMode] = useState<'manual' | 'playlist'>('manual');
    const [searchQuery, setSearchQuery] = useState('');
    const [playlistUrl, setPlaylistUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Manual search results
    const [searchResults, setSearchResults] = useState<JioSaavnSong[]>([]);

    // Playlist import results
    const [playlistName, setPlaylistName] = useState('');
    const [playlistTracks, setPlaylistTracks] = useState<Array<{
        original: SpotifyPlaylistTrack;
        jiosaavn: JioSaavnSong | null;
    }>>([]);

    const [selectedSong, setSelectedSong] = useState<JioSaavnSong | null>(null);

    // Manual search
    const handleManualSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        setIsLoading(true);
        setError('');
        setSearchResults([]);

        try {
            const results = await searchJioSaavn(searchQuery, 10);
            if (results.length === 0) {
                setError('No songs found. Try a different search term.');
            } else {
                setSearchResults(results);
            }
        } catch (err) {
            setError('Failed to search. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Playlist import
    const handlePlaylistImport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!playlistUrl.trim()) return;

        setIsLoading(true);
        setError('');
        setPlaylistTracks([]);

        try {
            // Step 1: Import Spotify playlist
            const playlist = await importSpotifyPlaylist(playlistUrl);

            if (!playlist) {
                setError('Failed to import playlist. Make sure it\'s a public Spotify playlist.');
                setIsLoading(false);
                return;
            }

            setPlaylistName(playlist.playlistName);

            // Step 2: Search JioSaavn for each track
            const tracks = playlist.tracks.map(track => ({
                name: track.name,
                artists: track.artists
            }));

            const results = await batchSearchJioSaavn(tracks);
            setPlaylistTracks(results);

        } catch (err) {
            setError('Failed to import playlist. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSongSelect = (song: JioSaavnSong) => {
        setSelectedSong(song);
        // TODO: Start visualization
    };

    return (
        <div className="min-h-screen bg-black text-white p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="text-center space-y-2">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 via-cyan-500 to-purple-600 bg-clip-text text-transparent">
                        String Theory
                    </h1>
                    <p className="text-white/60">Bio-Reactive 11-Dimensional Music Visualization</p>
                </div>

                {/* Search Mode Toggle */}
                <div className="flex justify-center gap-4">
                    <button
                        onClick={() => setSearchMode('manual')}
                        className={`px-6 py-3 rounded-lg font-medium transition-all ${searchMode === 'manual'
                                ? 'bg-emerald-500 text-white'
                                : 'bg-white/5 text-white/60 hover:bg-white/10'
                            }`}
                    >
                        <Search className="w-5 h-5 inline mr-2" />
                        Manual Search
                    </button>
                    <button
                        onClick={() => setSearchMode('playlist')}
                        className={`px-6 py-3 rounded-lg font-medium transition-all ${searchMode === 'playlist'
                                ? 'bg-emerald-500 text-white'
                                : 'bg-white/5 text-white/60 hover:bg-white/10'
                            }`}
                    >
                        <LinkIcon className="w-5 h-5 inline mr-2" />
                        Import Spotify Playlist
                    </button>
                </div>

                {/* Search Forms */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            {searchMode === 'manual' ? 'Search Indian Songs' : 'Import Spotify Playlist'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {searchMode === 'manual' ? (
                            <form onSubmit={handleManualSearch} className="space-y-4">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search for songs (e.g., Kesariya Arijit Singh)"
                                        className="flex-1 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="px-6 py-3 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <Search className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handlePlaylistImport} className="space-y-4">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={playlistUrl}
                                        onChange={(e) => setPlaylistUrl(e.target.value)}
                                        placeholder="Paste Spotify playlist URL (e.g., https://open.spotify.com/playlist/...)"
                                        className="flex-1 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="px-6 py-3 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            'Import'
                                        )}
                                    </button>
                                </div>
                                <p className="text-sm text-white/50">
                                    💡 Paste a public Spotify playlist link. We'll find matching songs on JioSaavn.
                                </p>
                            </form>
                        )}

                        {error && (
                            <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
                                {error}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Manual Search Results */}
                {searchMode === 'manual' && searchResults.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Search Results ({searchResults.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {searchResults.map((song) => (
                                    <button
                                        key={song.id}
                                        onClick={() => handleSongSelect(song)}
                                        className="p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500 transition-all text-left"
                                    >
                                        <div className="flex gap-3">
                                            <img
                                                src={song.image[2]?.url || song.image[0]?.url}
                                                alt={song.name}
                                                className="w-16 h-16 rounded"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-medium text-white truncate">{song.name}</h3>
                                                <p className="text-sm text-white/60 truncate">
                                                    {song.artists.primary.map(a => a.name).join(', ')}
                                                </p>
                                                <p className="text-xs text-white/40 mt-1">
                                                    {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Playlist Import Results */}
                {searchMode === 'playlist' && playlistTracks.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {playlistName} ({playlistTracks.length} tracks)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {playlistTracks.map((item, index) => (
                                    <div
                                        key={index}
                                        className="p-3 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between"
                                    >
                                        <div className="flex-1">
                                            <h4 className="font-medium text-white">
                                                {item.original.name}
                                            </h4>
                                            <p className="text-sm text-white/60">
                                                {item.original.artists.join(', ')}
                                            </p>
                                        </div>

                                        {item.jiosaavn ? (
                                            <button
                                                onClick={() => handleSongSelect(item.jiosaavn!)}
                                                className="px-4 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-all text-sm"
                                            >
                                                <Music className="w-4 h-4 inline mr-1" />
                                                Visualize
                                            </button>
                                        ) : (
                                            <span className="text-sm text-red-400">Not found on JioSaavn</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Selected Song Info */}
                {selectedSong && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Now Playing</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4">
                                <img
                                    src={selectedSong.image[2]?.url || selectedSong.image[0]?.url}
                                    alt={selectedSong.name}
                                    className="w-24 h-24 rounded-lg"
                                />
                                <div className="flex-1">
                                    <h3 className="text-2xl font-bold text-white">{selectedSong.name}</h3>
                                    <p className="text-lg text-white/60">
                                        {selectedSong.artists.primary.map(a => a.name).join(', ')}
                                    </p>
                                    <p className="text-sm text-white/40 mt-2">
                                        {selectedSong.album.name} • {selectedSong.year}
                                    </p>
                                </div>
                                <a
                                    href={selectedSong.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-3 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
                                >
                                    <ExternalLink className="w-5 h-5" />
                                </a>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
