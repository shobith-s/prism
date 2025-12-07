/**
 * CORS Proxy for JioSaavn Audio Streaming
 * Bypasses CORS restrictions on JioSaavn CDN
 */

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
        return new NextResponse('Missing url parameter', {
            status: 400,
            headers: { 'Content-Type': 'text/plain' }
        });
    }

    try {
        // Fetch from JioSaavn CDN
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        if (!response.ok) {
            return new NextResponse(`Failed to fetch: ${response.statusText}`, {
                status: response.status
            });
        }

        // Get the audio data
        const arrayBuffer = await response.arrayBuffer();

        // Return with CORS headers
        return new NextResponse(arrayBuffer, {
            status: 200,
            headers: {
                'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Cache-Control': 'public, max-age=31536000, immutable',
                'Content-Length': arrayBuffer.byteLength.toString()
            }
        });
    } catch (error) {
        console.error('Proxy error:', error);
        return new NextResponse('Failed to proxy request', {
            status: 500,
            headers: { 'Content-Type': 'text/plain' }
        });
    }
}

// Handle OPTIONS for CORS preflight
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
