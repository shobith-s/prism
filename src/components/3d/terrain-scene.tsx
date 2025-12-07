"use client";

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { AudioFeatures } from '@/lib/audio-analyzer';
import { Vector11D, project11DTo3D, rotate11D, createRotationState, updateRotationState, RotationState11D } from '@/lib/math/vector11d';
import { createCompactificationState, updateCompactification, hasUnfoldedDimensions, CompactificationState, getDimensionColor } from '@/lib/physics/compactification';
import { generateStrings, calculate11DPosition, StringProperties } from '@/lib/physics/string-physics';
import { extractFrequencyBands, smoothFrequencyBands, FrequencyBand } from '@/lib/audio/frequency-bands';
import { UnfoldBurst, DimensionAura } from './particles/unfold-effects';
import { useCameraShake, ScreenFlash } from './effects/camera-effects';
import { findHarmonicPairs, HarmonicPair } from '@/lib/physics/harmonics';
import { HarmonicConnection, BraidedConnection } from './effects/harmonic-connections';

interface StringTheorySceneProps {
    audioFeatures: AudioFeatures | null;
}

// Single M-theory string component
function MTheoryString({
    stringData,
    audioFeatures,
    compactification,
    rotation,
    onUnfold,
    onPositionsUpdate
}: {
    stringData: StringProperties;
    audioFeatures: AudioFeatures | null;
    compactification: CompactificationState;
    rotation: RotationState11D;
    onUnfold?: (position: THREE.Vector3, dimension: number) => void;
    onPositionsUpdate?: (stringId: number, positions: THREE.Vector3[]) => void;
}) {
    const lineRef = useRef<THREE.Line>(null);
    const segmentCount = 80;
    const wasUnfolded = useRef(false);
    const currentPositions = useRef<THREE.Vector3[]>([]);

    const { geometry, color } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array((segmentCount + 1) * 3);
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const color = new THREE.Color(`hsl(${stringData.hue}, 90%, 50%)`);

        return { geometry: geo, color };
    }, [stringData.hue, segmentCount]);

    useFrame((state) => {
        if (!lineRef.current) return;

        const time = state.clock.elapsedTime;
        const positions = lineRef.current.geometry.attributes.position;

        // Check for unfold event
        if (stringData.amplitude > 0.7 && !wasUnfolded.current && onUnfold) {
            const centerPos = new THREE.Vector3(0, 0, 0);
            onUnfold(centerPos, 4);
            wasUnfolded.current = true;
        } else if (stringData.amplitude < 0.3) {
            wasUnfolded.current = false;
        }

        // Store positions for harmonic connections
        const newPositions: THREE.Vector3[] = [];

        // Calculate 11D positions and project to 3D
        for (let i = 0; i <= segmentCount; i++) {
            const t = i / segmentCount;

            const pos11D = calculate11DPosition(
                t,
                time,
                stringData.amplitude,
                stringData.phase,
                stringData.frequency,
                stringData.length,
                compactification
            );

            const rotated = rotate11D(pos11D, rotation);
            const pos3D = project11DTo3D(rotated);

            positions.setXYZ(i, pos3D.x, pos3D.y, pos3D.z);
            newPositions.push(new THREE.Vector3(pos3D.x, pos3D.y, pos3D.z));
        }

        positions.needsUpdate = true;

        // Update stored positions
        currentPositions.current = newPositions;
        if (onPositionsUpdate) {
            onPositionsUpdate(stringData.id, newPositions);
        }
    });

    const isUnfolded = hasUnfoldedDimensions(compactification);

    return (
        <>
            <line ref={lineRef} geometry={geometry}>
                <lineBasicMaterial
                    color={color}
                    linewidth={2}
                    transparent
                    opacity={0.7 + stringData.amplitude * 0.3}
                />
            </line>

            {isUnfolded && stringData.amplitude > 0.5 && (
                <DimensionAura
                    position={new THREE.Vector3(0, 0, 0)}
                    radius={20 + stringData.amplitude * 30}
                    color={getDimensionColor(4)}
                    visible={true}
                />
            )}
        </>
    );
}

