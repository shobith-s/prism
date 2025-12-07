/**
 * Particle system for dimension unfold events
 * Emits particles when a dimension unfolds (amplitude > 0.7)
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface UnfoldParticle {
    position: THREE.Vector3;
    velocity: THREE.Vector3;
    life: number;
    maxLife: number;
    color: THREE.Color;
    size: number;
}

interface UnfoldBurstProps {
    position: THREE.Vector3;
    dimensionColor: string;
    active: boolean;
    onComplete?: () => void;
}

export function UnfoldBurst({ position, dimensionColor, active, onComplete }: UnfoldBurstProps) {
    const particlesRef = useRef<THREE.Points>(null);
    const particleDataRef = useRef<UnfoldParticle[]>([]);
    const particleCount = 50;

    const { geometry, material } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const mat = new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });

        return { geometry: geo, material: mat };
    }, []);

    // Initialize particles when activated
    useMemo(() => {
        if (!active) return;

        particleDataRef.current = [];
        const color = new THREE.Color(dimensionColor);

        for (let i = 0; i < particleCount; i++) {
            // Random direction perpendicular to visible dimensions
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;

            const velocity = new THREE.Vector3(
                Math.sin(phi) * Math.cos(theta) * (5 + Math.random() * 10),
                Math.sin(phi) * Math.sin(theta) * (5 + Math.random() * 10),
                Math.cos(phi) * (5 + Math.random() * 10)
            );

            particleDataRef.current.push({
                position: position.clone(),
                velocity,
                life: 1.0,
                maxLife: 1.0 + Math.random() * 0.5,
                color: color.clone(),
                size: 2 + Math.random() * 3
            });
        }
    }, [active, position, dimensionColor]);

    useFrame((state, delta) => {
        if (!particlesRef.current || particleDataRef.current.length === 0) return;

        const positions = particlesRef.current.geometry.attributes.position;
        const colors = particlesRef.current.geometry.attributes.color;
        const sizes = particlesRef.current.geometry.attributes.size;

        let allDead = true;

        particleDataRef.current.forEach((particle, i) => {
            // Update life
            particle.life -= delta;

            if (particle.life > 0) {
                allDead = false;

                // Update position
                particle.position.add(particle.velocity.clone().multiplyScalar(delta));

                // Apply gravity
                particle.velocity.y -= 9.8 * delta;

                // Fade out
                const alpha = particle.life / particle.maxLife;

                // Update buffer attributes
                positions.setXYZ(i, particle.position.x, particle.position.y, particle.position.z);
                colors.setXYZ(i, particle.color.r * alpha, particle.color.g * alpha, particle.color.b * alpha);
                sizes.setX(i, particle.size * alpha);
            } else {
                // Dead particle
                positions.setXYZ(i, 0, 0, 0);
                sizes.setX(i, 0);
            }
        });

        positions.needsUpdate = true;
        colors.needsUpdate = true;
        sizes.needsUpdate = true;

        if (allDead && onComplete) {
            onComplete();
        }
    });

    if (!active) return null;

    return <points ref={particlesRef} geometry={geometry} material={material} />;
}

/**
 * Pulsing aura around string when dimension unfolds
 */
export function DimensionAura({
    position,
    radius,
    color,
    visible
}: {
    position: THREE.Vector3;
    radius: number;
    color: string;
    visible: boolean;
}) {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (!meshRef.current || !visible) return;

        const time = state.clock.elapsedTime;
        const pulse = Math.sin(time * 4) * 0.2 + 0.8;

        meshRef.current.scale.setScalar(pulse);
        meshRef.current.position.copy(position);
    });

    if (!visible) return null;

    return (
        <mesh ref={meshRef} position={position}>
            <sphereGeometry args={[radius, 16, 16]} />
            <meshBasicMaterial
                color={color}
                transparent
                opacity={0.3}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
}
