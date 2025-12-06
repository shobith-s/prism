"use client";

import { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { AudioFeatures } from '@/lib/audio-analyzer';

interface TerrainSceneProps {
    audioFeatures: AudioFeatures | null;
}

function Terrain({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const meshRef = useRef<THREE.Mesh>(null);
    const geometryRef = useRef<THREE.PlaneGeometry | null>(null);

    useEffect(() => {
        // Create terrain geometry
        const geometry = new THREE.PlaneGeometry(100, 100, 128, 128);
        geometryRef.current = geometry;

        if (meshRef.current) {
            meshRef.current.geometry = geometry;
        }
    }, []);

    // Animate terrain based on audio
    useFrame((state) => {
        if (!meshRef.current || !geometryRef.current || !audioFeatures) return;

        const positions = geometryRef.current.attributes.position;
        const time = state.clock.getElapsedTime();

        // Get audio values
        const bass = audioFeatures.lowFrequency;
        const mid = audioFeatures.midFrequency;
        const treble = audioFeatures.highFrequency;
        const energy = audioFeatures.energy;

        // Update vertex positions
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);

            // Create flowing waves based on audio
            const distance = Math.sqrt(x * x + y * y);
            const wave1 = Math.sin(distance * 0.1 - time * 2 + bass * 10) * bass * 5;
            const wave2 = Math.sin(x * 0.2 + time + mid * 5) * mid * 3;
            const wave3 = Math.cos(y * 0.2 - time + treble * 5) * treble * 2;

            // Combine waves with energy multiplier
            const z = (wave1 + wave2 + wave3) * (1 + energy * 2);

            positions.setZ(i, z);
        }

        positions.needsUpdate = true;
        geometryRef.current.computeVertexNormals();

        // Rotate slowly
        meshRef.current.rotation.z = time * 0.05;
    });

    return (
        <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[100, 100, 128, 128]} />
            <meshStandardMaterial
                color="#00ffaa"
                wireframe
                emissive="#00ffaa"
                emissiveIntensity={0.2}
            />
        </mesh>
    );
}

function Particles({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const particlesRef = useRef<THREE.Points>(null);
    const particleCount = 1000;

    useEffect(() => {
        if (!particlesRef.current) return;

        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particlesRef.current.geometry = geometry;
    }, []);

    useFrame((state) => {
        if (!particlesRef.current || !audioFeatures) return;

        const time = state.clock.getElapsedTime();
        const positions = particlesRef.current.geometry.attributes.position;

        const bass = audioFeatures.lowFrequency;
        const energy = audioFeatures.energy;

        for (let i = 0; i < particleCount; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);
            let z = positions.getZ(i);

            // Move particles up based on bass
            z += bass * 0.5;

            // Reset if too high
            if (z > 50) {
                z = -50;
            }

            positions.setZ(i, z);
        }

        positions.needsUpdate = true;

        // Scale particles with energy
        particlesRef.current.scale.setScalar(1 + energy * 0.5);
    });

    return (
        <points ref={particlesRef}>
            <bufferGeometry />
            <pointsMaterial
                size={0.5}
                color="#00ffff"
                transparent
                opacity={0.6}
                sizeAttenuation
            />
        </points>
    );
}

export default function TerrainScene({ audioFeatures }: TerrainSceneProps) {
    return (
        <div className="w-full h-full">
            <Canvas>
                <PerspectiveCamera makeDefault position={[0, 50, 50]} fov={75} />
                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={20}
                    maxDistance={200}
                    maxPolarAngle={Math.PI / 2}
                />

                {/* Lights */}
                <ambientLight intensity={0.3} />
                <directionalLight position={[10, 10, 5]} intensity={0.8} color="#ffffff" />
                <directionalLight position={[-10, -10, -5]} intensity={0.3} color="#00ffff" />

                {/* 3D Objects */}
                <Terrain audioFeatures={audioFeatures} />
                <Particles audioFeatures={audioFeatures} />

                {/* Grid helper */}
                <gridHelper args={[100, 20, '#00ffaa', '#003333']} position={[0, -5, 0]} />
            </Canvas>
        </div>
    );
}
