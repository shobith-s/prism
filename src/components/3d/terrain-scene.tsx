"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Line } from '@react-three/drei';
import * as THREE from 'three';
import { AudioFeatures } from '@/lib/audio-analyzer';

interface StringTheorySceneProps {
    audioFeatures: AudioFeatures | null;
}

// Single visible string for testing
function SingleString({ audioFeatures, index }: { audioFeatures: AudioFeatures | null; index: number }) {
    const lineRef = useRef<any>(null);
    const segmentCount = 100;

    const points = useMemo(() => {
        const pts = [];
        for (let i = 0; i <= segmentCount; i++) {
            const y = (i / segmentCount) * 20 - 10;
            pts.push(new THREE.Vector3(0, y, 0));
        }
        return pts;
    }, []);

    useFrame((state) => {
        if (!lineRef.current) return;

        const features = audioFeatures || {
            lowFrequency: 0.5,
            midFrequency: 0.5,
            highFrequency: 0.5,
            energy: 0.5
        };

        const time = state.clock.elapsedTime;
        const angle = (index / 50) * Math.PI * 2;
        const radius = 10;

        // Position in circle
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        // Update points with audio reactivity
        const newPoints = [];
        for (let i = 0; i <= segmentCount; i++) {
            const y = (i / segmentCount) * 20 - 10;

            // HUGE audio-reactive displacement
            const bassWave = Math.sin(y * 0.2 + time * 3 + features.lowFrequency * 20) * features.lowFrequency * 5;
            const midWave = Math.sin(y * 0.5 + time * 4 + features.midFrequency * 15) * features.midFrequency * 3;
            const trebleWave = Math.sin(y * 1.0 + time * 5 + features.highFrequency * 10) * features.highFrequency * 2;

            const offsetX = x + bassWave + midWave;
            const offsetZ = z + trebleWave + midWave;

            newPoints.push(new THREE.Vector3(offsetX, y, offsetZ));
        }

        lineRef.current.geometry.setFromPoints(newPoints);
    });

    const color = useMemo(() => {
        const hue = (index / 50) * 360;
        return new THREE.Color(`hsl(${hue}, 100%, 60%)`);
    }, [index]);

    return (
        <Line
            ref={lineRef}
            points={points}
            color={color}
            lineWidth={3}
            transparent={false}
        />
    );
}

// Diagnostic display showing audio values
function AudioDebugDisplay({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const textRef = useRef<THREE.Mesh>(null);

    useFrame(() => {
        if (!textRef.current || !audioFeatures) return;

        // Scale based on energy
        const scale = 1 + audioFeatures.energy * 2;
        textRef.current.scale.setScalar(scale);
    });

    if (!audioFeatures) return null;

    return (
        <mesh ref={textRef} position={[0, 15, 0]}>
            <sphereGeometry args={[0.5, 16, 16]} />
            <meshBasicMaterial color="#00ff00" />
        </mesh>
    );
}

// Frequency bars
function FrequencyBars({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const bassRef = useRef<THREE.Mesh>(null);
    const midRef = useRef<THREE.Mesh>(null);
    const trebleRef = useRef<THREE.Mesh>(null);

    useFrame(() => {
        if (!audioFeatures) return;

        if (bassRef.current) {
            bassRef.current.scale.y = 1 + audioFeatures.lowFrequency * 10;
        }
        if (midRef.current) {
            midRef.current.scale.y = 1 + audioFeatures.midFrequency * 10;
        }
        if (trebleRef.current) {
            trebleRef.current.scale.y = 1 + audioFeatures.highFrequency * 10;
        }
    });

    return (
        <group position={[-15, 0, 0]}>
            {/* Bass bar - Red */}
            <mesh ref={bassRef} position={[-2, 0, 0]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial color="#ff0055" />
            </mesh>

            {/* Mid bar - Cyan */}
            <mesh ref={midRef} position={[0, 0, 0]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial color="#00ffaa" />
            </mesh>

            {/* Treble bar - Blue */}
            <mesh ref={trebleRef} position={[2, 0, 0]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial color="#0088ff" />
            </mesh>
        </group>
    );
}

export default function StringTheoryScene({ audioFeatures }: StringTheorySceneProps) {
    const stringCount = 50;

    return (
        <div className="w-full h-full relative">
            <Canvas>
                <color attach="background" args={['#000000']} />

                <PerspectiveCamera makeDefault position={[0, 0, 30]} fov={75} />
                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={15}
                    maxDistance={60}
                    autoRotate
                    autoRotateSpeed={0.5}
                />

                {/* Bright ambient light */}
                <ambientLight intensity={0.8} />

                {/* 50 colorful strings */}
                {Array.from({ length: stringCount }).map((_, i) => (
                    <SingleString key={i} audioFeatures={audioFeatures} index={i} />
                ))}

                {/* Frequency bars for visual feedback */}
                <FrequencyBars audioFeatures={audioFeatures} />

                {/* Energy indicator */}
                <AudioDebugDisplay audioFeatures={audioFeatures} />

                {/* Grid for reference */}
                <gridHelper args={[40, 20, '#00ffaa', '#003333']} position={[0, -10, 0]} />
            </Canvas>

            {/* Audio feature display overlay */}
            {audioFeatures && (
                <div className="absolute top-4 left-4 bg-black/80 p-4 rounded-lg text-white font-mono text-sm">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <div className="w-16">Bass:</div>
                            <div className="flex-1 h-4 bg-gray-800 rounded overflow-hidden">
                                <div
                                    className="h-full bg-red-500 transition-all duration-100"
                                    style={{ width: `${audioFeatures.lowFrequency * 100}%` }}
                                />
                            </div>
                            <div className="w-12 text-right">{(audioFeatures.lowFrequency * 100).toFixed(0)}%</div>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="w-16">Mid:</div>
                            <div className="flex-1 h-4 bg-gray-800 rounded overflow-hidden">
                                <div
                                    className="h-full bg-cyan-500 transition-all duration-100"
                                    style={{ width: `${audioFeatures.midFrequency * 100}%` }}
                                />
                            </div>
                            <div className="w-12 text-right">{(audioFeatures.midFrequency * 100).toFixed(0)}%</div>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="w-16">Treble:</div>
                            <div className="flex-1 h-4 bg-gray-800 rounded overflow-hidden">
                                <div
                                    className="h-full bg-blue-500 transition-all duration-100"
                                    style={{ width: `${audioFeatures.highFrequency * 100}%` }}
                                />
                            </div>
                            <div className="w-12 text-right">{(audioFeatures.highFrequency * 100).toFixed(0)}%</div>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="w-16">Energy:</div>
                            <div className="flex-1 h-4 bg-gray-800 rounded overflow-hidden">
                                <div
                                    className="h-full bg-yellow-500 transition-all duration-100"
                                    style={{ width: `${audioFeatures.energy * 100}%` }}
                                />
                            </div>
                            <div className="w-12 text-right">{(audioFeatures.energy * 100).toFixed(0)}%</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
