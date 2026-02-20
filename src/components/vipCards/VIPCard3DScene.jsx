import React, { useRef, useState, useMemo, Suspense, useEffect } from 'react';

import { Canvas, useFrame, useThree } from '@react-three/fiber';

import {

    useTexture,

    Environment,

    PerspectiveCamera,

    ContactShadows,

    Float,

    Text,

    Decal,

    OrbitControls,

    MeshReflectorMaterial,

    Stars,

    Sparkles

} from '@react-three/drei';

import * as THREE from 'three';



// Enhanced Logo Decal with embossing effect

const LogoDecal = ({ url, scale = 0.4, position = [1.2, 0.6, 0.07], rotation = [0, 0, 0] }) => {

    const texture = useTexture(url);

    const meshRef = useRef();



    useFrame((state) => {

        if (meshRef.current) {

            // Subtle pulsing animation for logo

            meshRef.current.scale.x = scale * (1 + Math.sin(state.clock.elapsedTime * 2) * 0.05);

            meshRef.current.scale.y = scale * (1 + Math.sin(state.clock.elapsedTime * 2) * 0.05);

        }

    });



    return (

        <Decal

            ref={meshRef}

            position={position}

            rotation={rotation}

            scale={[scale, scale, 1]}

            map={texture}

        >

            <meshStandardMaterial

                map={texture}

                emissive="#ffffff"

                emissiveIntensity={0.3}

                metalness={0.9}

                roughness={0.1}

            />

        </Decal>

    );

};



// Cinematic Lighting System

const CinematicLights = ({ cardPosition }) => {

    const pointLightRef = useRef();

    const spotLightRef = useRef();



    useFrame((state) => {

        if (pointLightRef.current) {

            // Animated point light orbiting the card

            const time = state.clock.elapsedTime;

            pointLightRef.current.position.x = Math.sin(time * 0.5) * 4;

            pointLightRef.current.position.z = Math.cos(time * 0.5) * 4;

            pointLightRef.current.intensity = 0.8 + Math.sin(time * 2) * 0.2;

        }



        if (spotLightRef.current) {

            // Pulsing spotlight intensity

            const time = state.clock.elapsedTime;

            spotLightRef.current.intensity = 1.5 + Math.sin(time * 1.5) * 0.5;

        }

    });



    return (

        <>

            {/* Main Key Light */}

            <spotLight

                ref={spotLightRef}

                position={[5, 5, 5]}

                angle={0.3}

                penumbra={1}

                intensity={1.5}

                castShadow

                shadow-mapSize={[2048, 2048]}

                color="#4f46e5"

            />



            {/* Rim Light */}

            <spotLight

                position={[-5, 3, -5]}

                angle={0.2}

                penumbra={1}

                intensity={0.8}

                color="#ec4899"

            />



            {/* Accent Lights */}

            <pointLight

                ref={pointLightRef}

                position={[3, 2, 3]}

                intensity={0.8}

                color="#00ffff"

                distance={10}

                decay={2}

            />



            <pointLight

                position={[-3, 1, 2]}

                intensity={0.5}

                color="#ff00ff"

                distance={8}

            />



            {/* Ambient with subtle color */}

            <ambientLight

                intensity={0.4}

                color="#333366"

            />



            {/* Moving Light Sweep */}

            <MovingLightSweep />

        </>

    );

};



// Animated light sweep across card

const MovingLightSweep = () => {

    const meshRef = useRef();



    useFrame((state) => {

        if (meshRef.current) {

            meshRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.3) * 8;

            meshRef.current.position.z = Math.cos(state.clock.elapsedTime * 0.3) * 8;

        }

    });



    return (

        <spotLight

            ref={meshRef}

            position={[0, 5, 5]}

            angle={0.1}

            penumbra={0.5}

            intensity={0.4}

            color="#ffffff"

            castShadow

        />

    );

};



// Floating particles effect

