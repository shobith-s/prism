audioFeatures,
    compactification,
    rotation,
    onUnfold,
    onPositionsUpdate
}: {
    stringData: StringProperties;
    audioFeatures: AudioFeatures | null;
    compactification: CompactificationState;
    rotation: RotationState11D;
    onUnfold ?: (position: THREE.Vector3, dimension: number) => void;
    onPositionsUpdate ?: (stringId: number, positions: THREE.Vector3[]) => void;
}) {
    const lineRef = useRef<THREE.Line>(null);
    const segmentCount = 80;
    const wasUnfolded = useRef(false);

    const { geometry, color } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array((segmentCount + 1) * 3);
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const color = new THREE.Color(`hsl(${stringData.hue}, 90%, 50%)`);

        return { geometry: geo, color };
    }, [stringData.hue, segmentCount]);

    useFrame((state) => {
        if (!lineRef.current) return;

        const time = state.clock.elapsedTime;
        const positions = lineRef.current.geometry.attributes.position;

        // Check for unfold event
        if (stringData.amplitude > 0.7 && !wasUnfolded.current && onUnfold) {
            const centerPos = new THREE.Vector3(0, 0, 0);
            onUnfold(centerPos, 4);
            wasUnfolded.current = true;
        } else if (stringData.amplitude < 0.3) {
            wasUnfolded.current = false;
        }

        const newPositions: THREE.Vector3[] = [];

        // Calculate 11D positions and project to 3D
        for (let i = 0; i <= segmentCount; i++) {
            const t = i / segmentCount;

            const pos11D = calculate11DPosition(
                t,
                time,
                stringData.amplitude,
                stringData.phase,
                stringData.frequency,
                stringData.length,
                compactification
            );

            const rotated = rotate11D(pos11D, rotation);
            const pos3D = project11DTo3D(rotated);

            positions.setXYZ(i, pos3D.x, pos3D.y, pos3D.z);
            newPositions.push(new THREE.Vector3(pos3D.x, pos3D.y, pos3D.z));
        }

        positions.needsUpdate = true;

        if (onPositionsUpdate) {
            onPositionsUpdate(stringData.id, newPositions);
            const [strings, setStrings] = useState<StringProperties[]>([]);
            const [compactification, setCompactification] = useState<CompactificationState>(createCompactificationState());
            const [rotation, setRotation] = useState<RotationState11D>(createRotationState());
            const [unfoldEvents, setUnfoldEvents] = useState<Array<{ position: THREE.Vector3; dimension: number; id: number }>>([]);
            const [shouldShake, setShouldShake] = useState(false);
            const [shouldFlash, setShouldFlash] = useState(false);
            const [harmonicPairs, setHarmonicPairs] = useState<HarmonicPair[]>([]);
            const stringPositionsRef = useRef<Map<number, THREE.Vector3[]>>(new Map());

            useCameraShake({ intensity: 10, duration: 0.3, active: shouldShake });

            useEffect(() => {
                const initialStrings = generateStrings(120);
                setStrings(initialStrings);

                const pairs = findHarmonicPairs(initialStrings, 200);
                setHarmonicPairs(pairs);
                console.log(`Found ${pairs.length} harmonic pairs`);
            }, []);

            const handleUnfold = (position: THREE.Vector3, dimension: number) => {
                const id = Date.now() + Math.random();
                setUnfoldEvents(prev => [...prev, { position, dimension, id }]);
                setShouldShake(true);
                setShouldFlash(true);

                setTimeout(() => {
                    setShouldShake(false);
                    setShouldFlash(false);
                }, 50);
            };

            const handleUnfoldComplete = (id: number) => {
                setUnfoldEvents(prev => prev.filter(event => event.id !== id));
            };

            const updateStringPositions = (stringId: number, positions: THREE.Vector3[]) => {
                stringPositionsRef.current.set(stringId, positions);
            };

            useFrame((state, delta) => {
                if (!audioFeatures || strings.length === 0) return;

                // Use audio features directly - map to frequency bands
                const updatedStrings = strings.map((string, i) => {
                    const normalizedIndex = i / strings.length;

                    let amplitude = 0;
                    if (normalizedIndex < 0.33) {
                        amplitude = audioFeatures.lowFrequency;
                    } else if (normalizedIndex < 0.66) {
                        amplitude = audioFeatures.midFrequency;
                    } else {
                        amplitude = audioFeatures.highFrequency;
                    }

                    // Blend with energy
                    amplitude = amplitude * 0.7 + audioFeatures.energy * 0.3;

                    // Add variation
                    amplitude = amplitude * (0.8 + Math.random() * 0.4);

                    string.amplitude = amplitude;
                    string.phase = (string.phase + delta * string.frequency * 0.001) % (Math.PI * 2);

                    for (let d = 4; d <= 10; d++) {
                        updateCompactification(compactification, string.amplitude, d);
                    }

                    return string;
                });

                setStrings(updatedStrings);

                const newRotation = updateRotationState(
                    rotation,
                    audioFeatures.midFrequency,
                    delta
                );
                setRotation(newRotation);
            });

            return (
                <>
                    <ambientLight intensity={0.3} />
                    <pointLight position={[200, 200, 200]} intensity={2} color="#00ffff" />
                    <pointLight position={[-200, -200, -200]} intensity={2} color="#ff00ff" />

                    <ScreenFlash active={shouldFlash} duration={0.1} />

                    {strings.map((string) => (
                        <MTheoryString
                            key={string.id}
                            stringData={string}
                            audioFeatures={audioFeatures}
                            compactification={compactification}
                            rotation={rotation}
                            onUnfold={handleUnfold}
                            onPositionsUpdate={updateStringPositions}
                        />
                    ))}

                    {harmonicPairs.map((pair, i) => {
                        const pos1 = stringPositionsRef.current.get(pair.string1.id);
                        const pos2 = stringPositionsRef.current.get(pair.string2.id);

                        if (!pos1 || !pos2) return null;
                        if (pair.string1.amplitude < 0.3 || pair.string2.amplitude < 0.3) return null;

                        if (pair.strength > 0.7) {
                            return (
                                <BraidedConnection
                                    key={`harmonic-${i}`}
                                    pair={pair}
                                    positions1={pos1}
                                    positions2={pos2}
                                />
                            );
                        } else {
                            return (
                                <HarmonicConnection
                                    key={`harmonic-${i}`}
                                    pair={pair}
                                    positions1={pos1}
                                    positions2={pos2}
                                />
                            );
                        }
                    })}

                    {unfoldEvents.map((event) => (
                        <UnfoldBurst
                            key={event.id}
                            position={event.position}
                            dimensionColor={getDimensionColor(event.dimension)}
                            active={true}
                            onComplete={() => handleUnfoldComplete(event.id)}
                        />
                    ))}

                    <gridHelper args={[500, 50, '#00ffaa', '#003333']} position={[0, -200, 0]} />
    const wasUnfolded = useRef(false);

    const { geometry, color } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array((segmentCount + 1) * 3);
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const color = new THREE.Color(`hsl(${stringData.hue}, 90%, 50%)`);

        return { geometry: geo, color };
    }, [stringData.hue, segmentCount]);

    useFrame((state) => {
        if (!lineRef.current) return;

        const time = state.clock.elapsedTime;
        const positions = lineRef.current.geometry.attributes.position;

        // Check for unfold event
        if (stringData.amplitude > 0.7 && !wasUnfolded.current && onUnfold) {
            const centerPos = new THREE.Vector3(0, 0, 0);
            onUnfold(centerPos, 4);
            wasUnfolded.current = true;
        } else if (stringData.amplitude < 0.3) {
            wasUnfolded.current = false;
        }

        const newPositions: THREE.Vector3[] = [];

        // Calculate 11D positions and project to 3D
        for (let i = 0; i <= segmentCount; i++) {
            const t = i / segmentCount;

            const pos11D = calculate11DPosition(
                t,
                time,
                stringData.amplitude,
                stringData.phase,
                stringData.frequency,
                stringData.length,
                compactification
            );

            const rotated = rotate11D(pos11D, rotation);
            const pos3D = project11DTo3D(rotated);

            positions.setXYZ(i, pos3D.x, pos3D.y, pos3D.z);
            newPositions.push(new THREE.Vector3(pos3D.x, pos3D.y, pos3D.z));
        }

        positions.needsUpdate = true;

        if (onPositionsUpdate) {
            onPositionsUpdate(stringData.id, newPositions);
            const [strings, setStrings] = useState<StringProperties[]>([]);
            const [compactification, setCompactification] = useState<CompactificationState>(createCompactificationState());
            const [rotation, setRotation] = useState<RotationState11D>(createRotationState());
            const [unfoldEvents, setUnfoldEvents] = useState<Array<{ position: THREE.Vector3; dimension: number; id: number }>>([]);
            const [shouldShake, setShouldShake] = useState(false);
            const [shouldFlash, setShouldFlash] = useState(false);
            const [harmonicPairs, setHarmonicPairs] = useState<HarmonicPair[]>([]);
            const stringPositionsRef = useRef<Map<number, THREE.Vector3[]>>(new Map());

            useCameraShake({ intensity: 10, duration: 0.3, active: shouldShake });

            useEffect(() => {
                const initialStrings = generateStrings(120);
                setStrings(initialStrings);

                const pairs = findHarmonicPairs(initialStrings, 200);
                setHarmonicPairs(pairs);
                console.log(`Found ${pairs.length} harmonic pairs`);
            }, []);

            const handleUnfold = (position: THREE.Vector3, dimension: number) => {
                const id = Date.now() + Math.random();
                setUnfoldEvents(prev => [...prev, { position, dimension, id }]);
                setShouldShake(true);
                setShouldFlash(true);

                setTimeout(() => {
                    setShouldShake(false);
                    setShouldFlash(false);
                }, 50);
            };

            const handleUnfoldComplete = (id: number) => {
                setUnfoldEvents(prev => prev.filter(event => event.id !== id));
            };

            const updateStringPositions = (stringId: number, positions: THREE.Vector3[]) => {
                stringPositionsRef.current.set(stringId, positions);
            };

            useFrame((state, delta) => {
                if (!audioFeatures || strings.length === 0) return;

                // Use audio features directly - map to frequency bands
                const updatedStrings = strings.map((string, i) => {
                    const normalizedIndex = i / strings.length;

                    let amplitude = 0;
                    if (normalizedIndex < 0.33) {
                        amplitude = audioFeatures.lowFrequency;
                    } else if (normalizedIndex < 0.66) {
                        amplitude = audioFeatures.midFrequency;
                    } else {
                        amplitude = audioFeatures.highFrequency;
                    }

                    // Blend with energy
                    amplitude = amplitude * 0.7 + audioFeatures.energy * 0.3;

                    // Add variation
                    amplitude = amplitude * (0.8 + Math.random() * 0.4);

                    string.amplitude = amplitude;
                    string.phase = (string.phase + delta * string.frequency * 0.001) % (Math.PI * 2);

                    for (let d = 4; d <= 10; d++) {
                        updateCompactification(compactification, string.amplitude, d);
                    }

                    return string;
                });

                setStrings(updatedStrings);

                const newRotation = updateRotationState(
                    rotation,
                    audioFeatures.midFrequency,
                    delta
                );
                setRotation(newRotation);
            });

            return (
                <>
                    <ambientLight intensity={0.3} />
                    <pointLight position={[200, 200, 200]} intensity={2} color="#00ffff" />
                    <pointLight position={[-200, -200, -200]} intensity={2} color="#ff00ff" />

                    <ScreenFlash active={shouldFlash} duration={0.1} />

                    {strings.map((string) => (
                        <MTheoryString
                            key={string.id}
                            stringData={string}
                            audioFeatures={audioFeatures}
                            compactification={compactification}
                            rotation={rotation}
                            onUnfold={handleUnfold}
                            onPositionsUpdate={updateStringPositions}
                        />
                    ))}

                    {harmonicPairs.map((pair, i) => {
                        const pos1 = stringPositionsRef.current.get(pair.string1.id);
                        const pos2 = stringPositionsRef.current.get(pair.string2.id);

                        if (!pos1 || !pos2) return null;
                        if (pair.string1.amplitude < 0.3 || pair.string2.amplitude < 0.3) return null;

                        if (pair.strength > 0.7) {
                            return (
                                <BraidedConnection
                                    key={`harmonic-${i}`}
                                    pair={pair}
                                    positions1={pos1}
                                    positions2={pos2}
                                />
                            );
                        } else {
                            return (
                                <HarmonicConnection
                                    key={`harmonic-${i}`}
                                    pair={pair}
                                    positions1={pos1}
                                    positions2={pos2}
                                />
                            );
                        }
                    })}

                    {unfoldEvents.map((event) => (
                        <UnfoldBurst
                            key={event.id}
                            position={event.position}
                            dimensionColor={getDimensionColor(event.dimension)}
                            active={true}
                            onComplete={() => handleUnfoldComplete(event.id)}
                        />
                    ))}

                    <gridHelper args={[500, 50, '#00ffaa', '#003333']} position={[0, -200, 0]} />
                </>
            );
        }

        export default function StringTheoryScene({ audioFeatures }: StringTheorySceneProps) {
  // Calculate bloom intensity based on audio
  const bloomIntensity = audioFeatures ? (audioFeatures.energy * 2 + 0.5) : 1.0;
  
  return (
    <div className="w-full h-full relative">
      <Canvas gl={{ antialias: true }} style={{ background: '#000005' }}>
        <color attach="background" args={['#000005']} />
        <fog attach="fog" args={['#000005', 300, 1000]} />
        
        <PerspectiveCamera makeDefault position={[0, 0, 400]} fov={75} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={200}
          maxDistance={800}
          autoRotate
          autoRotateSpeed={0.5}
        />
        
        <MTheoryScene audioFeatures={audioFeatures} />
        
        {/* Bloom Post-Processing */}
        <EffectComposer>
          <Bloom
            intensity={bloomIntensity}
            luminanceThreshold={0.2}
            luminanceSmoothing={0.9}
            height={300}
          />
        </EffectComposer>
      </Canvas>
      
      {audioFeatures && (
        <div className="absolute top-4 left-4 bg-black/90 p-4 rounded-lg text-white font-mono text-sm border border-emerald-500/30">
          <div className="text-lg font-bold mb-2">M-Theory String Visualization</div>
          <div className="space-y-1 text-xs">
            <div>120 Strings (20Hz - 20kHz)</div>
            <div>11 Dimensions (3 spatial + 7 compactified + time)</div>
            <div className="mt-2">
              <div>Energy: {(audioFeatures.energy * 100).toFixed(0)}%</div>
              <div>Bass: {(audioFeatures.lowFrequency * 100).toFixed(0)}%</div>
              <div>Mid: {(audioFeatures.midFrequency * 100).toFixed(0)}%</div>
              <div>Treble: {(audioFeatures.highFrequency * 100).toFixed(0)}%</div>
            </div>
            <div className="mt-2 text-purple-400">
              <div>✨ Bloom: {(bloomIntensity * 100).toFixed(0)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
