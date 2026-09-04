import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
    Stars,
    Float,
    MeshDistortMaterial,
    Sphere,
    Ring,
    OrbitControls,
} from "@react-three/drei";

/* Two thin rotating rings around the orb - like a zodiac belt */
function ZodiacRings() {
    return (
        <group rotation={[Math.PI / 2.4, 0, 0]}>
            <Ring args={[2.3, 2.42, 80]}>
                <meshStandardMaterial
                    color="#F5B942"
                    emissive="#F5B942"
                    emissiveIntensity={0.5}
                    side={2}
                    transparent
                    opacity={0.85}
                />
            </Ring>

            <Ring args={[2.65, 2.72, 80]}>
                <meshStandardMaterial
                    color="#C4B5E0"
                    emissive="#C4B5E0"
                    emissiveIntensity={0.25}
                    side={2}
                    transparent
                    opacity={0.5}
                />
            </Ring>
        </group>
    );
}

/* Central glowing, slowly distorting orb - the "planet" */
function CosmicOrb() {
    return (
        <Float speed={1.3} rotationIntensity={0.55} floatIntensity={1.1}>
            <Sphere args={[1.5, 64, 64]}>
                <MeshDistortMaterial
                    color="#4C1D95"
                    distort={0.32}
                    speed={1.4}
                    roughness={0.15}
                    metalness={0.65}
                    emissive="#7C3AED"
                    emissiveIntensity={0.18}
                />
            </Sphere>
            <ZodiacRings />
        </Float>
    );
}

export default function CosmicHero3D() {
    return (
        <div className="w-full h-[380px] sm:h-[440px] md:h-[500px]">
            <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>
                <Suspense fallback={null}>
                    <ambientLight intensity={0.45} />
                    <pointLight position={[5, 5, 5]} intensity={1.3} color="#F5B942" />
                    <pointLight position={[-5, -3, -5]} intensity={0.7} color="#7C3AED" />

                    <Stars
                        radius={55}
                        depth={40}
                        count={2200}
                        factor={3}
                        fade
                        speed={1}
                    />

                    <CosmicOrb />

                    <OrbitControls
                        enableZoom={false}
                        enablePan={false}
                        autoRotate
                        autoRotateSpeed={1.1}
                        maxPolarAngle={Math.PI / 1.6}
                        minPolarAngle={Math.PI / 3}
                    />
                </Suspense>
            </Canvas>
        </div>
    );
}