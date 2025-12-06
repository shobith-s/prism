"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe } from 'lucide-react';

export default function TerrainPage() {
    return (
        <div className="p-6 space-y-6">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">3D Emotional Terrain</h2>
                <p className="text-white/60">Visualize your music in 3D space</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>3D Visualization</CardTitle>
                    <CardDescription>Coming soon in Phase 6</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
                                <Globe className="w-8 h-8 text-emerald-500" />
                            </div>
                            <p className="text-white/60">
                                3D terrain visualization will be available in Phase 6
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
