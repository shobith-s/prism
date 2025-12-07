/**
 * JioSaavn API Proxy
 * Proxies requests to JioSaavn API to avoid CORS issues
 */

import { NextRequest, NextResponse } from 'next/server';

// Try alternative JioSaavn API endpoints
const JIOSAAVN_APIS = [
    'https://saavn.dev/api',
    'https://saavn.me/api',
    'https://jiosaavn-api.vercel.app/api'
];

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');
    const query = searchParams.get('query');
    const limit = searchParams.get('limit') || '10';

    console.log('[JioSaavn Proxy] Request:', { endpoint, query, limit });

    if (!endpoint) {
        console.error('[JioSaavn Proxy] Missing endpoint');
        return NextResponse.json(
            { error: 'Missing endpoint parameter' },
            { status: 400 }
        );
    }

    // Try each API endpoint until one works
    for (const apiBase of JIOSAAVN_APIS) {
        try {
            let url = `${apiBase}${endpoint}`;

            // Add query parameters
            const params = new URLSearchParams();
            if (query) params.append('query', query);
            if (limit) params.append('limit', limit);

            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            console.log(`[JioSaavn Proxy] Trying: ${url}`);

            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept': 'application/json'
                }
            });

            console.log(`[JioSaavn Proxy] Response from ${apiBase}:`, response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('[JioSaavn Proxy] Success!');

                return NextResponse.json(data, {
                    headers: {
                        'Access-Control-Allow-Origin': '*',
                        'Access-Control-Allow-Methods': 'GET, OPTIONS',
                        'Cache-Control': 'public, max-age=300'
                    }
                });
            }

            // If not OK, try next API
            console.log(`[JioSaavn Proxy] ${apiBase} failed, trying next...`);

        } catch (error) {
            console.error(`[JioSaavn Proxy] Error with ${apiBase}:`, error);
            // Continue to next API
        }
    }

    // All APIs failed
    console.error('[JioSaavn Proxy] All API endpoints failed');
    return NextResponse.json(
        {
            error: 'All JioSaavn API endpoints failed',
            message: 'The JioSaavn API might be temporarily unavailable. Please try again later or use local file upload.'
        },
        { status: 503 }
    );
}

export async function OPTIONS() {
    return new NextResponse(null, {
        status: 200,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        }
    });
}
