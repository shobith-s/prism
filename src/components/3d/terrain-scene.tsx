"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { AudioFeatures } from '@/lib/audio-analyzer';

interface StringTheorySceneProps {
    audioFeatures: AudioFeatures | null;
}

// Custom shader for 11D string visualization
const stringVertexShader = `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  
  varying vec3 vPosition;
  varying float vDisplacement;
  
  // Simplex noise function
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
  
  void main() {
    vPosition = position;
    
    // 11-Dimensional vibration (represented in 3D space)
    float freq1 = sin(position.y * 0.5 + uTime * 2.0 + uBass * 10.0) * uBass * 2.0;
    float freq2 = sin(position.y * 1.0 + uTime * 3.0 + uMid * 8.0) * uMid * 1.5;
    float freq3 = sin(position.y * 2.0 + uTime * 5.0 + uTreble * 6.0) * uTreble * 1.0;
    
    vec3 displaced = position;
    
    // Apply frequency-based displacement
    displaced.x += freq1 + freq2 * 0.5;
    displaced.z += freq2 + freq3 * 0.5;
    
    // Add noise for organic movement
    float noise = snoise(position * 0.3 + vec3(uTime * 0.5, 0.0, 0.0));
    displaced += normal * noise * uEnergy * 1.5;
    
    // Scale with energy
    displaced *= (1.0 + uEnergy * 0.3);
    
    vDisplacement = length(displaced - position);
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const stringFragmentShader = `
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  uniform float uTime;
  
  varying vec3 vPosition;
  varying float vDisplacement;
  
  void main() {
    // Color based on frequency content
    vec3 bassColor = vec3(1.0, 0.2, 0.4);    // Red/Pink for bass
    vec3 midColor = vec3(0.2, 1.0, 0.8);     // Cyan for mids
    vec3 trebleColor = vec3(0.4, 0.6, 1.0);  // Blue for treble
    
    // Mix colors based on frequency dominance
    vec3 color = bassColor * uBass + midColor * uMid + trebleColor * uTreble;
    color = normalize(color);
    
    // Add glow based on displacement
    float glow = vDisplacement * 0.5;
    color += vec3(glow);
    
    // Pulsing effect
    float pulse = sin(uTime * 2.0) * 0.1 + 0.9;
    
    gl_FragColor = vec4(color * pulse, 0.8);
  }
`;

function StringTheory({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const stringsRef = useRef<THREE.InstancedMesh>(null);
    const materialRef = useRef<THREE.ShaderMaterial>(null);

    const stringCount = 100;
    const segmentsPerString = 200;

    // Create string geometry
    const geometry = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const points = [];

        for (let i = 0; i <= segmentsPerString; i++) {
            const y = (i / segmentsPerString) * 20 - 10;
            points.push(0, y, 0);
        }

        geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));

        // Add normals for lighting
        const normals = new Float32Array(points.length);
        for (let i = 0; i < normals.length; i += 3) {
            normals[i] = 1;
            normals[i + 1] = 0;
            normals[i + 2] = 0;
        }
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));

        return geo;
    }, []);

    // Create shader material
    const material = useMemo(() => {
        return new THREE.ShaderMaterial({
            vertexShader: stringVertexShader,
            fragmentShader: stringFragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uEnergy: { value: 0 },
                uBass: { value: 0 },
                uMid: { value: 0 },
                uTreble: { value: 0 }
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide
        });
    }, []);

    // Position strings in circular formation
    useMemo(() => {
        if (!stringsRef.current) return;

        const dummy = new THREE.Object3D();
        const radius = 15;

        for (let i = 0; i < stringCount; i++) {
            const angle = (i / stringCount) * Math.PI * 2;
            dummy.position.set(
                Math.cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            );
            dummy.rotation.y = angle;
            dummy.updateMatrix();
            stringsRef.current.setMatrixAt(i, dummy.matrix);
        }

        stringsRef.current.instanceMatrix.needsUpdate = true;
    }, []);

    // Update uniforms based on audio
    useFrame((state) => {
        if (!materialRef.current) return;

        const features = audioFeatures || {
            lowFrequency: 0,
            midFrequency: 0,
            highFrequency: 0,
            energy: 0
        };

        materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
        materialRef.current.uniforms.uEnergy.value = features.energy;
        materialRef.current.uniforms.uBass.value = features.lowFrequency;
        materialRef.current.uniforms.uMid.value = features.midFrequency;
        materialRef.current.uniforms.uTreble.value = features.highFrequency;
    });

    return (
        <instancedMesh
            ref={stringsRef}
            args={[geometry, material, stringCount]}
        >
            <primitive object={geometry} attach="geometry" />
            <primitive ref={materialRef} object={material} attach="material" />
        </instancedMesh>
    );
}

// Floating particles for atmosphere
function CosmicDust({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const particlesRef = useRef<THREE.Points>(null);
    const particleCount = 5000;

    const geometry = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        return geo;
    }, []);

    useFrame((state) => {
        if (!particlesRef.current || !audioFeatures) return;

        const time = state.clock.elapsedTime;
        particlesRef.current.rotation.y = time * 0.05;

        // Scale with energy
        const scale = 1 + audioFeatures.energy * 0.3;
        particlesRef.current.scale.setScalar(scale);
    });

    return (
        <points ref={particlesRef}>
            <primitive object={geometry} attach="geometry" />
            <pointsMaterial
                size={0.2}
                color="#00ffff"
                transparent
                opacity={0.4}
                sizeAttenuation
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

export default function StringTheoryScene({ audioFeatures }: StringTheorySceneProps) {
    return (
        <div className="w-full h-full">
            <Canvas>
                <PerspectiveCamera makeDefault position={[0, 0, 40]} fov={75} />
                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={20}
                    maxDistance={100}
                    autoRotate
                    autoRotateSpeed={0.5}
                />

                {/* Ambient lighting */}
                <ambientLight intensity={0.2} />
                <pointLight position={[0, 0, 0]} intensity={1} color="#00ffff" />

                {/* String Theory Visualization */}
                <StringTheory audioFeatures={audioFeatures} />

                {/* Cosmic dust particles */}
                <CosmicDust audioFeatures={audioFeatures} />
            </Canvas>
        </div>
    );
}
