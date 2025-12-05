'use client';

import { redirectToSpotifyAuthorize } from '@/lib/spotify';
import { Music } from 'lucide-react'; // Icon

export default function Home() {
  
  const handleLogin = async () => {
    await redirectToSpotifyAuthorize();
  };

  return (
    <main className="flex h-screen flex-col items-center justify-center bg-black text-white selection:bg-green-500 selection:text-black">
      {/* Background Gradient Blob */}
      <div className="absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-green-500/20 blur-[120px]" />

      <div className="flex flex-col items-center gap-8 p-8 text-center">
        {/* Logo / Header */}
        <div className="flex items-center gap-3">
          <Music className="h-12 w-12 text-green-400" />
          <h1 className="text-5xl font-bold tracking-tighter">
            Spotify <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">Prism</span>
          </h1>
        </div>

        <p className="max-w-md text-lg text-gray-400">
          Visualize your music library in a new dimension. 
          Sort by mood, energy, and genre using 3D audio analysis.
        </p>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          className="group relative px-8 py-4 font-bold text-black transition-all hover:scale-105"
        >
          <div className="absolute inset-0 rounded-full bg-green-500 transition-all group-hover:bg-green-400 group-hover:blur-md" />
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-green-400 to-emerald-500" />
          <span className="relative flex items-center gap-2">
            Connect with Spotify
          </span>
        </button>
      </div>
      
      <div className="absolute bottom-8 text-xs text-gray-600">
        Open Source Portfolio Project • Client-Side Only
      </div>
    </main>
  );
}