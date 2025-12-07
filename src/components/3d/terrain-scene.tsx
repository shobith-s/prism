"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Bloom, EffectComposer } from '@react-three/drei';
import * as THREE from 'three';
import { AudioFeatures } from '@/lib/audio-analyzer';

interface StringTheorySceneProps {
    audioFeatures: AudioFeatures | null;
}

// Enhanced shader for maximum visual impact
const stringVertexShader = `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  
  varying vec3 vPosition;
  varying float vDisplacement;
  varying vec3 vNormal;
  
  // Simplex noise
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
    vNormal = normal;
    
    // MASSIVE 11-Dimensional vibration (10x stronger!)
    float freq1 = sin(position.y * 0.3 + uTime * 3.0 + uBass * 20.0) * uBass * 8.0;
    float freq2 = sin(position.y * 0.8 + uTime * 4.0 + uMid * 15.0) * uMid * 6.0;
    float freq3 = sin(position.y * 1.5 + uTime * 6.0 + uTreble * 12.0) * uTreble * 4.0;
    
    // Add spiral motion
    float spiral = sin(position.y * 0.5 + uTime * 2.0) * cos(uTime * 1.5);
    
    vec3 displaced = position;
    
    // DRAMATIC displacement
    displaced.x += (freq1 + freq2 * 0.7 + spiral * 3.0) * (1.0 + uEnergy * 2.0);
    displaced.z += (freq2 + freq3 * 0.7 - spiral * 2.0) * (1.0 + uEnergy * 2.0);
    
    // Powerful noise for organic chaos
    float noise1 = snoise(position * 0.2 + vec3(uTime * 0.8, 0.0, 0.0));
    float noise2 = snoise(position * 0.4 + vec3(0.0, uTime * 1.2, 0.0));
    displaced += normal * (noise1 + noise2) * uEnergy * 5.0;
    
    // Pulsing scale
    float pulse = 1.0 + sin(uTime * 4.0 + uBass * 10.0) * uEnergy * 0.5;
    displaced *= pulse;
    
    vDisplacement = length(displaced - position);
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const stringFragmentShader = `
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  uniform float uTime;
  uniform float uEnergy;
  
  varying vec3 vPosition;
  varying float vDisplacement;
  varying vec3 vNormal;
  
  void main() {
    // VIBRANT, SATURATED colors
    vec3 bassColor = vec3(1.0, 0.1, 0.5);      // Hot pink/magenta
    vec3 midColor = vec3(0.0, 1.0, 0.8);       // Bright cyan
    vec3 trebleColor = vec3(0.3, 0.5, 1.0);    // Electric blue
    
    // Mix based on frequency dominance
    float total = uBass + uMid + uTreble + 0.001;
    vec3 color = (bassColor * uBass + midColor * uMid + trebleColor * uTreble) / total;
    
    // MASSIVE glow based on displacement
    float glow = vDisplacement * 2.0 + uEnergy * 3.0;
    color += vec3(glow * 0.5);
    
    // Pulsing intensity
    float pulse = sin(uTime * 3.0) * 0.3 + 1.2;
    color *= pulse;
    
    // Edge glow effect
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
    color += fresnel * vec3(0.5, 1.0, 1.0) * uEnergy * 2.0;
    
    // Ensure minimum brightness
    color = max(color, vec3(0.3));
    
    gl_FragColor = vec4(color, 0.95);
  }
