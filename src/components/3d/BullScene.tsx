"use client";

import { Environment, Float, Lightformer, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { earGeometry, eyeGeometry, foreheadGeometry, headGeometry, hornGeometry, muzzleGeometry } from "./bullGeometry";

export interface BullSceneProps {
  /** Опциональный путь к кастомной .glb модели (например, /models/bull.glb). */
  modelUrl?: string;
  reducedMotion?: boolean;
}

interface InputState {
  x: number;
  y: number;
  scroll: number;
}

function useInput(): React.RefObject<InputState> {
  const input = useRef<InputState>({ x: 0, y: 0, scroll: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      input.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      input.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      input.current.x = THREE.MathUtils.clamp(e.gamma / 30, -1, 1);
      input.current.y = THREE.MathUtils.clamp((e.beta - 45) / 30, -1, 1);
    };
    const onScroll = () => {
      input.current.scroll = Math.min(1.5, window.scrollY / window.innerHeight);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onOrient, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onOrient);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return input;
}

function ProceduralBull() {
  const geo = useMemo(
    () => ({
      head: headGeometry(),
      forehead: foreheadGeometry(),
      muzzle: muzzleGeometry(),
      hornR: hornGeometry(1),
      hornL: hornGeometry(-1),
      earR: earGeometry(1),
      earL: earGeometry(-1),
      eyeR: eyeGeometry(1),
      eyeL: eyeGeometry(-1),
    }),
    [],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  return (
    <group>
      {/* Тёмный металл / карбон */}
      <mesh geometry={geo.head}>
        <meshStandardMaterial color="#141816" metalness={0.7} roughness={0.25} flatShading />
      </mesh>
      <mesh geometry={geo.forehead} position={[0, 0.05, 0.33]}>
        <meshStandardMaterial color="#c9beac" metalness={0.85} roughness={0.3} flatShading />
      </mesh>
      <mesh geometry={geo.muzzle} position={[0, 0, 0.3]}>
        <meshStandardMaterial color="#1d2420" metalness={0.6} roughness={0.35} flatShading />
      </mesh>
      {/* Рога — тёплый песок */}
      <mesh geometry={geo.hornR}>
        <meshStandardMaterial color="#ddd4c5" metalness={0.8} roughness={0.28} flatShading />
      </mesh>
      <mesh geometry={geo.hornL}>
        <meshStandardMaterial color="#ddd4c5" metalness={0.8} roughness={0.28} flatShading />
      </mesh>
      {/* Уши — хакки */}
      <mesh geometry={geo.earR}>
        <meshStandardMaterial color="#737a63" metalness={0.6} roughness={0.35} flatShading />
      </mesh>
      <mesh geometry={geo.earL}>
        <meshStandardMaterial color="#737a63" metalness={0.6} roughness={0.35} flatShading />
      </mesh>
      {/* Глаза — изумрудное свечение */}
      <mesh geometry={geo.eyeR} position={[0, 0, 0.33]}>
        <meshStandardMaterial color="#3fae7c" emissive="#3fae7c" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.eyeL} position={[0, 0, 0.33]}>
        <meshStandardMaterial color="#3fae7c" emissive="#3fae7c" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      {/* Кольцо в носу */}
      <mesh position={[0, -1.32, 0.42]} rotation={[0.25, 0, 0]}>
        <torusGeometry args={[0.2, 0.045, 12, 40]} />
        <meshStandardMaterial color="#c9beac" metalness={0.95} roughness={0.18} />
      </mesh>
    </group>
  );
}

function GlbBull({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

function Rig({ input, children, reducedMotion }: { input: React.RefObject<InputState>; children: React.ReactNode; reducedMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const { x, y, scroll } = input.current;
    const k = 1 - Math.exp(-delta * 4);
    const idle = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.4) * 0.12;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, x * 0.55 + idle + scroll * 0.9, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, y * 0.3 - scroll * 0.25, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, scroll * 0.8, k);
  });
  return <group ref={ref}>{children}</group>;
}

export default function BullScene({ modelUrl, reducedMotion = false }: BullSceneProps) {
  const input = useInput();
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.1, 7.2], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} color="#f8f1e4" />
        {/* Контровой изумрудный rim-свет */}
        <directionalLight position={[-4, 2, -5]} intensity={6} color="#2f7a58" />
        <pointLight position={[0, -1, -3]} intensity={18} color="#234f3c" distance={10} />
        <spotLight position={[4, -2, -3]} intensity={30} angle={0.6} penumbra={1} color="#3a8c66" />
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={2.2} color="#ddd4c5" position={[0, 4, 4]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={3} color="#234f3c" position={[-5, 0, -2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
          <Lightformer form="ring" intensity={1.4} color="#c9beac" position={[4, 1, 2]} scale={2} />
        </Environment>
        <Rig input={input} reducedMotion={reducedMotion}>
          <Float speed={reducedMotion ? 0 : 1.6} rotationIntensity={reducedMotion ? 0 : 0.25} floatIntensity={reducedMotion ? 0 : 0.6}>
            <group scale={1.05} position={[0, 0.15, 0]}>
              {modelUrl ? (
                <Suspense fallback={<ProceduralBull />}>
                  <GlbBull url={modelUrl} />
                </Suspense>
              ) : (
                <ProceduralBull />
              )}
            </group>
          </Float>
        </Rig>
      </Canvas>
    </div>
  );
}
