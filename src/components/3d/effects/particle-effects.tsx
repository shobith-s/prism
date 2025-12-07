import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TrailParticle } from '@/lib/physics/radial-layout';

interface ParticleTrailSystemProps {
    particles: TrailParticle[];
    onUpdate: (particles: TrailParticle[]) => void;
}

export function ParticleTrailSystem({ particles, onUpdate }: ParticleTrailSystemProps) {
    const pointsRef = useRef<THREE.Points>(null);
    const maxParticles = 2000;

    const { geometry, material } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(maxParticles * 3);
        const colors = new Float32Array(maxParticles * 3);
        const sizes = new Float32Array(maxParticles);

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const mat = new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });

        return { geometry: geo, material: mat };
    }, []);

    useFrame((state, delta) => {
        if (!pointsRef.current) return;

        const positions = geometry.attributes.position.array as Float32Array;
        const colors = geometry.attributes.color.array as Float32Array;
        const sizes = geometry.attributes.size.array as Float32Array;

        // Update existing particles
        const updatedParticles = particles
            .map(p => {
                p.life -= delta * 2; // Fade over 0.5 seconds
                p.position.x += p.velocity.x * delta;
                p.position.y += p.velocity.y * delta;
                p.position.z += p.velocity.z * delta;
                p.velocity.x *= 0.95; // Slow down
                p.velocity.y *= 0.95;
                p.velocity.z *= 0.95;
                return p;
            })
            .filter(p => p.life > 0); // Remove dead particles

        // Update buffer attributes
        for (let i = 0; i < maxParticles; i++) {
            if (i < updatedParticles.length) {
                const p = updatedParticles[i];
                positions[i * 3] = p.position.x;
                positions[i * 3 + 1] = p.position.y;
                positions[i * 3 + 2] = p.position.z;
                colors[i * 3] = p.color.r * p.life;
                colors[i * 3 + 1] = p.color.g * p.life;
                colors[i * 3 + 2] = p.color.b * p.life;
                sizes[i] = p.size * p.life;
            } else {
                positions[i * 3] = 0;
                positions[i * 3 + 1] = 0;
                positions[i * 3 + 2] = 0;
                colors[i * 3] = 0;
                colors[i * 3 + 1] = 0;
                colors[i * 3 + 2] = 0;
                sizes[i] = 0;
            }
        }

        geometry.attributes.position.needsUpdate = true;
        geometry.attributes.color.needsUpdate = true;
        geometry.attributes.size.needsUpdate = true;

        onUpdate(updatedParticles);
    });

    return <points ref={pointsRef} geometry={geometry} material={material} />;
}

interface StarfieldProps {
    count?: number;
}

export function Starfield({ count = 1000 }: StarfieldProps) {
    const pointsRef = useRef<THREE.Points>(null);

    const { geometry, material } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            // Random position in sphere
            const radius = 800 + Math.random() * 200;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);

            // Subtle color variation (blue-white)
            const brightness = 0.7 + Math.random() * 0.3;
            colors[i * 3] = brightness * 0.9;
            colors[i * 3 + 1] = brightness * 0.95;
            colors[i * 3 + 2] = brightness;

            sizes[i] = 0.5 + Math.random() * 1.5;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const mat = new THREE.PointsMaterial({
            size: 1,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            sizeAttenuation: true
        });

        return { geometry: geo, material: mat };
    }, [count]);

    useFrame((state) => {
        if (!pointsRef.current) return;
        // Subtle rotation for parallax effect
        pointsRef.current.rotation.z += 0.0001;
    });

    return <points ref={pointsRef} geometry={geometry} material={material} />;
}

interface EnergyWaveProps {
    active: boolean;
    onComplete: () => void;
}

export function EnergyWave({ active, onComplete }: EnergyWaveProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const startTime = useRef(0);

    useFrame((state) => {
        if (!active || !meshRef.current) return;

        if (startTime.current === 0) {
            startTime.current = state.clock.elapsedTime;
        }

        const elapsed = state.clock.elapsedTime - startTime.current;
        const progress = elapsed / 2.0; // 2 second duration

        if (progress >= 1.0) {
            onComplete();
            startTime.current = 0;
            return;
        }

        // Expand and fade
        const scale = 1 + progress * 300;
        meshRef.current.scale.set(scale, scale, 1);

        const material = meshRef.current.material as THREE.MeshBasicMaterial;
        material.opacity = (1 - progress) * 0.5;
    });

    if (!active) return null;

    return (
        <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.95, 1, 64]} />
            <meshBasicMaterial
                color="#00ffff"
                transparent
                opacity={0.5}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
}
