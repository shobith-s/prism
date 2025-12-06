"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { exchangeToken } from '@/lib/spotify';

export default function CallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isTimeout, setIsTimeout] = useState(false);

  useEffect(() => {
    const handleCallback = async () => {
      // Get code from URL
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const errorParam = params.get('error');

      // Handle errors from Spotify
      if (errorParam) {
        setError(`Authentication failed: ${errorParam}`);
        setTimeout(() => router.push('/'), 3000);
        return;
      }

      if (!code) {
        setError('No authorization code received');
        setTimeout(() => router.push('/'), 3000);
        return;
      }

      // Set timeout for slow exchanges
      const timeoutId = setTimeout(() => {
        setIsTimeout(true);
      }, 10000);

      try {
        // Exchange code for tokens
        await exchangeToken(code);
        clearTimeout(timeoutId);

        // Redirect to dashboard
        router.push('/dashboard');
      } catch (err) {
        clearTimeout(timeoutId);
        setError(err instanceof Error ? err.message : 'Failed to authenticate');
        setTimeout(() => router.push('/'), 3000);
      }
    };

    handleCallback();
  }, [router]);

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-black text-white">
        <div className="flex flex-col items-center gap-6 max-w-md px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2">Authentication Failed</h1>
            <p className="text-white/60">{error}</p>
            <p className="text-sm text-white/40 mt-4">Redirecting to home...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full items-center justify-center bg-black text-white">
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-white/10"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-white animate-spin"></div>
          {isTimeout && (
            <div className="absolute inset-0 rounded-full bg-white/5 animate-pulse"></div>
          )}
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">
            {isTimeout ? 'Still connecting...' : 'Connecting to Spotify'}
          </h1>
          <p className="text-white/60">
            {isTimeout ? 'This is taking longer than usual' : 'Please wait while we authenticate'}
          </p>
        </div>
      </div>
    </div>
  );
}
