"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/lib/spotify';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Music, TrendingUp, Users, Clock } from 'lucide-react';
import { useUserStore, usePlaylistsStore, useStatsStore } from '@/lib/store';
import { getUserPlaylists } from '@/lib/spotify-api';

export default function DashboardPage() {
    const router = useRouter();
    const { user } = useUserStore();
    const { playlists, setPlaylists, setLoading, setError } = usePlaylistsStore();
    const { totalPlaylists, totalTracks, uniqueArtists, topGenres, setStats } = useStatsStore();

    useEffect(() => {
        const token = getAccessToken();
        if (!token) {
            router.push('/');
            return;
        }

        // Only fetch playlists if we have a user loaded
        if (!user) {
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                const playlistsData = await getUserPlaylists();
                setPlaylists(playlistsData);

                // Calculate stats
                const total = playlistsData.length;
                const tracks = playlistsData.reduce((sum, p) => sum + p.tracks.total, 0);

                // For now, use placeholder for unique artists and genres
                // We'll calculate these properly when we fetch all tracks
                setStats({
                    totalPlaylists: total,
                    totalTracks: tracks,
                    uniqueArtists: Math.floor(tracks * 0.3), // Rough estimate
                    topGenres: [
                        { name: 'Electronic', count: 100 },
                        { name: 'Indie Rock', count: 80 },
                        { name: 'Hip Hop', count: 60 },
                        { name: 'Jazz', count: 40 },
                    ],
                });
            } catch (error) {
                console.error('Failed to fetch playlists:', error);
                setError(error instanceof Error ? error.message : 'Failed to fetch playlists');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, router, setPlaylists, setLoading, setError, setStats]);

    const stats = [
        { title: 'Total Playlists', value: totalPlaylists.toString(), icon: Music, change: `${playlists.length} loaded` },
        { title: 'Total Tracks', value: totalTracks.toLocaleString(), icon: TrendingUp, change: 'Across all playlists' },
        { title: 'Unique Artists', value: uniqueArtists.toString(), icon: Users, change: 'Estimated' },
        { title: 'Listening Time', value: '48h', icon: Clock, change: 'This week' },
    ];

    return (
        <div className="p-6 space-y-6">
            {/* Welcome Section */}
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                    Welcome back{user?.display_name ? `, ${user.display_name}` : ''}!
                </h2>
                <p className="text-white/60">Here's what's happening with your music today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <Card key={stat.title} className="hover:bg-white/10 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-white/70">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-white">{stat.value}</div>
                            <p className="text-xs text-white/50 mt-1">{stat.change}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Tabs Section */}
            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="recent">Recent Playlists</TabsTrigger>
                    <TabsTrigger value="insights">Insights</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Get Started</CardTitle>
                            <CardDescription>
                                Select a playlist to visualize your music in 3D
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-white/70">
                                Spotify Prism transforms your music library into an immersive 3D emotional terrain.
                                Each track is positioned based on its audio features like energy, valence, and danceability.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => router.push('/dashboard/playlists')}
                                    className="px-4 py-2 rounded-lg bg-emerald-500 text-white font-medium hover:bg-emerald-600 transition-colors"
                                >
                                    Browse Playlists ({totalPlaylists})
                                </button>
                                <button
                                    onClick={() => router.push('/dashboard/terrain')}
                                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-colors"
                                >
                                    View 3D Terrain
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Top Genres</CardTitle>
                                <CardDescription>Your most listened genres</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {topGenres.map((genre, i) => (
                                        <div key={genre.name} className="flex items-center justify-between">
                                            <span className="text-white/70">{genre.name}</span>
                                            <div className="flex items-center gap-2">
                                                <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600"
                                                        style={{ width: `${(genre.count / topGenres[0].count) * 100}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs text-white/50 w-8">{Math.round((genre.count / topGenres[0].count) * 100)}%</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Your Playlists</CardTitle>
                                <CardDescription>Recently accessed</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {playlists.slice(0, 4).map((playlist) => (
                                        <div
                                            key={playlist.id}
                                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                                            onClick={() => router.push('/dashboard/playlists')}
                                        >
                                            {playlist.images?.[0]?.url ? (
                                                <img
                                                    src={playlist.images[0].url}
                                                    alt={playlist.name}
                                                    className="w-10 h-10 rounded"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                                                    <Music className="w-5 h-5 text-white" />
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-white truncate">{playlist.name}</p>
                                                <p className="text-xs text-white/50">{playlist.tracks.total} tracks</p>
                                            </div>
                                        </div>
                                    ))}
                                    {playlists.length === 0 && (
                                        <p className="text-white/50 text-sm text-center py-4">Loading playlists...</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="recent">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Playlists</CardTitle>
                            <CardDescription>All your Spotify playlists</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {playlists.map((playlist) => (
                                    <div
                                        key={playlist.id}
                                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer border border-white/10"
                                        onClick={() => router.push('/dashboard/playlists')}
                                    >
                                        {playlist.images?.[0]?.url ? (
                                            <img
                                                src={playlist.images[0].url}
                                                alt={playlist.name}
                                                className="w-12 h-12 rounded"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                                                <Music className="w-6 h-6 text-white" />
                                            </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-white truncate">{playlist.name}</p>
                                            <p className="text-xs text-white/50">{playlist.tracks.total} tracks</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="insights">
                    <Card>
                        <CardHeader>
                            <CardTitle>Music Insights</CardTitle>
                            <CardDescription>Discover patterns in your listening habits</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-white/60">Coming soon in Phase 5...</p>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
