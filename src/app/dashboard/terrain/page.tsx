"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTracksStore } from '@/lib/store';
import { searchYouTube, YouTubeVideo } from '@/lib/youtube';
import { audioAnalyzer, AudioFeatures } from '@/lib/audio-analyzer';

// Dynamically import TerrainScene to avoid SSR issues with Three.js
const TerrainScene = dynamic(() => import('@/components/3d/terrain-scene'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full flex items-center justify-center bg-black">
            <p className="text-white/50">Loading 3D scene...</p>
        </div>
    ),
});

export default function TerrainPage() {
    const router = useRouter();
    const { tracks } = useTracksStore();

    const [selectedTrack, setSelectedTrack] = useState<typeof tracks[0] | null>(null);
    const [youtubeVideo, setYoutubeVideo] = useState<YouTubeVideo | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [audioFeatures, setAudioFeatures] = useState<AudioFeatures | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const audioRef = useRef<HTMLAudioElement>(null);
    const animationFrameRef = useRef<number>();

    // Select first track on mount
    useEffect(() => {
        if (tracks.length > 0 && !selectedTrack) {
            handleTrackSelect(tracks[0]);
        }
    }, [tracks]);

    // Handle track selection
    const handleTrackSelect = async (track: typeof tracks[0]) => {
        setSelectedTrack(track);
        setIsLoading(true);
        setIsPlaying(false);

        // Search YouTube for the track
        const video = await searchYouTube(
            track.name,
            track.artists.map(a => a.name).join(' ')
        );

        setYoutubeVideo(video);
        setIsLoading(false);
    };

    // Initialize audio analyzer when audio element is ready
    useEffect(() => {
        if (audioRef.current && youtubeVideo) {
            audioAnalyzer.initialize(audioRef.current);
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [youtubeVideo]);

    // Audio analysis loop
    useEffect(() => {
        if (!isPlaying) return;

        const updateFeatures = () => {
            const features = audioAnalyzer.getFeatures();
            if (features) {
                setAudioFeatures(features);
            }
            animationFrameRef.current = requestAnimationFrame(updateFeatures);
        };

        updateFeatures();

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isPlaying]);

    // Handle play/pause
    const togglePlayPause = async () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            await audioAnalyzer.resume();
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    // Handle mute/unmute
    const toggleMute = () => {
        if (!audioRef.current) return;
        audioRef.current.muted = !isMuted;
        setIsMuted(!isMuted);
    };

    return (
        <div className="relative w-full h-screen bg-black overflow-hidden">
            {/* 3D Scene */}
            <div className="absolute inset-0">
                <TerrainScene audioFeatures={audioFeatures} />
            </div>

            {/* UI Overlay */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Top Bar */}
                <div className="p-6 flex items-center justify-between pointer-events-auto">
                    <button
                        onClick={() => router.push('/dashboard/playlists')}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Back
                    </button>

                    <div className="text-right">
                        <h1 className="text-2xl font-bold text-white">3D Emotional Terrain</h1>
                        <p className="text-sm text-white/50">Audio-reactive visualization</p>
                    </div>
                </div>

                {/* Bottom Controls */}
                <div className="absolute bottom-0 left-0 right-0 p-6 pointer-events-auto">
                    <div className="max-w-4xl mx-auto">
                        {/* Now Playing */}
                        {selectedTrack && (
                            <div className="mb-4 p-4 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10">
                                <div className="flex items-center gap-4">
                                    {selectedTrack.album.images?.[0]?.url && (
                                        <img
                                            src={selectedTrack.album.images[0].url}
                                            alt={selectedTrack.album.name}
                                            className="w-16 h-16 rounded"
                                        />
                                    )}
                                    <div className="flex-1">
                                        <h3 className="text-white font-medium">{selectedTrack.name}</h3>
                                        <p className="text-white/50 text-sm">
                                            {selectedTrack.artists.map(a => a.name).join(', ')}
                                        </p>
                                        {youtubeVideo && (
                                            <p className="text-emerald-500 text-xs mt-1">
                                                ✓ Playing from YouTube
                                            </p>
                                        )}
                                        {isLoading && (
                                            <p className="text-white/50 text-xs mt-1">
                                                Searching YouTube...
                                            </p>
                                        )}
                                    </div>

                                    {/* Playback Controls */}
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={togglePlayPause}
                                            disabled={!youtubeVideo}
                                            className="p-3 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            {isPlaying ? (
                                                <Pause className="w-6 h-6" />
                                            ) : (
                                                <Play className="w-6 h-6" />
                                            )}
                                        </button>

                                        <button
                                            onClick={toggleMute}
                                            disabled={!youtubeVideo}
                                            className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            {isMuted ? (
                                                <VolumeX className="w-5 h-5" />
                                            ) : (
                                                <Volume2 className="w-5 h-5" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Track List */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-32 overflow-y-auto">
                            {tracks.slice(0, 8).map((track) => (
                                <button
                                    key={track.id}
                                    onClick={() => handleTrackSelect(track)}
                                    className={`p-2 rounded-lg text-left text-sm transition-all ${selectedTrack?.id === track.id
                                            ? 'bg-emerald-500/20 border border-emerald-500 text-white'
                                            : 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20'
                                        }`}
                                >
                                    <p className="font-medium truncate">{track.name}</p>
                                    <p className="text-xs opacity-70 truncate">
                                        {track.artists[0].name}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Audio Feature Display */}
                {audioFeatures && isPlaying && (
                    <div className="absolute top-24 right-6 p-4 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10 pointer-events-auto">
                        <h4 className="text-white font-medium mb-2 text-sm">Audio Analysis</h4>
                        <div className="space-y-1 text-xs">
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Bass:</span>
                                <span className="text-emerald-500">
                                    {(audioFeatures.lowFrequency * 100).toFixed(0)}%
                                </span>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Mid:</span>
                                <span className="text-blue-500">
                                    {(audioFeatures.midFrequency * 100).toFixed(0)}%
                                </span>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Treble:</span>
                                <span className="text-purple-500">
                                    {(audioFeatures.highFrequency * 100).toFixed(0)}%
                                </span>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Energy:</span>
                                <span className="text-yellow-500">
                                    {(audioFeatures.energy * 100).toFixed(0)}%
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Hidden Audio Element */}
            {youtubeVideo && (
                <audio
                    ref={audioRef}
                    src={`https://www.youtube.com/watch?v=${youtubeVideo.id}`}
                    crossOrigin="anonymous"
                    onEnded={() => setIsPlaying(false)}
                />
            )}
        </div>
    );
}