`;

function StringTheory({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const stringsRef = useRef<THREE.InstancedMesh>(null);
    const materialRef = useRef<THREE.ShaderMaterial>(null);

    const stringCount = 150; // More strings!
    const segmentsPerString = 300; // More segments for smoother curves!

    const geometry = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const points = [];
        const normals = [];

        for (let i = 0; i <= segmentsPerString; i++) {
            const y = (i / segmentsPerString) * 30 - 15; // Taller strings
            points.push(0, y, 0);
            normals.push(1, 0, 0);
        }

        geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));

        return geo;
    }, []);

    const material = useMemo(() => {
        return new THREE.ShaderMaterial({
            vertexShader: stringVertexShader,
            fragmentShader: stringFragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uEnergy: { value: 0.5 }, // Start with some energy
                uBass: { value: 0.3 },
                uMid: { value: 0.3 },
                uTreble: { value: 0.3 }
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            depthWrite: false
        });
    }, []);

    useMemo(() => {
        if (!stringsRef.current) return;

        const dummy = new THREE.Object3D();
        const radius = 12;

        for (let i = 0; i < stringCount; i++) {
            const angle = (i / stringCount) * Math.PI * 2;
            const radiusVariation = radius + Math.sin(i * 0.5) * 3;

            dummy.position.set(
                Math.cos(angle) * radiusVariation,
                0,
                Math.sin(angle) * radiusVariation
            );
            dummy.rotation.y = angle;
            dummy.updateMatrix();
            stringsRef.current.setMatrixAt(i, dummy.matrix);
        }

        stringsRef.current.instanceMatrix.needsUpdate = true;
    }, []);

    useFrame((state) => {
        if (!materialRef.current) return;

        const features = audioFeatures || {
            lowFrequency: 0.3,
            midFrequency: 0.3,
            highFrequency: 0.3,
            energy: 0.5
        };

        // Ensure minimum values for constant movement
        const bass = Math.max(features.lowFrequency, 0.2);
        const mid = Math.max(features.midFrequency, 0.2);
        const treble = Math.max(features.highFrequency, 0.2);
        const energy = Math.max(features.energy, 0.3);

        materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
        materialRef.current.uniforms.uEnergy.value = energy;
        materialRef.current.uniforms.uBass.value = bass;
        materialRef.current.uniforms.uMid.value = mid;
        materialRef.current.uniforms.uTreble.value = treble;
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

// Enhanced cosmic dust
function CosmicDust({ audioFeatures }: { audioFeatures: AudioFeatures | null }) {
    const particlesRef = useRef<THREE.Points>(null);
    const particleCount = 10000; // Double the particles!

    const geometry = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 150;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 150;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 150;

            // Colorful particles
            colors[i * 3] = Math.random();
            colors[i * 3 + 1] = Math.random() * 0.5 + 0.5;
            colors[i * 3 + 2] = Math.random() * 0.5 + 0.5;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geo;
    }, []);

    useFrame((state) => {
        if (!particlesRef.current) return;

        const time = state.clock.elapsedTime;
        const energy = audioFeatures?.energy || 0.3;

        particlesRef.current.rotation.y = time * 0.1;
        particlesRef.current.rotation.x = time * 0.05;

        const scale = 1 + energy * 0.8;
        particlesRef.current.scale.setScalar(scale);
    });

    return (
        <points ref={particlesRef}>
            <primitive object={geometry} attach="geometry" />
            <pointsMaterial
                size={0.4}
                vertexColors
                transparent
                opacity={0.8}
                sizeAttenuation
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

export default function StringTheoryScene({ audioFeatures }: StringTheorySceneProps) {
    return (
        <div className="w-full h-full">
            <Canvas gl={{ antialias: true, alpha: false }}>
                <color attach="background" args={['#000000']} />

                <PerspectiveCamera makeDefault position={[0, 0, 35]} fov={75} />
                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={15}
                    maxDistance={80}
                    autoRotate
                    autoRotateSpeed={1.0}
                />

                {/* Dramatic lighting */}
                <ambientLight intensity={0.4} />
                <pointLight position={[0, 0, 0]} intensity={2} color="#00ffff" />
                <pointLight position={[20, 10, 10]} intensity={1.5} color="#ff00ff" />
                <pointLight position={[-20, -10, -10]} intensity={1.5} color="#00ff88" />

                {/* String Theory Visualization */}
                <StringTheory audioFeatures={audioFeatures} />

                {/* Enhanced cosmic dust */}
                <CosmicDust audioFeatures={audioFeatures} />
            </Canvas>
        </div>
    );
}
