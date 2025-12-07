/**
 * Map FFT bins to frequency bands for string visualization
 * Each string represents a specific frequency band
 */

export interface FrequencyBand {
    frequency: number;    // Center frequency in Hz
    amplitude: number;    // 0-1
    phase: number;        // 0 to 2π
}

/**
 * Extract frequency bands from FFT data
 * Maps 2048 FFT bins to 120 frequency bands logarithmically
 */
export function extractFrequencyBands(
    fftData: Uint8Array,
    sampleRate: number = 44100,
    bandCount: number = 120
): FrequencyBand[] {
    const bands: FrequencyBand[] = [];
    const fftSize = fftData.length;
    const nyquist = sampleRate / 2;

    for (let i = 0; i < bandCount; i++) {
        // Logarithmic frequency distribution (musical scale)
        const frequency = 20 * Math.pow(2, i / 12);

        // Find corresponding FFT bin
        const binIndex = Math.floor((frequency / nyquist) * fftSize);

        // Get amplitude from FFT (normalize to 0-1)
        const amplitude = binIndex < fftSize ? fftData[binIndex] / 255 : 0;

        // Phase (simplified - would need complex FFT for true phase)
        const phase = (binIndex * Math.PI * 2) % (Math.PI * 2);

        bands.push({
            frequency,
            amplitude,
            phase
        });
    }

    return bands;
}

/**
 * Smooth frequency bands over time to avoid jitter
 */
export function smoothFrequencyBands(
    current: FrequencyBand[],
    previous: FrequencyBand[],
    smoothing: number = 0.2
): FrequencyBand[] {
    if (previous.length === 0) return current;

    return current.map((band, i) => ({
        frequency: band.frequency,
        amplitude: previous[i]
            ? previous[i].amplitude + (band.amplitude - previous[i].amplitude) * smoothing
            : band.amplitude,
        phase: band.phase
    }));
}

/**
 * Detect harmonic relationships between frequencies
 * Returns true if frequencies are harmonically related
 */
export function isHarmonic(freq1: number, freq2: number, tolerance: number = 0.02): boolean {
    const ratio = freq1 / freq2;

    // Check common harmonic ratios
    const harmonicRatios = [
        2 / 1,   // Octave
        3 / 2,   // Perfect fifth
        4 / 3,   // Perfect fourth
        5 / 4,   // Major third
        6 / 5,   // Minor third
        3 / 1,   // Octave + fifth
        4 / 1,   // Two octaves
    ];

    for (const harmonicRatio of harmonicRatios) {
        if (Math.abs(ratio - harmonicRatio) < tolerance) return true;
        if (Math.abs(ratio - 1 / harmonicRatio) < tolerance) return true;
    }

    return false;
}
