/**
 * Camera effects for dimension unfold events
 * Includes screen flash and camera shake
 */

import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraShakeProps {
    intensity: number;
    duration: number;
    active: boolean;
}

export function useCameraShake({ intensity, duration, active }: CameraShakeProps) {
    const { camera } = useThree();
    const originalPosition = useRef(new THREE.Vector3());
    const shakeTime = useRef(0);
    const isShaking = useRef(false);

    useEffect(() => {
        if (active && !isShaking.current) {
            originalPosition.current.copy(camera.position);
            isShaking.current = true;
            shakeTime.current = duration;
        }
    }, [active, camera, duration]);

    useFrame((state, delta) => {
        if (!isShaking.current) return;

        shakeTime.current -= delta;

        if (shakeTime.current > 0) {
            const progress = shakeTime.current / duration;
            const currentIntensity = intensity * progress;

            camera.position.x = originalPosition.current.x + (Math.random() - 0.5) * currentIntensity;
            camera.position.y = originalPosition.current.y + (Math.random() - 0.5) * currentIntensity;
            camera.position.z = originalPosition.current.z + (Math.random() - 0.5) * currentIntensity;
        } else {
            camera.position.copy(originalPosition.current);
            isShaking.current = false;
        }
    });
}

/**
 * Screen flash effect
 */
export function ScreenFlash({ active, duration = 0.1 }: { active: boolean; duration?: number }) {
    const meshRef = useRef<THREE.Mesh>(null);
    const opacity = useRef(0);
    const flashTime = useRef(0);

    useEffect(() => {
        if (active) {
            opacity.current = 0.3;
            flashTime.current = duration;
        }
    }, [active, duration]);

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        if (flashTime.current > 0) {
            flashTime.current -= delta;
            opacity.current = Math.max(0, opacity.current - delta * 3);

            if (meshRef.current.material instanceof THREE.MeshBasicMaterial) {
                meshRef.current.material.opacity = opacity.current;
            }
        }
    });

    return (
        <mesh ref={meshRef} position={[0, 0, -1]}>
            <planeGeometry args={[2, 2]} />
            <meshBasicMaterial
                color="#ffffff"
                transparent
                opacity={0}
                depthTest={false}
                depthWrite={false}
            />
        </mesh>
    );
}
