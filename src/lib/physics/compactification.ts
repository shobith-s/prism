/**
 * Compactification system for extra dimensions
 * Manages the curling and unfolding of dimensions 4-10
 */

export interface CompactificationState {
    // Current radius for each dimension (0-10)
    radii: number[];

    // Base radius when fully compactified
    baseRadii: number[];

    // Visibility of each dimension (0-1)
    visibility: number[];

    // Whether dimension is currently unfolding
    isUnfolding: boolean[];
}

/**
 * Create initial compactification state
 * Dimensions 0-2 (XYZ) are never compactified
 * Dimensions 4-10 start fully compactified
 */
export function createCompactificationState(): CompactificationState {
    return {
        radii: [
            0, 0, 0,  // XYZ - not compactified
            0,        // Time - not spatial
            0.8,      // W (dimension 4)
            1.2,      // V (dimension 5)
            0.6,      // U (dimension 6)
            1.5,      // S (dimension 7)
            0.9,      // R (dimension 8)
            1.1,      // Q (dimension 9)
            0.7       // P (dimension 10)
        ],
        baseRadii: [0, 0, 0, 0, 0.8, 1.2, 0.6, 1.5, 0.9, 1.1, 0.7],
        visibility: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        isUnfolding: [false, false, false, false, false, false, false, false, false, false, false]
    };
}

/**
 * Update compactification based on amplitude
 * High amplitude causes dimensions to unfold
 */
export function updateCompactification(
    state: CompactificationState,
    amplitude: number,
    dimension: number
): void {
    // Only update extra dimensions (4-10)
    if (dimension < 4 || dimension > 10) return;

    const unfoldThreshold = 0.6;
    const baseRadius = state.baseRadii[dimension];

    if (amplitude > unfoldThreshold) {
        // Calculate unfold amount
        const unfoldAmount = (amplitude - unfoldThreshold) / (1 - unfoldThreshold);

        // Exponential expansion
        const targetRadius = baseRadius * (1 + unfoldAmount * 50);

        // Smooth interpolation
        state.radii[dimension] += (targetRadius - state.radii[dimension]) * 0.1;
        state.isUnfolding[dimension] = true;
    } else {
        // Slowly curl back up
        state.radii[dimension] += (baseRadius - state.radii[dimension]) * 0.05;

        if (Math.abs(state.radii[dimension] - baseRadius) < 0.1) {
            state.isUnfolding[dimension] = false;
        }
    }

    // Update visibility
    state.visibility[dimension] = Math.min(
        state.radii[dimension] / (baseRadius * 50),
        1
    );
}

/**
 * Get compactification radius for a specific dimension
 */
export function getRadius(state: CompactificationState, dimension: number): number {
    return state.radii[dimension] || 0;
}

/**
 * Check if any dimension is significantly unfolded
 */
export function hasUnfoldedDimensions(state: CompactificationState): boolean {
    for (let d = 4; d <= 10; d++) {
        if (state.visibility[d] > 0.3) return true;
    }
    return false;
}

/**
 * Get dimension-specific color for visual feedback
 */
export function getDimensionColor(dimension: number): string {
    const colors = [
        '#ffffff', // X
        '#ffffff', // Y
        '#ffffff', // Z
        '#ffffff', // Time
        '#ff00ff', // W - Magenta
        '#00ffff', // V - Cyan
        '#ffff00', // U - Yellow
        '#ff8800', // S - Orange
        '#00ff88', // R - Green-cyan
        '#8800ff', // Q - Purple
        '#ff0088'  // P - Pink
    ];

    return colors[dimension] || '#ffffff';
}
