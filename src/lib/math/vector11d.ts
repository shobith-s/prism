/**
 * Vector11D - 11-dimensional vector for M-theory string positions
 * Dimensions: X, Y, Z (spatial) + W, V, U, S, R, Q, P (compactified)
 */
export class Vector11D {
    constructor(
        public x: number = 0,
        public y: number = 0,
        public z: number = 0,
        public w: number = 0,
        public v: number = 0,
        public u: number = 0,
        public s: number = 0,
        public r: number = 0,
        public q: number = 0,
        public p: number = 0
    ) { }

    // Create from array
    static fromArray(arr: number[]): Vector11D {
        return new Vector11D(
            arr[0] || 0, arr[1] || 0, arr[2] || 0, arr[3] || 0,
            arr[4] || 0, arr[5] || 0, arr[6] || 0, arr[7] || 0,
            arr[8] || 0, arr[9] || 0, arr[10] || 0
        );
    }

    // Convert to array
    toArray(): number[] {
        return [this.x, this.y, this.z, this.w, this.v, this.u, this.s, this.r, this.q, this.p];
    }

    // Clone
    clone(): Vector11D {
        return new Vector11D(this.x, this.y, this.z, this.w, this.v, this.u, this.s, this.r, this.q, this.p);
    }

    // Add
    add(other: Vector11D): Vector11D {
        return new Vector11D(
            this.x + other.x, this.y + other.y, this.z + other.z,
            this.w + other.w, this.v + other.v, this.u + other.u,
            this.s + other.s, this.r + other.r, this.q + other.q,
            this.p + other.p
        );
    }

    // Subtract
    subtract(other: Vector11D): Vector11D {
        return new Vector11D(
            this.x - other.x, this.y - other.y, this.z - other.z,
            this.w - other.w, this.v - other.v, this.u - other.u,
            this.s - other.s, this.r - other.r, this.q - other.q,
            this.p - other.p
        );
    }

    // Scalar multiply
    multiply(scalar: number): Vector11D {
        return new Vector11D(
            this.x * scalar, this.y * scalar, this.z * scalar,
            this.w * scalar, this.v * scalar, this.u * scalar,
            this.s * scalar, this.r * scalar, this.q * scalar,
            this.p * scalar
        );
    }

    // Magnitude
    magnitude(): number {
        return Math.sqrt(
            this.x * this.x + this.y * this.y + this.z * this.z +
            this.w * this.w + this.v * this.v + this.u * this.u +
            this.s * this.s + this.r * this.r + this.q * this.q +
            this.p * this.p
        );
    }

    // Normalize
    normalize(): Vector11D {
        const mag = this.magnitude();
        if (mag === 0) return this.clone();
        return this.multiply(1 / mag);
    }

    // Dot product
    dot(other: Vector11D): number {
        return (
            this.x * other.x + this.y * other.y + this.z * other.z +
            this.w * other.w + this.v * other.v + this.u * other.u +
            this.s * other.s + this.r * other.r + this.q * other.q +
            this.p * other.p
        );
    }

    // Linear interpolation
    lerp(other: Vector11D, t: number): Vector11D {
        return this.add(other.subtract(this).multiply(t));
    }
}

/**
 * Project 11D vector to 3D space
 * Uses weighted projection with influences from extra dimensions
 */
export function project11DTo3D(vec: Vector11D): { x: number; y: number; z: number } {
    return {
        x: vec.x + vec.w * 0.3 + vec.r * 0.2,
        y: vec.y + vec.v * 0.3 + vec.q * 0.2,
        z: vec.z + vec.u * 0.3 + vec.s * 0.2 + vec.p * 0.1
    };
}

/**
 * Apply Givens rotation in a specific plane
 */
export function rotateInPlane(
    vec: Vector11D,
    dim1: number,
    dim2: number,
    angle: number
): Vector11D {
    const arr = vec.toArray();
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const temp1 = arr[dim1] * cos - arr[dim2] * sin;
    const temp2 = arr[dim1] * sin + arr[dim2] * cos;

    arr[dim1] = temp1;
    arr[dim2] = temp2;

    return Vector11D.fromArray(arr);
}

/**
 * Rotation state for 11D space
 * Tracks angles for all 10 rotation planes
 */
export interface RotationState11D {
    angleXW: number;  // Plane 0-3
    angleXV: number;  // Plane 0-4
    angleXU: number;  // Plane 0-5
    angleYW: number;  // Plane 1-3
    angleYV: number;  // Plane 1-4
    angleZW: number;  // Plane 2-3
    angleWV: number;  // Plane 3-4
    angleVU: number;  // Plane 4-5
    angleUS: number;  // Plane 5-6
    angleRS: number;  // Plane 7-6
}

/**
 * Apply full 11D rotation
 */
export function rotate11D(vec: Vector11D, rotation: RotationState11D): Vector11D {
    let result = vec.clone();

    // Apply rotations in key planes
    result = rotateInPlane(result, 0, 3, rotation.angleXW);  // X-W
    result = rotateInPlane(result, 0, 4, rotation.angleXV);  // X-V
    result = rotateInPlane(result, 1, 3, rotation.angleYW);  // Y-W
    result = rotateInPlane(result, 1, 4, rotation.angleYV);  // Y-V
    result = rotateInPlane(result, 2, 3, rotation.angleZW);  // Z-W
    result = rotateInPlane(result, 3, 4, rotation.angleWV);  // W-V
    result = rotateInPlane(result, 4, 5, rotation.angleVU);  // V-U
    result = rotateInPlane(result, 5, 6, rotation.angleUS);  // U-S
    result = rotateInPlane(result, 6, 7, rotation.angleRS);  // S-R

    return result;
}

/**
 * Create initial rotation state
 */
export function createRotationState(): RotationState11D {
    return {
        angleXW: 0,
        angleXV: 0,
        angleXU: 0,
        angleYW: 0,
        angleYV: 0,
        angleZW: 0,
        angleWV: 0,
        angleVU: 0,
        angleUS: 0,
        angleRS: 0
    };
}

/**
 * Update rotation state based on audio
 */
export function updateRotationState(
    rotation: RotationState11D,
    midFrequency: number,
    deltaTime: number
): RotationState11D {
    const baseSpeed = 0.005;
    const audioInfluence = midFrequency * 0.01;

    return {
        angleXW: rotation.angleXW + (baseSpeed + audioInfluence) * deltaTime,
        angleXV: rotation.angleXV + (baseSpeed * 0.8 + audioInfluence * 0.8) * deltaTime,
        angleXU: rotation.angleXU + (baseSpeed * 0.6) * deltaTime,
        angleYW: rotation.angleYW + (baseSpeed * 0.7 + audioInfluence * 0.6) * deltaTime,
        angleYV: rotation.angleYV + (baseSpeed * 0.9 + audioInfluence * 0.9) * deltaTime,
        angleZW: rotation.angleZW + (baseSpeed * 0.5) * deltaTime,
        angleWV: rotation.angleWV + (baseSpeed * 1.1) * deltaTime,
        angleVU: rotation.angleVU + (baseSpeed * 0.4) * deltaTime,
        angleUS: rotation.angleUS + (baseSpeed * 0.3) * deltaTime,
        angleRS: rotation.angleRS + (baseSpeed * 0.2) * deltaTime
    };
}
