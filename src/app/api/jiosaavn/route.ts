/**
 * JioSaavn API Proxy
 * Proxies requests to JioSaavn API to avoid CORS issues
 */

import { NextRequest, NextResponse } from 'next/server';

const JIOSAAVN_API_BASE = 'https://saavn.dev/api';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');
    const query = searchParams.get('query');
    const limit = searchParams.get('limit') || '10';

    if (!endpoint) {
        return NextResponse.json(
            { error: 'Missing endpoint parameter' },
            { status: 400 }
        );
    }

    try {
        let url = `${JIOSAAVN_API_BASE}${endpoint}`;

        // Add query parameters
        const params = new URLSearchParams();
        if (query) params.append('query', query);
        if (limit) params.append('limit', limit);

        if (params.toString()) {
            url += `?${params.toString()}`;
        }

        console.log('Fetching from JioSaavn:', url);

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        if (!response.ok) {
            console.error('JioSaavn API error:', response.status, response.statusText);
            return NextResponse.json(
                { error: `JioSaavn API error: ${response.statusText}` },
                { status: response.status }
            );
        }

        const data = await response.json();

        return NextResponse.json(data, {
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, OPTIONS',
                'Cache-Control': 'public, max-age=300'
            }
        });
    } catch (error) {
        console.error('JioSaavn proxy error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch from JioSaavn' },
            { status: 500 }
        );
    }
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
