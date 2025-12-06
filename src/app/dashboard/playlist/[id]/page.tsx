"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Music, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlaylistsStore, useTracksStore } from '@/lib/store';
import { getPlaylistTracks, getAudioFeatures } from '@/lib/spotify-api';

export default function PlaylistDetailPage() {
    const router = useRouter();
    const params = useParams();
    const playlistId = params.id as string;

    const { playlists } = usePlaylistsStore();
    const { tracks, audioFeatures, setTracks, setAudioFeatures, setLoading, setError } = useTracksStore();

    const [sortBy, setSortBy] = useState<'name' | 'energy' | 'valence' | 'danceability' | 'tempo'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [searchQuery, setSearchQuery] = useState('');

    const playlist = playlists.find(p => p.id === playlistId);

    useEffect(() => {
        if (!playlistId) return;

        const fetchPlaylistData = async () => {
            try {
                setLoading(true);

                // Fetch tracks
                const tracksData = await getPlaylistTracks(playlistId);
                setTracks(tracksData);

                // Fetch audio features (non-blocking - continue even if this fails)
                const trackIds = tracksData.map(t => t.id).filter(Boolean);
                if (trackIds.length > 0) {
                    try {
                        const features = await getAudioFeatures(trackIds);
                        setAudioFeatures(features);
                    } catch (featureError) {
                        console.error('Failed to fetch audio features (non-critical):', featureError);
                        // Continue without audio features - tracks will still display
                    }
                }
            } catch (error) {
                console.error('Failed to fetch playlist data:', error);
                setError(error instanceof Error ? error.message : 'Failed to fetch playlist data');
            } finally {
                setLoading(false);
            }
        };

        fetchPlaylistData();
    }, [playlistId, setTracks, setAudioFeatures, setLoading, setError]);

    // Filter and sort tracks
    const filteredTracks = tracks.filter(track => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            track.name.toLowerCase().includes(query) ||
            track.artists.some(a => a.name.toLowerCase().includes(query))
        );
    });

    const sortedTracks = [...filteredTracks].sort((a, b) => {
        if (sortBy === 'name') {
            return sortOrder === 'asc'
                ? a.name.localeCompare(b.name)
                : b.name.localeCompare(a.name);
        }

        const aFeatures = audioFeatures.get(a.id);
        const bFeatures = audioFeatures.get(b.id);

        if (!aFeatures || !bFeatures) return 0;

        const aValue = aFeatures[sortBy];
        const bValue = bFeatures[sortBy];

        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });

    const handleSort = (column: typeof sortBy) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('asc');
        }
    };

    const formatDuration = (ms: number) => {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const getFeatureColor = (value: number) => {
        // Green for high values, red for low values
        const hue = value * 120; // 0 = red, 120 = green
        return `hsl(${hue}, 70%, 50%)`;
    };

    if (!playlist) {
        return (
            <div className="p-6">
                <p className="text-white/60">Playlist not found. Please go back and select a playlist.</p>
                <button
                    onClick={() => router.push('/dashboard/playlists')}
                    className="mt-4 px-4 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600"
                >
                    Back to Playlists
                </button>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Back Button */}
            <button
                onClick={() => router.push('/dashboard/playlists')}
                className="flex items-center gap-2 text-white/70 hover:text-white transition-colors"
            >
                <ArrowLeft className="w-5 h-5" />
                Back to Playlists
            </button>

            {/* Playlist Header */}
            <div className="flex items-start gap-6">
                {playlist.images?.[0]?.url ? (
                    <img
                        src={playlist.images[0].url}
                        alt={playlist.name}
                        className="w-48 h-48 rounded-lg shadow-lg"
                    />
                ) : (
                    <div className="w-48 h-48 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                        <Music className="w-24 h-24 text-white/50" />
                    </div>
                )}

                <div className="flex-1">
                    <p className="text-sm text-white/50 mb-2">PLAYLIST</p>
                    <h1 className="text-4xl font-bold text-white mb-4">{playlist.name}</h1>
                    {playlist.description && (
                        <p className="text-white/60 mb-4">{playlist.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-white/50">
                        <span>{playlist.owner.display_name}</span>
                        <span>•</span>
                        <span>{tracks.length} tracks</span>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-white/70">Total Tracks</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{tracks.length}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-white/70">Avg Energy</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-500">
                            {audioFeatures.size > 0
                                ? Math.round((Array.from(audioFeatures.values()).reduce((sum, f) => sum + f.energy, 0) / audioFeatures.size) * 100)
                                : 0}%
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-white/70">Avg Valence</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-500">
                            {audioFeatures.size > 0
                                ? Math.round((Array.from(audioFeatures.values()).reduce((sum, f) => sum + f.valence, 0) / audioFeatures.size) * 100)
                                : 0}%
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-white/70">Avg Tempo</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-500">
                            {audioFeatures.size > 0
                                ? Math.round(Array.from(audioFeatures.values()).reduce((sum, f) => sum + f.tempo, 0) / audioFeatures.size)
                                : 0} BPM
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <div>
                <input
                    type="text"
                    placeholder="Search tracks or artists..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
            </div>

            {/* Track Table */}
            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="border-b border-white/10 sticky top-0 bg-black/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white/50">#</th>
                                    <th
                                        className="px-4 py-3 text-left text-xs font-medium text-white/50 cursor-pointer hover:text-white"
                                        onClick={() => handleSort('name')}
                                    >
                                        Title {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white/50">Album</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white/50">
                                        <Clock className="w-4 h-4" />
                                    </th>
                                    <th
                                        className="px-4 py-3 text-center text-xs font-medium text-white/50 cursor-pointer hover:text-white"
                                        onClick={() => handleSort('energy')}
                                    >
                                        Energy {sortBy === 'energy' && (sortOrder === 'asc' ? '↑' : '↓')}
                                    </th>
                                    <th
                                        className="px-4 py-3 text-center text-xs font-medium text-white/50 cursor-pointer hover:text-white"
                                        onClick={() => handleSort('valence')}
                                    >
                                        Valence {sortBy === 'valence' && (sortOrder === 'asc' ? '↑' : '↓')}
                                    </th>
                                    <th
                                        className="px-4 py-3 text-center text-xs font-medium text-white/50 cursor-pointer hover:text-white"
                                        onClick={() => handleSort('danceability')}
                                    >
                                        Dance {sortBy === 'danceability' && (sortOrder === 'asc' ? '↑' : '↓')}
                                    </th>
                                    <th
                                        className="px-4 py-3 text-center text-xs font-medium text-white/50 cursor-pointer hover:text-white"
                                        onClick={() => handleSort('tempo')}
                                    >
                                        Tempo {sortBy === 'tempo' && (sortOrder === 'asc' ? '↑' : '↓')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedTracks.map((track, index) => {
                                    const features = audioFeatures.get(track.id);
                                    return (
                                        <tr
                                            key={track.id}
                                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                        >
                                            <td className="px-4 py-3 text-white/50 text-sm">{index + 1}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    {track.album.images?.[0]?.url && (
                                                        <img
                                                            src={track.album.images[0].url}
                                                            alt={track.album.name}
                                                            className="w-10 h-10 rounded"
                                                        />
                                                    )}
                                                    <div>
                                                        <p className="text-white font-medium text-sm">{track.name}</p>
                                                        <p className="text-white/50 text-xs">
                                                            {track.artists.map(a => a.name).join(', ')}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-white/50 text-sm">{track.album.name}</td>
                                            <td className="px-4 py-3 text-white/50 text-sm">{formatDuration(track.duration_ms)}</td>
                                            <td className="px-4 py-3 text-center">
                                                {features ? (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <div className="w-16 h-2 rounded-full bg-white/10 overflow-hidden">
                                                            <div
                                                                className="h-full"
                                                                style={{
                                                                    width: `${features.energy * 100}%`,
                                                                    backgroundColor: getFeatureColor(features.energy)
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-xs text-white/50 w-8">
                                                            {Math.round(features.energy * 100)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-white/30">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {features ? (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <div className="w-16 h-2 rounded-full bg-white/10 overflow-hidden">
                                                            <div
                                                                className="h-full"
                                                                style={{
                                                                    width: `${features.valence * 100}%`,
                                                                    backgroundColor: getFeatureColor(features.valence)
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-xs text-white/50 w-8">
                                                            {Math.round(features.valence * 100)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-white/30">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {features ? (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <div className="w-16 h-2 rounded-full bg-white/10 overflow-hidden">
                                                            <div
                                                                className="h-full"
                                                                style={{
                                                                    width: `${features.danceability * 100}%`,
                                                                    backgroundColor: getFeatureColor(features.danceability)
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-xs text-white/50 w-8">
                                                            {Math.round(features.danceability * 100)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-white/30">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center text-white/50 text-sm">
                                                {features ? Math.round(features.tempo) : '-'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {sortedTracks.length === 0 && tracks.length > 0 && (
                <div className="text-center py-12">
                    <p className="text-white/50">No tracks match your search</p>
                </div>
            )}

            {tracks.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-white/50">Loading tracks...</p>
                </div>
            )}
        </div>
    );
}
