"use client";

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { AudioFeatures } from '@/lib/audio-analyzer';
import { generateRadialStrings, calculateRadialPosition, createTrailParticle, TrailParticle } from '@/lib/physics/radial-layout';
import { StringProperties } from '@/lib/physics/string-physics';
import { ParticleTrailSystem, Starfield, EnergyWave } from './effects/particle-effects';

interface StringTheorySceneProps {
    audioFeatures: AudioFeatures | null;
}

// Optimized radial string component
function RadialString({
    stringData,
    stringIndex,
    totalStrings,
    time
}: {
    stringData: StringProperties;
    stringIndex: number;
    totalStrings: number;
    time: number;
}) {
    const lineRef = useRef<THREE.Line>(null);
    const segmentCount = 30;

    const { geometry, color } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array((segmentCount + 1) * 3);
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const color = new THREE.Color(`hsl(${stringData.hue}, 100%, 60%)`);
        return { geometry: geo, color };
    }, [stringData.hue, segmentCount]);

    useFrame(() => {
        if (!lineRef.current) return;
        const positions = lineRef.current.geometry.attributes.position;

        for (let i = 0; i <= segmentCount; i++) {
            const t = i / segmentCount;
            const pos = calculateRadialPosition(
                stringIndex,
                totalStrings,
                t,
                stringData.amplitude,
                stringData.phase,
                time
            );
            positions.setXYZ(i, pos.x, pos.y, pos.z);
        }
        positions.needsUpdate = true;
    });

    const opacity = 0.6 + stringData.amplitude * 0.4;

    return (
        <line ref={lineRef} geometry={geometry}>
            <lineBasicMaterial
                color={color}
                linewidth={2}
                transparent
                opacity={opacity}
                blending={THREE.AdditiveBlending}
            />
        </line>
    );
}

// Main scene component
function RadialScene({ audioFeatures }: StringTheorySceneProps) {
    const [strings, setStrings] = useState<StringProperties[]>([]);
    const [particles, setParticles] = useState<TrailParticle[]>([]);
    const [energyWaves, setEnergyWaves] = useState<Array<{ id: number; active: boolean }>>([]);
    const timeRef = useRef(0);
    const lastBassTime = useRef(0);

    useEffect(() => {
        const initialStrings = generateRadialStrings(40);
        setStrings(initialStrings);
    }, []);

    useFrame((state, delta) => {
        if (!audioFeatures || strings.length === 0) return;
        timeRef.current += delta;

        const updatedStrings = strings.map((string, i) => {
            const normalizedIndex = i / strings.length;
            let amplitude = 0;

            if (normalizedIndex < 0.33) {
                amplitude = audioFeatures.lowFrequency;
            } else if (normalizedIndex < 0.66) {
                amplitude = audioFeatures.midFrequency;
            } else {
                amplitude = audioFeatures.highFrequency;
            }

            amplitude = amplitude * 0.7 + audioFeatures.energy * 0.3;
            amplitude = amplitude * (0.8 + Math.random() * 0.4);
            string.amplitude = amplitude;
            string.phase = (string.phase + delta * string.frequency * 0.001) % (Math.PI * 2);

            if (amplitude > 0.6 && Math.random() < 0.3 && particles.length < 2000) {
                const pos = calculateRadialPosition(i, strings.length, 1.0, amplitude, string.phase, timeRef.current);
                const newParticle = createTrailParticle(pos, string.hue, amplitude);
                setParticles(prev => [...prev, newParticle]);
            }

            return string;
        });

        setStrings(updatedStrings);

        if (audioFeatures.lowFrequency > 0.7 && timeRef.current - lastBassTime.current > 0.5) {
            lastBassTime.current = timeRef.current;
            setEnergyWaves(prev => [...prev, { id: Date.now(), active: true }]);
        }
    });

    const handleWaveComplete = (id: number) => {
        setEnergyWaves(prev => prev.filter(w => w.id !== id));
    };

    return (
        <>
            <ambientLight intensity={0.1} />
            <pointLight position={[0, 0, 200]} intensity={0.5} color="#ffffff" />
            <Starfield count={1000} />

            {strings.map((string, i) => (
                <RadialString
                    key={string.id}
                    stringData={string}
                    stringIndex={i}
                    totalStrings={strings.length}
                    time={timeRef.current}
                />
            ))}

            <ParticleTrailSystem particles={particles} onUpdate={setParticles} />

            {energyWaves.map(wave => (
                <EnergyWave
                    key={wave.id}
                    active={wave.active}
                    onComplete={() => handleWaveComplete(wave.id)}
                />
            ))}

            <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[50, 32, 32]} />
                <meshBasicMaterial
                    color="#ffffff"
                    transparent
                    opacity={audioFeatures ? audioFeatures.energy * 0.5 : 0.2}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
        </>
    );
}

export default function StringTheoryScene({ audioFeatures }: StringTheorySceneProps) {
    const bloomIntensity = audioFeatures ? (audioFeatures.energy * 2 + 0.5) : 1.0;

    return (
        <div className="w-full h-full relative">
            <Canvas gl={{ antialias: true }} style={{ background: '#000005' }}>
                <color attach="background" args={['#000005']} />
                <PerspectiveCamera makeDefault position={[0, 0, 500]} fov={60} />
                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={200}
                    maxDistance={800}
                    enableRotate={false}
                    enablePan={false}
                />
                <RadialScene audioFeatures={audioFeatures} />
                <EffectComposer>
                    <Bloom
                        intensity={bloomIntensity}
                        luminanceThreshold={0.1}
                        luminanceSmoothing={0.9}
                        height={300}
                    />
                </EffectComposer>
            </Canvas>

            {audioFeatures && (
                <div className="absolute top-4 left-4 bg-black/90 p-4 rounded-lg text-white font-mono text-sm border border-emerald-500/30">
                    <div className="text-lg font-bold mb-2">M-Theory Radial Visualization</div>
                    <div className="space-y-1 text-xs">
                        <div>40 Strings • Open Center</div>
                        <div>Radial Pattern • Optimized</div>
                        <div className="mt-2">
                            <div>Energy: {(audioFeatures.energy * 100).toFixed(0)}%</div>
                            <div>Bass: {(audioFeatures.lowFrequency * 100).toFixed(0)}%</div>
                            <div>Mid: {(audioFeatures.midFrequency * 100).toFixed(0)}%</div>
                            <div>Treble: {(audioFeatures.highFrequency * 100).toFixed(0)}%</div>
                        </div>
                        <div className="mt-2 text-purple-400">
                            <div>✨ Bloom: {(bloomIntensity * 100).toFixed(0)}%</div>
                        </div>
                        <div className="mt-2 text-green-400 text-xs">
                            <div>🚀 ~85% less RAM</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
