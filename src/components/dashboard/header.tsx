"use client";

import { useEffect } from 'react';
import { LogOut, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { clearAuth } from '@/lib/spotify';
import { useUserStore } from '@/lib/store';
import { getCurrentUser } from '@/lib/spotify-api';

export function Header() {
    const router = useRouter();
    const { user, setUser, setLoading, setError } = useUserStore();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                setLoading(true);
                const userData = await getCurrentUser();
                setUser(userData);
            } catch (error) {
                console.error('Failed to fetch user:', error);

                // If no access token, redirect to login
                if (error instanceof Error && error.message.includes('No access token')) {
                    clearAuth();
                    setUser(null);
                    router.push('/');
                    return;
                }

                setError(error instanceof Error ? error.message : 'Failed to fetch user');
            } finally {
                setLoading(false);
            }
        };

        if (!user) {
            fetchUser();
        }
    }, [user, setUser, setLoading, setError, router]);

    const handleLogout = () => {
        clearAuth();
        setUser(null);
        router.push('/');
    };

    const userAvatar = user?.images?.[0]?.url;
    const userName = user?.display_name || 'Music Lover';
    const userEmail = user?.email || 'user@spotify.com';

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-black/50 backdrop-blur-sm">
            <div className="flex items-center justify-between px-6 py-4">
                {/* Left side - Title */}
                <div>
                    <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                    <p className="text-sm text-white/50">Welcome back to Prism</p>
                </div>

                {/* Right side - User info */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10">
                        {userAvatar ? (
                            <img
                                src={userAvatar}
                                alt={userName}
                                className="w-8 h-8 rounded-full"
                            />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                            </div>
                        )}
                        <div className="hidden sm:block">
                            <p className="text-sm font-medium text-white">{userName}</p>
                            <p className="text-xs text-white/50">{userEmail}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                        title="Logout"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    );
}
