"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken, clearAuth } from '@/lib/spotify';

export default function DashboardPage() {
    const router = useRouter();

    useEffect(() => {
        const token = getAccessToken();
        if (!token) {
            router.push('/');
        }
    }, [router]);

    const handleLogout = () => {
        clearAuth();
        router.push('/');
    };

    return (
        <div className="flex h-screen w-full bg-black text-white">
            <div className="flex flex-col flex-1 items-center justify-center">
                <div className="text-center space-y-6">
                    <h1 className="text-4xl font-bold">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
                            Dashboard
                        </span>
                    </h1>
                    <p className="text-white/60">
                        You're authenticated! Dashboard coming soon...
                    </p>
                    <button
                        onClick={handleLogout}
                        className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
}