// Main scene component
function MTheoryScene({ audioFeatures }: StringTheorySceneProps) {
    const [strings, setStrings] = useState<StringProperties[]>([]);
    const [compactification, setCompactification] = useState<CompactificationState>(createCompactificationState());
    const [rotation, setRotation] = useState<RotationState11D>(createRotationState());
    const [previousBands, setPreviousBands] = useState<FrequencyBand[]>([]);
    const [unfoldEvents, setUnfoldEvents] = useState<Array<{ position: THREE.Vector3; dimension: number; id: number }>>([]);
    const [shouldShake, setShouldShake] = useState(false);
    const [shouldFlash, setShouldFlash] = useState(false);
    const [harmonicPairs, setHarmonicPairs] = useState<HarmonicPair[]>([]);
    const stringPositionsRef = useRef<Map<number, THREE.Vector3[]>>(new Map());

    useCameraShake({ intensity: 10, duration: 0.3, active: shouldShake });

    useEffect(() => {
        const initialStrings = generateStrings(120);
        setStrings(initialStrings);

        // Find harmonic pairs
        const pairs = findHarmonicPairs(initialStrings, 200);
        setHarmonicPairs(pairs);
        console.log(`Found ${pairs.length} harmonic pairs`);
    }, []);

    const handleUnfold = (position: THREE.Vector3, dimension: number) => {
        const id = Date.now() + Math.random();
        setUnfoldEvents(prev => [...prev, { position, dimension, id }]);
        setShouldShake(true);
        setShouldFlash(true);

        setTimeout(() => {
            setShouldShake(false);
            setShouldFlash(false);
        }, 50);
    };

    const handleUnfoldComplete = (id: number) => {
        setUnfoldEvents(prev => prev.filter(event => event.id !== id));
    };

    const updateStringPositions = (stringId: number, positions: THREE.Vector3[]) => {
        stringPositionsRef.current.set(stringId, positions);
    };

    useFrame((state, delta) => {
        if (!audioFeatures || strings.length === 0) return;

        const fftData = new Uint8Array(2048);
        let bands = extractFrequencyBands(fftData, 44100, 120);
        bands = smoothFrequencyBands(bands, previousBands, 0.2);
        setPreviousBands(bands);

        const updatedStrings = strings.map((string, i) => {
            const band = bands[i];
            string.amplitude = band?.amplitude || audioFeatures.energy * 0.5;
            string.phase = band?.phase || 0;

            for (let d = 4; d <= 10; d++) {
                updateCompactification(compactification, string.amplitude, d);
            }

            return string;
        });

        setStrings(updatedStrings);

        const newRotation = updateRotationState(
            rotation,
            audioFeatures.midFrequency,
            delta
        );
        setRotation(newRotation);
    });

    return (
        <>
            <ambientLight intensity={0.3} />
            <pointLight position={[200, 200, 200]} intensity={2} color="#00ffff" />
            <pointLight position={[-200, -200, -200]} intensity={2} color="#ff00ff" />

            <ScreenFlash active={shouldFlash} duration={0.1} />

            {strings.map((string) => (
                <MTheoryString
                    key={string.id}
                    stringData={string}
                    audioFeatures={audioFeatures}
                    compactification={compactification}
                    rotation={rotation}
                    onUnfold={handleUnfold}
                    onPositionsUpdate={updateStringPositions}
                />
            ))}

            {/* Render harmonic connections */}
            {harmonicPairs.map((pair, i) => {
                const pos1 = stringPositionsRef.current.get(pair.string1.id);
                const pos2 = stringPositionsRef.current.get(pair.string2.id);

                if (!pos1 || !pos2) return null;

                // Only show connections for active strings
                if (pair.string1.amplitude < 0.3 || pair.string2.amplitude < 0.3) return null;

                // Use braided connection for strong harmonics
                if (pair.strength > 0.7) {
                    return (
                        <BraidedConnection
                            key={`harmonic-${i}`}
                            pair={pair}
                            positions1={pos1}
                            positions2={pos2}
                        />
                    );
                } else {
                    return (
                        <HarmonicConnection
                            key={`harmonic-${i}`}
                            pair={pair}
                            positions1={pos1}
                            positions2={pos2}
                        />
                    );
                }
            })}

            {unfoldEvents.map((event) => (
                <UnfoldBurst
                    key={event.id}
                    position={event.position}
                    dimensionColor={getDimensionColor(event.dimension)}
                    active={true}
                    onComplete={() => handleUnfoldComplete(event.id)}
                />
            ))}

            <gridHelper args={[500, 50, '#00ffaa', '#003333']} position={[0, -200, 0]} />
        </>
    );
}

export default function StringTheoryScene({ audioFeatures }: StringTheorySceneProps) {
    return (
        <div className="w-full h-full relative">
            <Canvas gl={{ antialias: true }} style={{ background: '#000005' }}>
                <color attach="background" args={['#000005']} />
                <fog attach="fog" args={['#000005', 300, 1000]} />

                <PerspectiveCamera makeDefault position={[0, 0, 400]} fov={75} />
                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={200}
                    maxDistance={800}
                    autoRotate
                    autoRotateSpeed={0.5}
                />

                <MTheoryScene audioFeatures={audioFeatures} />
            </Canvas>

            {audioFeatures && (
                <div className="absolute top-4 left-4 bg-black/90 p-4 rounded-lg text-white font-mono text-sm border border-emerald-500/30">
                    <div className="text-lg font-bold mb-2">M-Theory String Visualization</div>
                    <div className="space-y-1 text-xs">
                        <div>120 Strings (20Hz - 20kHz)</div>
                        <div>11 Dimensions (3 spatial + 7 compactified + time)</div>
                        <div className="mt-2">
                            <div>Energy: {(audioFeatures.energy * 100).toFixed(0)}%</div>
                            <div>Bass: {(audioFeatures.lowFrequency * 100).toFixed(0)}%</div>
                            <div>Mid: {(audioFeatures.midFrequency * 100).toFixed(0)}%</div>
                            <div>Treble: {(audioFeatures.highFrequency * 100).toFixed(0)}%</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
