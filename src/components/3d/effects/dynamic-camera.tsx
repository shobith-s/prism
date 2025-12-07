import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerlinNoise, calculateCameraPosition } from '@/lib/math/perlin-noise';
import { AudioFeatures } from '@/lib/audio-analyzer';

interface DynamicCameraProps {
    audioFeatures: AudioFeatures | null;
    enabled: boolean;
}

export function DynamicCamera({ audioFeatures, enabled }: DynamicCameraProps) {
    const { camera } = useThree();
    const noiseRef = useRef<PerlinNoise>(new PerlinNoise(42));
    const timeRef = useRef(0);

    useFrame((state, delta) => {
        if (!enabled || !audioFeatures) return;

        timeRef.current += delta;

        const newPos = calculateCameraPosition(
            timeRef.current,
            audioFeatures.energy,
            noiseRef.current,
            400
        );

        // Smooth interpolation
        camera.position.lerp(
            { x: newPos.x, y: newPos.y, z: newPos.z } as any,
            0.02
        );

        // Always look at center
        camera.lookAt(0, 0, 0);
    });

    return null;
}

interface AudioReactiveLightsProps {
    audioFeatures: AudioFeatures | null;
}

export function AudioReactiveLights({ audioFeatures }: AudioReactiveLightsProps) {
    const bassLightRef = useRef<THREE.PointLight>(null);
    const midLightRef = useRef<THREE.PointLight>(null);
    const trebleLightRef = useRef<THREE.PointLight>(null);
    const energyLightRef = useRef<THREE.PointLight>(null);

    useFrame(() => {
        if (!audioFeatures) return;

        // Bass light (red) - bottom left
        if (bassLightRef.current) {
            bassLightRef.current.intensity = 1 + audioFeatures.lowFrequency * 3;
        }

        // Mid light (blue) - top right
        if (midLightRef.current) {
            midLightRef.current.intensity = 1 + audioFeatures.midFrequency * 3;
        }

        // Treble light (purple) - top left
        if (trebleLightRef.current) {
            trebleLightRef.current.intensity = 1 + audioFeatures.highFrequency * 3;
        }

        // Energy light (white) - center
        if (energyLightRef.current) {
            energyLightRef.current.intensity = 0.5 + audioFeatures.energy * 2;
        }
    });

    return (
        <>
            {/* Bass light - red, bottom left */}
            <pointLight
                ref={bassLightRef}
                position={[-200, -100, 200]}
                color="#ff0000"
                intensity={1}
                distance={800}
            />

            {/* Mid light - blue, top right */}
            <pointLight
                ref={midLightRef}
                position={[200, 100, 200]}
                color="#0088ff"
                intensity={1}
                distance={800}
            />

            {/* Treble light - purple, top left */}
            <pointLight
                ref={trebleLightRef}
                position={[-200, 100, -200]}
                color="#ff00ff"
                intensity={1}
                distance={800}
            />

            {/* Energy light - white, center */}
            <pointLight
                ref={energyLightRef}
                position={[0, 200, 0]}
                color="#ffffff"
                intensity={0.5}
                distance={600}
            />
        </>
    );
}
