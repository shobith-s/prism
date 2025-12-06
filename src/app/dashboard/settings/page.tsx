"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings as SettingsIcon } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="p-6 space-y-6">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Settings</h2>
                <p className="text-white/60">Manage your preferences</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>User Preferences</CardTitle>
                    <CardDescription>Coming soon</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
                                <SettingsIcon className="w-8 h-8 text-emerald-500" />
                            </div>
                            <p className="text-white/60">
                                Settings panel coming soon
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
