/**
 * Harmonic relationship detection and force calculations
 * Strings with harmonic frequency ratios attract each other
 */

import { StringProperties } from './string-physics';
import * as THREE from 'three';

export interface HarmonicPair {
    string1: StringProperties;
    string2: StringProperties;
    ratio: number;
    strength: number;
    distance: number;
}

/**
 * Common harmonic ratios in music
 */
const HARMONIC_RATIOS = [
    { ratio: 2 / 1, name: 'Octave', strength: 1.0 },
    { ratio: 3 / 2, name: 'Perfect Fifth', strength: 0.8 },
    { ratio: 4 / 3, name: 'Perfect Fourth', strength: 0.7 },
    { ratio: 5 / 4, name: 'Major Third', strength: 0.6 },
    { ratio: 6 / 5, name: 'Minor Third', strength: 0.5 },
    { ratio: 3 / 1, name: 'Octave + Fifth', strength: 0.4 },
    { ratio: 4 / 1, name: 'Two Octaves', strength: 0.9 },
    { ratio: 5 / 3, name: 'Major Sixth', strength: 0.5 },
    { ratio: 8 / 5, name: 'Minor Sixth', strength: 0.4 }
];

/**
 * Check if two frequencies are harmonically related
 */
export function areHarmonic(
    freq1: number,
    freq2: number,
    tolerance: number = 0.02
): { isHarmonic: boolean; ratio: number; strength: number } {
    const ratio = freq1 / freq2;

    for (const harmonic of HARMONIC_RATIOS) {
        // Check both directions (freq1/freq2 and freq2/freq1)
        if (Math.abs(ratio - harmonic.ratio) < tolerance) {
            return { isHarmonic: true, ratio: harmonic.ratio, strength: harmonic.strength };
        }
        if (Math.abs(ratio - 1 / harmonic.ratio) < tolerance) {
            return { isHarmonic: true, ratio: 1 / harmonic.ratio, strength: harmonic.strength };
        }
    }

    return { isHarmonic: false, ratio: 0, strength: 0 };
}

/**
 * Find all harmonic pairs in a set of strings
 */
export function findHarmonicPairs(
    strings: StringProperties[],
    maxDistance: number = 200
): HarmonicPair[] {
    const pairs: HarmonicPair[] = [];

    for (let i = 0; i < strings.length; i++) {
        for (let j = i + 1; j < strings.length; j++) {
            const string1 = strings[i];
            const string2 = strings[j];

            const harmonicCheck = areHarmonic(string1.frequency, string2.frequency);

            if (harmonicCheck.isHarmonic) {
                // Calculate distance between strings (simplified - using frequency difference as proxy)
                const distance = Math.abs(i - j) * 2;

                if (distance < maxDistance) {
                    pairs.push({
                        string1,
                        string2,
                        ratio: harmonicCheck.ratio,
                        strength: harmonicCheck.strength,
                        distance
                    });
                }
            }
        }
    }

    return pairs;
}

/**
 * Calculate attraction force between two harmonic strings
 * Uses inverse square law: F = strength / distance^2
 */
export function calculateAttractionForce(
    pair: HarmonicPair,
    baseStrength: number = 5.0
): number {
    if (pair.distance === 0) return 0;

    // Inverse square law with harmonic strength multiplier
    const force = (baseStrength * pair.strength) / (pair.distance * pair.distance);

    // Clamp to reasonable values
    return Math.min(force, 10);
}

/**
 * Get color for harmonic connection based on ratio
 */
export function getHarmonicColor(ratio: number): string {
    // Map common ratios to colors
    const colorMap: { [key: string]: string } = {
        '2': '#ff00ff',    // Octave - Magenta
        '1.5': '#00ffff',  // Fifth - Cyan
        '1.333': '#ffff00', // Fourth - Yellow
        '1.25': '#ff8800',  // Major Third - Orange
        '1.2': '#00ff88',   // Minor Third - Green-cyan
        '3': '#ff0088',     // Octave + Fifth - Pink
        '4': '#8800ff'      // Two Octaves - Purple
    };

    const ratioKey = ratio.toFixed(3).substring(0, 5);

    for (const [key, color] of Object.entries(colorMap)) {
        if (ratioKey.startsWith(key)) return color;
    }

    return '#ffffff';
}

/**
 * Apply harmonic forces to string positions
 * Modifies string positions to create attraction effect
 */
export function applyHarmonicForces(
    pairs: HarmonicPair[],
    positions: Map<number, THREE.Vector3>,
    deltaTime: number
): void {
    for (const pair of pairs) {
        const pos1 = positions.get(pair.string1.id);
        const pos2 = positions.get(pair.string2.id);

        if (!pos1 || !pos2) continue;

        const force = calculateAttractionForce(pair);
        const direction = new THREE.Vector3().subVectors(pos2, pos1).normalize();

        // Apply force (simplified - just move positions slightly)
        const displacement = direction.multiplyScalar(force * deltaTime * 0.1);

        pos1.add(displacement);
        pos2.sub(displacement);
    }
}
