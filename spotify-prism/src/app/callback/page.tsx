'use client';

import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { exchangeToken } from '../../lib/spotify';
import { useStore } from '../../lib/store';

export default function CallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setToken = useStore((state) => state.setToken);
  
  // Prevent React 18 strict mode from running this twice
  const isProcessing = useRef(false);

  useEffect(() => {
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      console.error('Spotify Auth Error:', error);
      router.push('/'); // Send back to login on error
      return;
    }

    if (code && !isProcessing.current) {
      isProcessing.current = true;
      
      exchangeToken(code)
        .then((token) => {
          setToken(token); // Save to Zustand Store
          router.push('/dashboard'); // Success! Go to app.
        })
        .catch((err) => {
          console.error('Exchange failed:', err);
          router.push('/');
        });
    }
  }, [searchParams, router, setToken]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-black text-white">
      <div className="flex flex-col items-center gap-4">
        {/* Simple Loading Spinner */}
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-green-500"></div>
        <p className="font-mono text-sm text-gray-400">Authenticating with Spotify...</p>
      </div>
    </div>
  );
}