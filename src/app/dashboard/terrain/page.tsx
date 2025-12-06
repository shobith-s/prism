"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Upload, Music2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTracksStore } from '@/lib/store';
import { findJamendoTrack, JamendoTrack } from '@/lib/jamendo';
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

type AudioSource = 'spotify' | 'jamendo' | 'local';

export default function TerrainPage() {
    const router = useRouter();
    const { tracks } = useTracksStore();

    const [selectedTrack, setSelectedTrack] = useState<typeof tracks[0] | null>(null);
    const [audioSource, setAudioSource] = useState<AudioSource>('spotify');
    const [jamendoTrack, setJamendoTrack] = useState<JamendoTrack | null>(null);
    const [localFile, setLocalFile] = useState<File | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [audioFeatures, setAudioFeatures] = useState<AudioFeatures | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string>('');

    const audioRef = useRef<HTMLAudioElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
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

        // Try Spotify preview first
        if (track.preview_url) {
            setAudioSource('spotify');
            setAudioUrl(track.preview_url);
            setIsLoading(false);
            return;
        }

        // Fallback to Jamendo
        const jamendo = await findJamendoTrack(
            track.name,
            track.artists.map(a => a.name).join(' ')
        );

        if (jamendo) {
            setAudioSource('jamendo');
            setJamendoTrack(jamendo);
            setAudioUrl(jamendo.audio);
        }

        setIsLoading(false);
    };

    // Handle local file upload
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('audio/')) {
            setLocalFile(file);
            setAudioSource('local');
            setAudioUrl(URL.createObjectURL(file));
            setIsPlaying(false);
        }
    };

    // Initialize audio analyzer when audio element is ready
    useEffect(() => {
        if (audioRef.current && audioUrl) {
            audioAnalyzer.initialize(audioRef.current);
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [audioUrl]);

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

    const getSourceBadge = () => {
        switch (audioSource) {
            case 'spotify':
                return <span className="text-emerald-500 text-xs">🎵 Spotify (30s preview)</span>;
            case 'jamendo':
                return <span className="text-blue-500 text-xs">🎧 Jamendo (full song, free)</span>;
            case 'local':
                return <span className="text-purple-500 text-xs">📁 Local file</span>;
        }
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
                    <div className="max-w-4xl mx-auto space-y-4">
                        {/* Now Playing */}
                        {(selectedTrack || localFile) && (
                            <div className="p-4 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10">
                                <div className="flex items-center gap-4">
                                    {selectedTrack?.album.images?.[0]?.url && !localFile && (
                                        <img
                                            src={selectedTrack.album.images[0].url}
                                            alt={selectedTrack.album.name}
                                            className="w-16 h-16 rounded"
                                        />
                                    )}
                                    {localFile && (
                                        <div className="w-16 h-16 rounded bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                            <Music2 className="w-8 h-8 text-white" />
                                        </div>
                                    )}

                                    <div className="flex-1">
                                        <h3 className="text-white font-medium">
                                            {localFile ? localFile.name : selectedTrack?.name}
                                        </h3>
                                        <p className="text-white/50 text-sm">
                                            {localFile ? 'Local file' : selectedTrack?.artists.map(a => a.name).join(', ')}
                                        </p>
                                        <div className="mt-1">{getSourceBadge()}</div>
                                        {isLoading && (
                                            <p className="text-white/50 text-xs mt-1">
                                                Searching for audio source...
                                            </p>
                                        )}
                                    </div>

                                    {/* Playback Controls */}
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={togglePlayPause}
                                            disabled={!audioUrl}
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
                                            disabled={!audioUrl}
                                            className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            {isMuted ? (
                                                <VolumeX className="w-5 h-5" />
                                            ) : (
                                                <Volume2 className="w-5 h-5" />
                                            )}
                                        </button>

                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="p-3 rounded-full bg-purple-500/20 border border-purple-500 text-purple-400 hover:bg-purple-500/30 transition-all"
                                            title="Upload local file"
                                        >
                                            <Upload className="w-5 h-5" />
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="audio/*"
                                            onChange={handleFileUpload}
                                            className="hidden"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Track List */}
                        {!localFile && tracks.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-32 overflow-y-auto">
                                {tracks.slice(0, 8).map((track) => (
                                    <button
                                        key={track.id}
                                        onClick={() => handleTrackSelect(track)}
                                        className={`p-2 rounded-lg text-left text-sm transition-all ${selectedTrack?.id === track.id && !localFile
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
                        )}
                    </div>
                </div>

                {/* Audio Feature Display */}
                {audioFeatures && isPlaying && (
                    <div className="absolute top-24 right-6 p-4 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10 pointer-events-auto">
                        <h4 className="text-white font-medium mb-2 text-sm">Live Audio Analysis</h4>
                        <div className="space-y-1 text-xs">
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Bass:</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                        <div
                                            className="h-full bg-emerald-500 transition-all duration-100"
                                            style={{ width: `${audioFeatures.lowFrequency * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-emerald-500 w-8 text-right">
                                        {(audioFeatures.lowFrequency * 100).toFixed(0)}%
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Mid:</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 transition-all duration-100"
                                            style={{ width: `${audioFeatures.midFrequency * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-blue-500 w-8 text-right">
                                        {(audioFeatures.midFrequency * 100).toFixed(0)}%
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Treble:</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                        <div
                                            className="h-full bg-purple-500 transition-all duration-100"
                                            style={{ width: `${audioFeatures.highFrequency * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-purple-500 w-8 text-right">
                                        {(audioFeatures.highFrequency * 100).toFixed(0)}%
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-white/50">Energy:</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                        <div
                                            className="h-full bg-yellow-500 transition-all duration-100"
                                            style={{ width: `${audioFeatures.energy * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-yellow-500 w-8 text-right">
                                        {(audioFeatures.energy * 100).toFixed(0)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Hidden Audio Element */}
            {audioUrl && (
                <audio
                    ref={audioRef}
                    src={audioUrl}
                    crossOrigin="anonymous"
                    onEnded={() => setIsPlaying(false)}
                />
            )}
        </div>
    );
}