const FloatingParticles = ({ count = 200 }) => {

    const particlesRef = useRef();

    const positions = useMemo(() => {

        const pos = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {

            pos[i] = (Math.random() - 0.5) * 20;

            pos[i + 1] = (Math.random() - 0.5) * 20;

            pos[i + 2] = (Math.random() - 0.5) * 20;

        }

        return pos;

    }, [count]);



    useFrame((state) => {

        if (particlesRef.current) {

            particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;

            particlesRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;

        }

    });



    return (

        <points ref={particlesRef}>

            <bufferGeometry>

                <bufferAttribute

                    attach="attributes-position"

                    count={count}

                    array={positions}

                    itemSize={3}

                />

            </bufferGeometry>

            <pointsMaterial

                size={0.05}

                sizeAttenuation

                transparent

                opacity={0.6}

                color="#ffffff"

                blending={THREE.AdditiveBlending}

            />

        </points>

    );

};



// Holographic shimmer effect

const HolographicShimmer = () => {

    const meshRef = useRef();



    useFrame((state) => {

        if (meshRef.current) {

            meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;

        }

    });



    return (

        <mesh ref={meshRef} position={[0, 0, 0.06]} scale={[3.5, 2.2, 1]}>

            <planeGeometry args={[1, 1]} />

            <meshBasicMaterial

                transparent

                opacity={0.05}

                blending={THREE.AdditiveBlending}

                color="#ffffff"

            />

        </mesh>

    );

};



// Main Card Mesh with enhanced geometry

