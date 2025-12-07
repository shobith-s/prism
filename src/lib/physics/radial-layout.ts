import { generateStrings, StringProperties } from './string-physics';

/**
 * Calculate radial position for top-down view
 * Strings radiate from an inner radius, leaving center open
 */
export function calculateRadialPosition(
    stringIndex: number,
    totalStrings: number,
    segmentT: number,
    amplitude: number,
    phase: number,
    time: number
): { x: number; y: number; z: number } {
    // Angle for this string (evenly distributed around circle)
    const angle = (stringIndex / totalStrings) * Math.PI * 2;

    // Start from outer radius and extend outward (leaves center open)
    const minRadius = 100; // Inner radius - strings start here
    const maxRadius = 400; // Outer radius - strings extend to here
    const baseRadius = minRadius + segmentT * (maxRadius - minRadius);

    // Wave amplitude - strings pulse in and out
    const wave = Math.sin(time * 2 + phase + segmentT * Math.PI * 2) * amplitude * 50;

    // Spiral effect - strings twist as they extend
    const spiralAngle = angle + segmentT * Math.PI * 0.5 * amplitude;

    // Final radius with wave
    const radius = baseRadius + wave;

    // Calculate X, Y position (Z for subtle height variation)
    const x = Math.cos(spiralAngle) * radius;
    const y = Math.sin(spiralAngle) * radius;
    const z = amplitude * 20 * Math.sin(segmentT * Math.PI * 4);

    return { x, y, z };
}

/**
 * Generate optimized string set for radial view
 */
export function generateRadialStrings(count: number = 40): StringProperties[] {
    return generateStrings(count);
}

/**
 * Particle trail interface
 */
export interface TrailParticle {
    position: { x: number; y: number; z: number };
    velocity: { x: number; y: number; z: number };
    color: { r: number; g: number; b: number };
    life: number;
    maxLife: number;
    size: number;
}

export function createTrailParticle(
    position: { x: number; y: number; z: number },
    hue: number,
    amplitude: number
): TrailParticle {
    const angle = Math.random() * Math.PI * 2;
    const speed = 5 + Math.random() * 10;

    return {
        position: { ...position },
        velocity: {
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed,
            z: (Math.random() - 0.5) * speed
        },
        color: {
            r: Math.cos(hue * Math.PI / 180) * 0.5 + 0.5,
            g: Math.cos((hue + 120) * Math.PI / 180) * 0.5 + 0.5,
            b: Math.cos((hue + 240) * Math.PI / 180) * 0.5 + 0.5
        },
        life: 1.0,
        maxLife: 1.0,
        size: 2 + amplitude * 3
    };
}
