/**
 * String physics calculations for M-theory visualization
 * Each string represents a frequency band with physical properties
 */

import { Vector11D } from '../math/vector11d';
import { CompactificationState, getRadius } from './compactification';

export interface StringProperties {
    id: number;
    frequency: number;           // Hz
    baseFrequency: number;        // Hz (never changes)
    amplitude: number;            // 0-1 from audio
    phase: number;                // 0 to 2π from audio
    tension: number;              // Proportional to frequency
    length: number;               // Inversely proportional to frequency
    hue: number;                  // 0-360 for color
    positions11D: Vector11D[];    // Points along string in 11D
    positions3D: { x: number; y: number; z: number }[]; // Projected to 3D
}

/**
 * Calculate string tension based on frequency
 * Higher frequency = tighter string
 */
export function calculateTension(frequency: number): number {
    const referenceFrequency = 440; // A4
    const baseTension = 1.0;
    return baseTension * (frequency / referenceFrequency);
}

/**
 * Calculate string length based on frequency
 * Higher frequency = shorter string
 */
export function calculateLength(frequency: number): number {
    const baseLength = 400;
    return baseLength / (frequency / 100);
}

/**
 * Calculate hue based on frequency
 * Low freq (20Hz) = red (0°)
 * High freq (20kHz) = violet (270°)
 */
export function calculateHue(frequency: number): number {
    const minFreq = 20;
    const maxFreq = 20000;
    const normalized = (frequency - minFreq) / (maxFreq - minFreq);
    return normalized * 270;
}

/**
 * Calculate 11D position for a point along the string
 */
export function calculate11DPosition(
    t: number,                    // Parameter 0-1 along string
    time: number,                 // Current animation time
    amplitude: number,            // Current audio amplitude
    phase: number,                // Current audio phase
    frequency: number,            // String frequency
    stringLength: number,         // String length
    compactification: CompactificationState
): Vector11D {
    const numWinds = 2;

    // Base 3D helix shape
    let x = 150 * Math.cos(t * 2 * Math.PI * numWinds + phase);
    let y = (t - 0.5) * stringLength;
    let z = 150 * Math.sin(t * 2 * Math.PI * numWinds + phase);

    // Vibration (standing wave)
    const vibration = amplitude * Math.sin(frequency * time * 0.01 + phase);
    x += vibration * Math.cos(t * Math.PI);
    z += vibration * Math.sin(t * Math.PI);

    // Fundamental mode
    const fundamental = amplitude * Math.sin(2 * Math.PI * frequency * time * 0.001 + phase);

    // Harmonics (overtones)
    const overtone1 = amplitude * 0.5 * Math.sin(4 * Math.PI * frequency * time * 0.001 + phase);
    const overtone2 = amplitude * 0.25 * Math.sin(6 * Math.PI * frequency * time * 0.001 + phase);

    const totalDisplacement = fundamental + overtone1 + overtone2;

    // Apply displacement
    x += totalDisplacement * Math.cos(t * Math.PI);
    z += totalDisplacement * Math.sin(t * Math.PI);

    // Extra dimensions (4-10) with compactification
    const w = getRadius(compactification, 4) * Math.cos(t * 4 * Math.PI + phase * 2);
    const v = getRadius(compactification, 5) * Math.sin(t * 6 * Math.PI + phase * 3);
    const u = getRadius(compactification, 6) * Math.cos(t * 8 * Math.PI + time * 0.1);
    const s = getRadius(compactification, 7) * Math.sin(t * 10 * Math.PI + time * 0.2);
    const r = getRadius(compactification, 8) * Math.cos(t * 3 * Math.PI + amplitude * Math.PI);
    const q = getRadius(compactification, 9) * Math.sin(t * 5 * Math.PI + amplitude * Math.PI * 2);
    const p = getRadius(compactification, 10) * Math.cos(t * 7 * Math.PI + phase * 4);

    return new Vector11D(x, y, z, w, v, u, s, r, q, p);
}

/**
 * Initialize a string with given frequency
 */
export function createString(id: number, frequency: number): StringProperties {
    return {
        id,
        frequency,
        baseFrequency: frequency,
        amplitude: 0,
        phase: Math.random() * Math.PI * 2,
        tension: calculateTension(frequency),
        length: calculateLength(frequency),
        hue: calculateHue(frequency),
        positions11D: [],
        positions3D: []
    };
}

/**
 * Generate all strings based on frequency spectrum
 * 120 strings covering 20Hz to 20kHz logarithmically
 */
export function generateStrings(count: number = 120): StringProperties[] {
    const strings: StringProperties[] = [];

    for (let i = 0; i < count; i++) {
        // Logarithmic frequency distribution (musical scale)
        const frequency = 20 * Math.pow(2, i / 12);
        strings.push(createString(i, frequency));
    }

    return strings;
}
