"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Music } from 'lucide-react';
import { usePlaylistsStore, useUserStore } from '@/lib/store';
import { getUserPlaylists } from '@/lib/spotify-api';

export default function PlaylistsPage() {
    const router = useRouter();
    const { user } = useUserStore();
    const { playlists, setPlaylists, setLoading, setError, isLoading } = usePlaylistsStore();

    useEffect(() => {
        // Only fetch if we have a user and no playlists yet
        if (!user || playlists.length > 0) {
            return;
        }

        const fetchPlaylists = async () => {
            try {
                setLoading(true);
                const playlistsData = await getUserPlaylists();
                setPlaylists(playlistsData);
            } catch (error) {
                console.error('Failed to fetch playlists:', error);
                setError(error instanceof Error ? error.message : 'Failed to fetch playlists');
            } finally {
                setLoading(false);
            }
        };

        fetchPlaylists();
    }, [user, playlists.length, setPlaylists, setLoading, setError]);

    return (
        <div className="p-6 space-y-6">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Playlists</h2>
                <p className="text-white/60">Browse and visualize your Spotify playlists</p>
            </div>

            {isLoading && playlists.length === 0 ? (
                <Card>
                    <CardContent className="py-12">
                        <div className="flex items-center justify-center">
                            <div className="text-center space-y-4">
                                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
                                    <Music className="w-8 h-8 text-emerald-500 animate-pulse" />
                                </div>
                                <p className="text-white/60">Loading your playlists...</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : playlists.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {playlists.map((playlist) => (
                        <Card
                            key={playlist.id}
                            className="hover:bg-white/10 transition-all cursor-pointer group"
                            onClick={() => {
                                // TODO: Navigate to playlist detail page in Phase 5
                                console.log('Selected playlist:', playlist.name);
                            }}
                        >
                            <CardContent className="p-4">
                                <div className="space-y-3">
                                    {/* Playlist Cover */}
                                    <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-emerald-400 to-emerald-600">
                                        {playlist.images?.[0]?.url ? (
                                            <img
                                                src={playlist.images[0].url}
                                                alt={playlist.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Music className="w-16 h-16 text-white/50" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Playlist Info */}
                                    <div>
                                        <h3 className="font-semibold text-white truncate group-hover:text-emerald-400 transition-colors">
                                            {playlist.name}
                                        </h3>
                                        <p className="text-sm text-white/50 mt-1">
                                            {playlist.tracks.total} tracks
                                        </p>
                                        {playlist.description && (
                                            <p className="text-xs text-white/40 mt-1 line-clamp-2">
                                                {playlist.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* Owner */}
                                    <div className="flex items-center gap-2 text-xs text-white/40">
                                        <span>By {playlist.owner.display_name}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card>
                    <CardContent className="py-12">
                        <div className="flex items-center justify-center">
                            <div className="text-center space-y-4">
                                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
                                    <Music className="w-8 h-8 text-emerald-500" />
                                </div>
                                <div>
                                    <p className="text-white/60 mb-2">No playlists found</p>
                                    <p className="text-sm text-white/40">
                                        Create some playlists on Spotify to see them here
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Stats Card */}
            {playlists.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Playlist Stats</CardTitle>
                        <CardDescription>Overview of your music library</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-500">{playlists.length}</div>
                                <div className="text-sm text-white/50">Total Playlists</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-500">
                                    {playlists.reduce((sum, p) => sum + p.tracks.total, 0)}
                                </div>
                                <div className="text-sm text-white/50">Total Tracks</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-500">
                                    {Math.round(playlists.reduce((sum, p) => sum + p.tracks.total, 0) / playlists.length)}
                                </div>
                                <div className="text-sm text-white/50">Avg Tracks/Playlist</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-500">
                                    {new Set(playlists.map(p => p.owner.display_name)).size}
                                </div>
                                <div className="text-sm text-white/50">Playlist Owners</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