const CardMesh = ({ data, logoUrl }) => {

    const mesh = useRef();

    const [hovered, setHovered] = useState(false);



    const geometry = useMemo(() => {

        const shape = new THREE.Shape();

        const width = 3.375;

        const height = 2.125;

        const radius = 0.15;

        const x = -width / 2;

        const y = -height / 2;



        // Create rounded rectangle shape

        shape.moveTo(x, y + radius);

        shape.lineTo(x, y + height - radius);

        shape.quadraticCurveTo(x, y + height, x + radius, y + height);

        shape.lineTo(x + width - radius, y + height);

        shape.quadraticCurveTo(x + width, y + height, x + width, y + height - radius);

        shape.lineTo(x + width, y + radius);

        shape.quadraticCurveTo(x + width, y, x + width - radius, y);

        shape.lineTo(x + radius, y);

        shape.quadraticCurveTo(x, y, x, y + radius);



        // Enhanced extrude settings for better bevel

        const extrudeSettings = {

            steps: 1,

            depth: 0.08, // Increased thickness

            bevelEnabled: true,

            bevelThickness: 0.04,

            bevelSize: 0.04,

            bevelSegments: 12,

            bevelOffset: 0,

            bevelSegments: 12

        };



        return new THREE.ExtrudeGeometry(shape, extrudeSettings);

    }, []);



    // Create gradient texture with stable dependencies

    const gradientTexture = useMemo(() => {

        if (typeof document === 'undefined') return null;



        const canvas = document.createElement('canvas');

        canvas.width = 256;

        canvas.height = 256;

        const ctx = canvas.getContext('2d');



        const gStart = new THREE.Color(data.appearance.gradientStart || '#4f46e5');

        const gEnd = new THREE.Color(data.appearance.gradientEnd || '#ec4899');



        const angle = ((data.appearance?.gradientAngle || 135) - 90) * (Math.PI / 180);

        const x1 = 128 + 128 * Math.cos(angle + Math.PI);

        const y1 = 128 + 128 * Math.sin(angle + Math.PI);

        const x2 = 128 + 128 * Math.cos(angle);

        const y2 = 128 + 128 * Math.sin(angle);



        const gradient = ctx.createLinearGradient(x1, y1, x2, y2);

        gradient.addColorStop(0, gStart.getStyle());

        gradient.addColorStop(1, gEnd.getStyle());



        ctx.fillStyle = gradient;

        ctx.fillRect(0, 0, 256, 256);



        const tex = new THREE.CanvasTexture(canvas);

        tex.needsUpdate = true;

        return tex;

    }, [data.appearance?.gradientStart, data.appearance?.gradientEnd, data.appearance?.gradientAngle]);



    useFrame((state) => {

        if (mesh.current) {

            // Idle floating animation

            mesh.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;

            mesh.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.02;



            // Hover enhancement

            if (hovered) {

                mesh.current.rotation.x = THREE.MathUtils.lerp(

                    mesh.current.rotation.x,

                    Math.sin(state.clock.elapsedTime) * 0.1,

                    0.1

                );

            }

        }

    });



    return (

        <group ref={mesh}>

            {/* Main Card Body */}

            <mesh

                geometry={geometry}

                castShadow

                receiveShadow

                onPointerOver={() => setHovered(true)}

                onPointerOut={() => setHovered(false)}

            >

                <meshPhysicalMaterial

                    map={gradientTexture}

                    roughness={data.appearance.roughness || 0.15}

                    metalness={data.appearance.metalness || 0.85}

                    clearcoat={1}

                    clearcoatRoughness={0.1}

                    reflectivity={1}

                    transmission={0.2}

                    thickness={0.5}

                    envMapIntensity={1.5}

                />



                {/* Logo - Now correctly placed as a child of the mesh for Decal component */}

                {logoUrl && (

                    <Suspense fallback={null}>

                        <LogoDecal

                            url={logoUrl}

                            scale={data.appearance.logoScale || 0.4}

                            position={data.appearance.logoPosition || [1.2, 0.6, 0.07]}

                        />

                    </Suspense>

                )}

            </mesh>



            {/* Metallic Edge */}

            <mesh geometry={geometry} position={[0, 0, 0.041]}>

                <meshPhysicalMaterial

                    metalness={1}

                    roughness={0.1}

                    color="#ffffff"

                    emissive="#ffffff"

                    emissiveIntensity={0.2}

                />

            </mesh>



            {/* Brand Name - 3D Text */}

            <Text

                position={[-1.2, 0.6, 0.045]}

                fontSize={0.18}

                color="#ffffff"

                anchorX="left"

                anchorY="middle"

                bevelEnabled

                bevelThickness={0.01}

                bevelSize={0.005}

                bevelSegments={3}

            >

                {data.appearance.brandName || 'VIP MEMBER'}

                <meshPhysicalMaterial

                    metalness={0.9}

                    roughness={0.1}

                    color="#ffffff"

                    emissive="#4f46e5"

                    emissiveIntensity={0.3}

                />

            </Text>



            {/* Card Holder Name - Engraved Effect */}

            <Text

                position={[-1.2, -0.6, 0.045]}

                fontSize={0.14}

                color="#ffffff"

                anchorX="left"

                anchorY="middle"

                bevelEnabled

                bevelThickness={0.008}

                bevelSize={0.004}

                bevelSegments={2}

            >

                {data.appearance.cardHolderName || 'YOUR NAME'}

                <meshPhysicalMaterial

                    metalness={0.8}

                    roughness={0.2}

                    color="#ffffff"

                />

            </Text>



            {/* Card Number - Glowing */}

            <Text

                position={[0, 0, 0.045]}

                fontSize={0.16}

                color="#ffffff"

                letterSpacing={0.12}

                anchorX="center"

                anchorY="middle"

            >

                {data.cardNumber ? data.cardNumber.match(/.{1,4}/g)?.join(' ') : '**** **** **** 8888'}

                <meshStandardMaterial

                    color="#ffffff"

                    emissive="#ffffff"

                    emissiveIntensity={0.3}

                />

            </Text>



            {/* Expiry Date */}

            <Text

                position={[1.2, -0.6, 0.045]}

                fontSize={0.12}

                color="#ffffff"

                anchorX="right"

                anchorY="middle"

                letterSpacing={0.1}

            >

                {data.expiryDate || 'MM/YY'}

                <meshStandardMaterial

                    color="#ffffff"

                    emissive="#ffffff"

                    emissiveIntensity={0.3}

                />

            </Text>







            {/* Holographic Effect Overlay */}

            <HolographicShimmer />

        </group>

    );

};



