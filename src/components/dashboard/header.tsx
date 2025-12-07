"use client";

import { User } from 'lucide-react';

export function Header() {
    // No authentication needed - just show generic user
    const userName = 'Music Lover';
    const userEmail = 'Explore & Visualize';

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-black/50 backdrop-blur-sm">
            <div className="flex items-center justify-between px-6 py-4">
                {/* Left side - Title */}
                <div>
                    <h1 className="text-2xl font-bold text-white">String Theory</h1>
                    <p className="text-sm text-white/50">Bio-Reactive Music Visualization</p>
                </div>

                {/* Right side - User info */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </div>
                        <div className="hidden sm:block">
                            <p className="text-sm font-medium text-white">{userName}</p>
                            <p className="text-xs text-white/50">{userEmail}</p>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
