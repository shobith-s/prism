"use client";

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Music, AlertCircle, FileAudio } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StringTheoryPage() {
    const router = useRouter();
    const [localFile, setLocalFile] = useState<File | null>(null);
    const [error, setError] = useState('');
    const [audioUrl, setAudioUrl] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Handle local file upload
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('audio/')) {
            console.log('📁 Uploaded:', file.name);
            setLocalFile(file);
            setAudioUrl(URL.createObjectURL(file));
            setError('');
        } else {
            setError('Please upload a valid audio file (MP3, FLAC, WAV, etc.)');
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('audio/')) {
            setLocalFile(file);
            setAudioUrl(URL.createObjectURL(file));
            setError('');
        } else {
            setError('Please upload a valid audio file');
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleVisualize = () => {
        if (localFile && audioUrl) {
            // Store in localStorage for terrain page to access
            localStorage.setItem('uploadedAudio', JSON.stringify({
                name: localFile.name,
                url: audioUrl
            }));
            // Navigate to terrain visualization
            router.push('/dashboard/terrain');
        }
    };

    return (
        <div className="min-h-screen bg-black text-white p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="text-center space-y-2">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 via-cyan-500 to-purple-600 bg-clip-text text-transparent">
                        String Theory
                    </h1>
                    <p className="text-white/60">Bio-Reactive 11-Dimensional Music Visualization</p>
                </div>

                {/* API Status Notice */}
                <Card className="border-yellow-500/50 bg-yellow-500/10">
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-yellow-500 mb-1">JioSaavn API Temporarily Unavailable</h3>
                                <p className="text-sm text-white/70">
                                    The JioSaavn API services are currently down. Please upload your own audio files to visualize!
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Upload Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Upload className="w-5 h-5" />
                            Upload Audio File
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-white/20 rounded-lg p-12 text-center cursor-pointer hover:border-emerald-500 hover:bg-white/5 transition-all"
                        >
                            <FileAudio className="w-16 h-16 mx-auto mb-4 text-white/40" />
                            <h3 className="text-lg font-medium text-white mb-2">
                                Drop your audio file here
                            </h3>
                            <p className="text-sm text-white/60 mb-4">
                                or click to browse
                            </p>
                            <p className="text-xs text-white/40">
                                Supports MP3, FLAC, WAV, M4A, OGG
                            </p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="audio/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </div>

                        {error && (
                            <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/50 flex items-center gap-2">
                                <AlertCircle className="w-5 h-5 text-red-500" />
                                <p className="text-red-400 text-sm">{error}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Selected File Info */}
                {localFile && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Selected File</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                    <Music className="w-8 h-8 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-white font-medium">{localFile.name}</h3>
                                    <p className="text-white/50 text-sm">
                                        {(localFile.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                    <p className="text-emerald-500 text-xs mt-1">
                                        ✓ Ready to visualize
                                    </p>
                                </div>
                                <button
                                    onClick={handleVisualize}
                                    className="px-6 py-3 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-all font-medium"
                                >
                                    Visualize →
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
