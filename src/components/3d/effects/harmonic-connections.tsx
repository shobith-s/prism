/**
 * Visual components for harmonic relationships
 * Connection lines and braiding effects between harmonic strings
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HarmonicPair, getHarmonicColor } from '@/lib/physics/harmonics';

interface HarmonicConnectionProps {
    pair: HarmonicPair;
    positions1: THREE.Vector3[];
    positions2: THREE.Vector3[];
}

/**
 * Connection line between two harmonically related strings
 */
export function HarmonicConnection({ pair, positions1, positions2 }: HarmonicConnectionProps) {
    const lineRef = useRef<THREE.Line>(null);

    useFrame((state) => {
        if (!lineRef.current || positions1.length === 0 || positions2.length === 0) return;

        const time = state.clock.elapsedTime;

        // Create connection at midpoint of strings
        const midIndex = Math.floor(positions1.length / 2);
        const pos1 = positions1[midIndex];
        const pos2 = positions2[midIndex];

        if (!pos1 || !pos2) return;

        const positions = lineRef.current.geometry.attributes.position;

        // Simple straight line
        positions.setXYZ(0, pos1.x, pos1.y, pos1.z);
        positions.setXYZ(1, pos2.x, pos2.y, pos2.z);

        positions.needsUpdate = true;

        // Pulse opacity based on time and strength
        const material = lineRef.current.material as THREE.LineBasicMaterial;
        material.opacity = 0.3 + Math.sin(time * 2) * 0.2 * pair.strength;
    });

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(2 * 3);
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const color = getHarmonicColor(pair.ratio);

    return (
        <line ref={lineRef} geometry={geometry}>
            <lineBasicMaterial
                color={color}
                transparent
                opacity={0.3}
                blending={THREE.AdditiveBlending}
                linewidth={1}
            />
        </line>
    );
}

/**
 * Braided connection for strong harmonic relationships
 */
export function BraidedConnection({ pair, positions1, positions2 }: HarmonicConnectionProps) {
    const lineRef = useRef<THREE.Line>(null);
    const segmentCount = 20;

    useFrame((state) => {
        if (!lineRef.current || positions1.length === 0 || positions2.length === 0) return;

        const time = state.clock.elapsedTime;
        const positions = lineRef.current.geometry.attributes.position;

        // Get start and end points
        const midIndex = Math.floor(positions1.length / 2);
        const start = positions1[midIndex];
        const end = positions2[midIndex];

        if (!start || !end) return;

        // Create spiral/braid pattern
        for (let i = 0; i <= segmentCount; i++) {
            const t = i / segmentCount;

            // Linear interpolation
            const x = start.x + (end.x - start.x) * t;
            const y = start.y + (end.y - start.y) * t;
            const z = start.z + (end.z - start.z) * t;

            // Add spiral motion
            const spiralRadius = 5 * pair.strength * Math.sin(t * Math.PI);
            const spiralAngle = t * Math.PI * 4 + time * 2;

            const spiralX = x + Math.cos(spiralAngle) * spiralRadius;
            const spiralZ = z + Math.sin(spiralAngle) * spiralRadius;

            positions.setXYZ(i, spiralX, y, spiralZ);
        }

        positions.needsUpdate = true;
    });

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array((segmentCount + 1) * 3);
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const color = getHarmonicColor(pair.ratio);

    return (
        <line ref={lineRef} geometry={geometry}>
            <lineBasicMaterial
                color={color}
                transparent
                opacity={0.5}
                blending={THREE.AdditiveBlending}
                linewidth={2}
            />
        </line>
    );
}

/**
 * Pulsing sphere at connection point
 */
export function HarmonicNode({
    position,
    strength
}: {
    position: THREE.Vector3;
    strength: number;
}) {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (!meshRef.current) return;

        const time = state.clock.elapsedTime;
        const scale = 1 + Math.sin(time * 4) * 0.3 * strength;

        meshRef.current.scale.setScalar(scale);
        meshRef.current.position.copy(position);
    });

    return (
        <mesh ref={meshRef} position={position}>
            <sphereGeometry args={[2, 8, 8]} />
            <meshBasicMaterial
                color="#ffffff"
                transparent
                opacity={0.6}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
}
