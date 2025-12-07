"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Music, Globe, Settings, X, Menu, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
    { name: 'Overview', href: '/dashboard', icon: Home },
    { name: 'Playlists', href: '/dashboard/playlists', icon: Music },
    { name: 'String Theory', href: '/dashboard/string-theory', icon: Sparkles },
    { name: '3D Terrain', href: '/dashboard/terrain', icon: Globe },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    return (
        <>
            {/* Mobile menu button */}
            <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 text-white"
            >
                {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Mobile overlay */}
            {isMobileOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed md:static inset-y-0 left-0 z-40 w-64 bg-[#0a0a0a] border-r border-white/10 flex flex-col transition-transform duration-300",
                    isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
                )}
            >
                {/* Logo */}
                <div className="p-6 border-b border-white/10">
                    <Link href="/dashboard" className="flex items-center gap-3">
                        <div className="relative w-8 h-8 flex items-center justify-center">
                            <span className="absolute w-2 h-2 rounded-full bg-emerald-500 top-0 left-1/2 transform -translate-x-1/2"></span>
                            <span className="absolute w-2 h-2 rounded-full bg-emerald-500 left-0 top-1/2 transform -translate-y-1/2"></span>
                            <span className="absolute w-2 h-2 rounded-full bg-emerald-500 right-0 top-1/2 transform -translate-y-1/2"></span>
                            <span className="absolute w-2 h-2 rounded-full bg-emerald-500 bottom-0 left-1/2 transform -translate-x-1/2"></span>
                        </div>
                        <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
                            Prism
                        </span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setIsMobileOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-emerald-500/10 text-emerald-500 border-l-4 border-emerald-500"
                                        : "text-white/70 hover:bg-white/5 hover:text-white border-l-4 border-transparent"
                                )}
                            >
                                <item.icon className="w-5 h-5" />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-white/10">
                    <div className="text-xs text-white/40 text-center">
                        Spotify Prism v1.0
                    </div>
                </div>
            </aside>
        </>
    );
}
