/**
 * Audio Analysis Service
 * Real-time audio analysis using Web Audio API and Meyda
 */

import Meyda from 'meyda';

export interface AudioFeatures {
    // Volume & Energy
    rms: number;              // Root mean square (volume)
    energy: number;           // Energy

    // Spectral
    spectralCentroid: number; // Brightness
    spectralFlatness: number; // Noisiness
    spectralRolloff: number;  // Frequency rolloff

    // Frequency bands
    lowFrequency: number;     // Bass (0-250 Hz)
    midFrequency: number;     // Mids (250-4000 Hz)
    highFrequency: number;    // Treble (4000+ Hz)

    // Advanced
    zcr: number;              // Zero crossing rate
    chroma: number[];         // Pitch classes
}

export class AudioAnalyzer {
    private audioContext: AudioContext | null = null;
    private analyser: AnalyserNode | null = null;
    private source: MediaElementAudioSourceNode | null = null;
    private meyda: any = null;

    /**
     * Initialize audio analyzer with an audio element
     */
    initialize(audioElement: HTMLAudioElement): void {
        try {
            // Create audio context
            this.audioContext = new AudioContext();

            // Create analyser node
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;
            this.analyser.smoothingTimeConstant = 0.8;

            // Create source from audio element
            this.source = this.audioContext.createMediaElementSource(audioElement);

            // Connect: source → analyser → destination
            this.source.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);

            // Initialize Meyda
            this.meyda = Meyda.createMeydaAnalyzer({
                audioContext: this.audioContext,
                source: this.source,
                bufferSize: 512,
                featureExtractors: [
                    'rms',
                    'energy',
                    'spectralCentroid',
                    'spectralFlatness',
                    'spectralRolloff',
                    'zcr',
                    'chroma'
                ],
                callback: () => { } // We'll get features manually
            });

            console.log('Audio analyzer initialized');
        } catch (error) {
            console.error('Failed to initialize audio analyzer:', error);
        }
    }

    /**
     * Get current audio features
     */
    getFeatures(): AudioFeatures | null {
        if (!this.analyser || !this.meyda) return null;

        try {
            // Get frequency data
            const bufferLength = this.analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            this.analyser.getByteFrequencyData(dataArray);

            // Calculate frequency bands
            const lowFrequency = this.getFrequencyBand(dataArray, 0, 10);      // 0-250 Hz
            const midFrequency = this.getFrequencyBand(dataArray, 10, 160);    // 250-4000 Hz
            const highFrequency = this.getFrequencyBand(dataArray, 160, 512);  // 4000+ Hz

            // Get Meyda features
            const features = this.meyda.get();

            // Normalize energy to 0-1 range (Meyda energy can be very large)
            const rawEnergy = features?.energy || 0;
            const normalizedEnergy = Math.min(rawEnergy / 100, 1); // Cap at 1.0

            return {
                rms: features?.rms || 0,
                energy: normalizedEnergy,
                spectralCentroid: features?.spectralCentroid || 0,
                spectralFlatness: features?.spectralFlatness || 0,
                spectralRolloff: features?.spectralRolloff || 0,
                lowFrequency,
                midFrequency,
                highFrequency,
                zcr: features?.zcr || 0,
                chroma: features?.chroma || Array(12).fill(0),
            };
        } catch (error) {
            console.error('Failed to get audio features:', error);
            return null;
        }
    }

    /**
     * Get average value for a frequency band
     */
    private getFrequencyBand(
        dataArray: Uint8Array,
        startIndex: number,
        endIndex: number
    ): number {
        let sum = 0;
        let count = 0;

        for (let i = startIndex; i < Math.min(endIndex, dataArray.length); i++) {
            sum += dataArray[i];
            count++;
        }

        return count > 0 ? sum / count / 255 : 0; // Normalize to 0-1
    }

    /**
     * Resume audio context (required after user interaction)
     */
    async resume(): Promise<void> {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }

    /**
     * Cleanup
     */
    destroy(): void {
        if (this.meyda) {
            this.meyda.stop();
        }

        if (this.source) {
            this.source.disconnect();
        }

        if (this.analyser) {
            this.analyser.disconnect();
        }

        if (this.audioContext) {
            this.audioContext.close();
        }

        this.audioContext = null;
        this.analyser = null;
        this.source = null;
        this.meyda = null;
    }
}

// Singleton instance
export const audioAnalyzer = new AudioAnalyzer();
