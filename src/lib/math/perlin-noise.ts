// Simple Perlin noise implementation for smooth camera movement
export class PerlinNoise {
    private permutation: number[];

    constructor(seed: number = 0) {
        // Create permutation table
        this.permutation = [];
        for (let i = 0; i < 256; i++) {
            this.permutation[i] = i;
        }

        // Shuffle based on seed
        for (let i = 255; i > 0; i--) {
            const j = Math.floor((Math.sin(seed + i) * 10000) % (i + 1));
            [this.permutation[i], this.permutation[j]] = [this.permutation[j], this.permutation[i]];
        }

        // Duplicate for wrapping
        this.permutation = [...this.permutation, ...this.permutation];
    }

    private fade(t: number): number {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    private lerp(a: number, b: number, t: number): number {
        return a + t * (b - a);
    }

    private grad(hash: number, x: number, y: number, z: number): number {
        const h = hash & 15;
        const u = h < 8 ? x : y;
        const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }

    noise(x: number, y: number, z: number): number {
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        const Z = Math.floor(z) & 255;

        x -= Math.floor(x);
        y -= Math.floor(y);
        z -= Math.floor(z);

        const u = this.fade(x);
        const v = this.fade(y);
        const w = this.fade(z);

        const A = this.permutation[X] + Y;
        const AA = this.permutation[A] + Z;
        const AB = this.permutation[A + 1] + Z;
        const B = this.permutation[X + 1] + Y;
        const BA = this.permutation[B] + Z;
        const BB = this.permutation[B + 1] + Z;

        return this.lerp(
            this.lerp(
                this.lerp(this.grad(this.permutation[AA], x, y, z), this.grad(this.permutation[BA], x - 1, y, z), u),
                this.lerp(this.grad(this.permutation[AB], x, y - 1, z), this.grad(this.permutation[BB], x - 1, y - 1, z), u),
                v
            ),
            this.lerp(
                this.lerp(this.grad(this.permutation[AA + 1], x, y, z - 1), this.grad(this.permutation[BA + 1], x - 1, y, z - 1), u),
                this.lerp(this.grad(this.permutation[AB + 1], x, y - 1, z - 1), this.grad(this.permutation[BB + 1], x - 1, y - 1, z - 1), u),
                v
            ),
            w
        );
    }
}

export function calculateCameraPosition(
    time: number,
    energy: number,
    noise: PerlinNoise,
    baseRadius: number = 400
): { x: number; y: number; z: number } {
    // Scale time for smooth movement
    const t = time * 0.1;

    // Use energy to control movement intensity
    const intensity = 50 + energy * 100;

    // Generate smooth noise values for each axis
    const noiseX = noise.noise(t, 0, 0) * intensity;
    const noiseY = noise.noise(0, t, 0) * intensity;
    const noiseZ = noise.noise(0, 0, t) * intensity;

    // Calculate position with circular orbit + noise offset
    const angle = time * 0.05;
    const x = Math.cos(angle) * baseRadius + noiseX;
    const y = noiseY;
    const z = Math.sin(angle) * baseRadius + noiseZ;

    return { x, y, z };
}