// Background environment

const SceneEnvironment = ({ isMobile }) => {

    return (

        <>

            <Environment preset="studio" />

            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade />

            <Sparkles count={100} scale={10} size={1} speed={0.3} />



            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow={!isMobile}>

                <planeGeometry args={[20, 20]} />

                <MeshReflectorMaterial

                    blur={[300, 100]}

                    resolution={isMobile ? 256 : 1024}

                    mixBlur={1}

                    mixStrength={40}

                    depthScale={1.2}

                    minDepthThreshold={0.4}

                    maxDepthThreshold={1.4}

                    color="#202020"

                    metalness={0.8}

                    roughness={1}

                />

            </mesh>

        </>

    );

};



const VIPCard3DScene = ({ cardData, logoUrl, onCardRotate }) => {

    const [autoRotate, setAutoRotate] = useState(true);

    const isMobile = useMemo(() => typeof window !== 'undefined' && window.innerWidth < 768, []);



    return (

        <div className="w-full h-full" style={{ minHeight: isMobile ? '400px' : '600px', background: 'radial-gradient(ellipse at center, #0a0a0a 0%, #000000 100%)' }}>

            <Canvas

                shadows={!isMobile}

                dpr={isMobile ? [1, 1.5] : [1, 2]}

                camera={{ position: [0, 0, isMobile ? 10 : 8], fov: 45 }}

                gl={{

                    antialias: true,

                    alpha: true,

                    powerPreference: "high-performance"

                }}

            >

                <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={45} />



                <CinematicLights />

                <SceneEnvironment isMobile={isMobile} />



                {/* Floating particles in background */}

                <FloatingParticles count={300} />



                {/* Main Card with enhanced float animation */}

                <Float

                    speed={3}

                    rotationIntensity={0.8}

                    floatIntensity={1}

                    floatingRange={[-0.1, 0.1]}

                >

                    <CardMesh data={cardData} logoUrl={logoUrl} />

                </Float>



                {/* Enhanced Contact Shadows */}

                <ContactShadows

                    position={[0, -1.8, 0]}

                    opacity={0.8}

                    scale={12}

                    blur={isMobile ? 2 : 3}

                    far={6}

                    resolution={isMobile ? 256 : 1024}

                    color="#000000"

                />



                {/* Orbit Controls with enhanced feel */}


                <OrbitControls
                    enableZoom={true}
                    enablePan={false}
                    minPolarAngle={Math.PI / 6}
                    maxPolarAngle={Math.PI / 1.5}
                    minDistance={5}
                    maxDistance={15}
                    autoRotate={autoRotate}
                    autoRotateSpeed={2}
                    enableDamping
                    dampingFactor={0.05}
                    onStart={() => setAutoRotate(false)}
                />
            </Canvas>

            {/* UI Overlay Controls */}
            <div className="absolute bottom-4 left-4 flex gap-2">
                <button
                    onClick={() => setAutoRotate(!autoRotate)}
                    className="px-4 py-2 bg-black/50 backdrop-blur-sm rounded-lg text-white border border-white/20 hover:bg-white/10 transition-colors"
                >
                    {autoRotate ? 'Pause Rotation' : 'Auto Rotate'}
                </button>

                <div className="px-4 py-2 bg-black/50 backdrop-blur-sm rounded-lg text-white/70 text-sm border border-white/20">

                    Drag to rotate • Scroll to zoom

                </div>

            </div>

        </div >

    );

};



export default VIPCard3DScene;