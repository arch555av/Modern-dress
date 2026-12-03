import React, { Suspense, useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Sparkles,
  User,
  Sliders,
  Activity,
} from 'lucide-react';
import { MOCK_GARMENTS } from '../data/mockData';
import { studioToast } from '../components/ui/Toast';
import { Garment } from '../types';

export type BodyGender = 'female' | 'male';
export type MannequinFinish = 'obsidian' | 'marble' | 'bronze' | 'natural';
export type TrainingMotion = 'atelier' | 'runway' | 'spin' | 'closeup';

interface AnatomicalMannequinProps {
  gender: BodyGender;
  finish: MannequinFinish;
  garmentColor: string;
  garmentCategory: string;
  wireframe: boolean;
  motionMode: TrainingMotion;
  shoulderScale: number;
  waistScale: number;
  hipScale: number;
  heightScale: number;
}

const FINISH_MATERIALS: Record<
  MannequinFinish,
  { color: string; roughness: number; metalness: number; clearcoat?: number }
> = {
  obsidian: { color: '#16161a', roughness: 0.35, metalness: 0.25 },
  marble: { color: '#e8e8ed', roughness: 0.2, metalness: 0.05 },
  bronze: { color: '#8c6d3b', roughness: 0.25, metalness: 0.8 },
  natural: { color: '#d4a373', roughness: 0.6, metalness: 0.0 },
};

/**
 * Procedural Organic Human Mannequin.
 * Constructed from continuous Bezier spline lathe geometry and anatomical capsules.
 * Completely eliminates robotic/minecraft blockiness with silky, organic human curves
 * for both female (hourglass bust, waist, hips) and male (athletic V-taper, defined pectorals).
 */
const RealisticMannequin: React.FC<AnatomicalMannequinProps> = ({
  gender,
  finish,
  garmentColor,
  garmentCategory,
  wireframe,
  motionMode,
  shoulderScale,
  waistScale,
  hipScale,
  heightScale,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const materialProps = FINISH_MATERIALS[finish];
  const isFemale = gender === 'female';

  // Continuous Lathe Curve for Torso (Smooth organic silhouette)
  const torsoGeometry = useMemo(() => {
    const points: THREE.Vector2[] = [];

    if (isFemale) {
      // High-precision female hourglass contour points
      points.push(new THREE.Vector2(0.055, 1.60)); // neck base
      points.push(new THREE.Vector2(0.11, 1.55));
      points.push(new THREE.Vector2(0.19 * shoulderScale, 1.50)); // clavicle
      points.push(new THREE.Vector2(0.23 * shoulderScale, 1.46)); // shoulder peak
      points.push(new THREE.Vector2(0.185, 1.41)); // underarm
      points.push(new THREE.Vector2(0.215, 1.34)); // upper bust
      points.push(new THREE.Vector2(0.235, 1.28)); // bust apex curve
      points.push(new THREE.Vector2(0.195, 1.20)); // ribcage
      points.push(new THREE.Vector2(0.16 * waistScale, 1.12)); // natural waist pinch
      points.push(new THREE.Vector2(0.145 * waistScale, 1.04)); // narrowest hourglass waist
      points.push(new THREE.Vector2(0.165 * waistScale, 0.96)); // lower waist
      points.push(new THREE.Vector2(0.21 * hipScale, 0.88)); // hip flare start
      points.push(new THREE.Vector2(0.255 * hipScale, 0.78)); // peak hip curve
      points.push(new THREE.Vector2(0.235 * hipScale, 0.70)); // gluteal taper
      points.push(new THREE.Vector2(0.17, 0.64)); // pelvis base
      points.push(new THREE.Vector2(0.01, 0.62));
    } else {
      // High-precision male athletic V-taper contour points
      points.push(new THREE.Vector2(0.075, 1.62)); // neck base
      points.push(new THREE.Vector2(0.15, 1.57));
      points.push(new THREE.Vector2(0.24 * shoulderScale, 1.52)); // broad clavicle
      points.push(new THREE.Vector2(0.29 * shoulderScale, 1.48)); // broad athletic shoulder peak
      points.push(new THREE.Vector2(0.265, 1.42)); // latissimus dorsi
      points.push(new THREE.Vector2(0.28, 1.34)); // pectoral chest span
      points.push(new THREE.Vector2(0.25, 1.25)); // lower chest
      points.push(new THREE.Vector2(0.215 * waistScale, 1.15)); // firm athletic waist
      points.push(new THREE.Vector2(0.19 * waistScale, 1.06)); // athletic waist taper
      points.push(new THREE.Vector2(0.20 * waistScale, 0.98));
      points.push(new THREE.Vector2(0.22 * hipScale, 0.88)); // athletic hip
      points.push(new THREE.Vector2(0.235 * hipScale, 0.80));
      points.push(new THREE.Vector2(0.205 * hipScale, 0.72));
      points.push(new THREE.Vector2(0.16, 0.66)); // pelvis base
      points.push(new THREE.Vector2(0.01, 0.64));
    }

    const geo = new THREE.LatheGeometry(points, 48);
    geo.computeVertexNormals();
    return geo;
  }, [isFemale, shoulderScale, waistScale, hipScale]);

  // Flowing Haute Couture Dress Skirt Geometry
  const gownSkirtGeometry = useMemo(() => {
    const points: THREE.Vector2[] = [];
    points.push(new THREE.Vector2(0.15 * waistScale, 1.02));
    points.push(new THREE.Vector2(0.21 * hipScale, 0.88));
    points.push(new THREE.Vector2(0.27 * hipScale, 0.76));
    points.push(new THREE.Vector2(0.32, 0.60));
    points.push(new THREE.Vector2(0.38, 0.40));
    points.push(new THREE.Vector2(0.44, 0.20));
    points.push(new THREE.Vector2(0.48, 0.02));
    const geo = new THREE.LatheGeometry(points, 48);
    geo.computeVertexNormals();
    return geo;
  }, [waistScale, hipScale]);

  // Dynamic Virtualize Training Motion Cycle
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!groupRef.current) return;

    if (motionMode === 'runway') {
      // Dynamic runway stride sway
      groupRef.current.position.y = Math.sin(t * 3.5) * 0.025 - 0.55;
      groupRef.current.rotation.y = Math.sin(t * 1.8) * 0.12;
      groupRef.current.rotation.z = Math.cos(t * 1.8) * 0.025;

      // Arm swing pendulum
      if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(t * 3.5) * 0.22;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.sin(t * 3.5) * 0.22;
    } else if (motionMode === 'spin') {
      // Continuous 360-degree inspection turntable
      groupRef.current.rotation.y += 0.012;
      groupRef.current.position.y = -0.55;
      if (leftArmRef.current) leftArmRef.current.rotation.x = 0;
      if (rightArmRef.current) rightArmRef.current.rotation.x = 0;
    } else {
      // Atelier Stance: Natural breathing idle motion
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.012 - 0.55;
      groupRef.current.rotation.y = 0;
      groupRef.current.rotation.z = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = 0;
      if (rightArmRef.current) rightArmRef.current.rotation.x = 0;
    }
  });

  const armSpacing = isFemale ? 0.26 * shoulderScale : 0.32 * shoulderScale;
  const legSpacing = isFemale ? 0.105 : 0.125;

  return (
    <group ref={groupRef} position={[0, -0.55, 0]} scale={[1, heightScale, 1]}>
      {/* 1. Atelier Sculpted Head with Smooth Contours */}
      <mesh position={[0, 1.82, 0]} scale={[1, 1.22, 1.05]} castShadow>
        <sphereGeometry args={[0.115, 36, 36]} />
        <meshStandardMaterial
          color={materialProps.color}
          roughness={materialProps.roughness}
          metalness={materialProps.metalness}
          wireframe={wireframe}
        />
      </mesh>

      {/* 2. Sculpted Organic Neck */}
      <mesh position={[0, 1.66, 0]} castShadow>
        <cylinderGeometry
          args={[isFemale ? 0.046 : 0.065, isFemale ? 0.058 : 0.078, 0.14, 32]}
        />
        <meshStandardMaterial
          color={materialProps.color}
          roughness={materialProps.roughness}
          metalness={materialProps.metalness}
          wireframe={wireframe}
        />
      </mesh>

      {/* 3. Single-Piece Silky Continuous Torso (Zero Minecraft Blocks!) */}
      <mesh geometry={torsoGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={
            garmentCategory === 'dresses' ||
            garmentCategory === 'outerwear' ||
            garmentCategory === 'tops' ||
            garmentCategory === 'knitwear'
              ? garmentColor
              : materialProps.color
          }
          roughness={materialProps.roughness}
          metalness={materialProps.metalness}
          wireframe={wireframe}
        />
      </mesh>

      {/* 4. Organic Bust Sculpt (Female) / Pectoral Plates (Male) */}
      {isFemale ? (
        <group position={[0, 1.30, 0.06]}>
          {/* Left Contoured Bust */}
          <mesh position={[-0.082, 0, 0]} rotation={[0.12, 0.08, -0.05]} scale={[1.1, 0.95, 1.25]} castShadow>
            <sphereGeometry args={[0.078, 32, 32]} />
            <meshStandardMaterial
              color={garmentColor}
              roughness={0.3}
              metalness={0.12}
              wireframe={wireframe}
            />
          </mesh>
          {/* Right Contoured Bust */}
          <mesh position={[0.082, 0, 0]} rotation={[0.12, -0.08, 0.05]} scale={[1.1, 0.95, 1.25]} castShadow>
            <sphereGeometry args={[0.078, 32, 32]} />
            <meshStandardMaterial
              color={garmentColor}
              roughness={0.3}
              metalness={0.12}
              wireframe={wireframe}
            />
          </mesh>
        </group>
      ) : (
        <group position={[0, 1.34, 0.08]}>
          {/* Defined Male Left Pectoral Muscle - Smooth Organic Ellipsoid (ZERO Minecraft Boxes!) */}
          <mesh position={[-0.088, 0, 0]} rotation={[0.08, 0.06, -0.04]} scale={[1.25, 0.95, 0.55]} castShadow>
            <sphereGeometry args={[0.092, 36, 36]} />
            <meshStandardMaterial
              color={
                garmentCategory === 'dresses' ||
                garmentCategory === 'outerwear' ||
                garmentCategory === 'tops' ||
                garmentCategory === 'knitwear'
                  ? garmentColor
                  : materialProps.color
              }
              roughness={0.35}
              metalness={0.15}
              wireframe={wireframe}
            />
          </mesh>
          {/* Defined Male Right Pectoral Muscle - Smooth Organic Ellipsoid */}
          <mesh position={[0.088, 0, 0]} rotation={[0.08, -0.06, 0.04]} scale={[1.25, 0.95, 0.55]} castShadow>
            <sphereGeometry args={[0.092, 36, 36]} />
            <meshStandardMaterial
              color={
                garmentCategory === 'dresses' ||
                garmentCategory === 'outerwear' ||
                garmentCategory === 'tops' ||
                garmentCategory === 'knitwear'
                  ? garmentColor
                  : materialProps.color
              }
              roughness={0.35}
              metalness={0.15}
              wireframe={wireframe}
            />
          </mesh>
        </group>
      )}

      {/* 5. Lower Draping Garment (Sweeping Haute Gown or Tailored Legs) */}
      {garmentCategory === 'dresses' ? (
        // Smooth Cascading Haute Couture Skirt
        <mesh geometry={gownSkirtGeometry} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            color={garmentColor}
            roughness={0.28}
            metalness={0.15}
            wireframe={wireframe}
          />
        </mesh>
      ) : (
        // Tailored Straight-Leg Trousers & Sculpted Feet
        <group position={[0, 0, 0]}>
          {/* Left Leg: Thigh and Calf Capsules */}
          <mesh position={[-legSpacing, 0.44, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.065 : 0.078, 0.42, 16, 28]} />
            <meshStandardMaterial
              color={garmentCategory === 'trousers' ? garmentColor : '#18181b'}
              roughness={0.45}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[-legSpacing, 0.14, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.05 : 0.062, 0.36, 16, 28]} />
            <meshStandardMaterial
              color={garmentCategory === 'trousers' ? garmentColor : '#18181b'}
              roughness={0.45}
              wireframe={wireframe}
            />
          </mesh>

          {/* Right Leg: Thigh and Calf Capsules */}
          <mesh position={[legSpacing, 0.44, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.065 : 0.078, 0.42, 16, 28]} />
            <meshStandardMaterial
              color={garmentCategory === 'trousers' ? garmentColor : '#18181b'}
              roughness={0.45}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[legSpacing, 0.14, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.05 : 0.062, 0.36, 16, 28]} />
            <meshStandardMaterial
              color={garmentCategory === 'trousers' ? garmentColor : '#18181b'}
              roughness={0.45}
              wireframe={wireframe}
            />
          </mesh>

          {/* Sculpted Editorial Mannequin Shoes (Smooth Ellipsoid Curve - NO MINECRAFT BOXES!) */}
          <mesh position={[-legSpacing, -0.04, 0.04]} scale={[0.85, 0.55, 1.65]} castShadow>
            <sphereGeometry args={[0.065, 24, 24]} />
            <meshStandardMaterial color="#09090b" roughness={0.15} metalness={0.5} />
          </mesh>
          <mesh position={[legSpacing, -0.04, 0.04]} scale={[0.85, 0.55, 1.65]} castShadow>
            <sphereGeometry args={[0.065, 24, 24]} />
            <meshStandardMaterial color="#09090b" roughness={0.15} metalness={0.5} />
          </mesh>
        </group>
      )}

      {/* 6. Sculpted Limbs with Organic Capsules & Joint Smoothing */}
      {/* Left Arm Group */}
      <group ref={leftArmRef} position={[-armSpacing, 1.48, 0]}>
        {/* Deltoid / Shoulder Cap */}
        <mesh position={[0, -0.02, 0]} scale={[1, 1.1, 1]}>
          <sphereGeometry args={[0.052, 24, 24]} />
          <meshStandardMaterial color={garmentColor} roughness={0.4} wireframe={wireframe} />
        </mesh>
        {/* Upper Arm Capsule */}
        <mesh position={[-0.03, -0.20, 0]} rotation={[0, 0, 0.12]}>
          <capsuleGeometry args={[0.038, 0.28, 12, 24]} />
          <meshStandardMaterial color={garmentColor} roughness={0.4} wireframe={wireframe} />
        </mesh>
        {/* Forearm Capsule */}
        <mesh position={[-0.08, -0.48, 0.02]} rotation={[0, 0, 0.16]}>
          <capsuleGeometry args={[0.03, 0.26, 12, 24]} />
          <meshStandardMaterial color={materialProps.color} roughness={0.45} wireframe={wireframe} />
        </mesh>
        {/* Slender Sculpted Hand */}
        <mesh position={[-0.12, -0.66, 0.03]} scale={[0.6, 1.2, 0.8]}>
          <sphereGeometry args={[0.032, 16, 16]} />
          <meshStandardMaterial color={materialProps.color} roughness={0.5} wireframe={wireframe} />
        </mesh>
      </group>

      {/* Right Arm Group */}
      <group ref={rightArmRef} position={[armSpacing, 1.48, 0]}>
        {/* Deltoid / Shoulder Cap */}
        <mesh position={[0, -0.02, 0]} scale={[1, 1.1, 1]}>
          <sphereGeometry args={[0.052, 24, 24]} />
          <meshStandardMaterial color={garmentColor} roughness={0.4} wireframe={wireframe} />
        </mesh>
        {/* Upper Arm Capsule */}
        <mesh position={[0.03, -0.20, 0]} rotation={[0, 0, -0.12]}>
          <capsuleGeometry args={[0.038, 0.28, 12, 24]} />
          <meshStandardMaterial color={garmentColor} roughness={0.4} wireframe={wireframe} />
        </mesh>
        {/* Forearm Capsule */}
        <mesh position={[0.08, -0.48, 0.02]} rotation={[0, 0, -0.16]}>
          <capsuleGeometry args={[0.03, 0.26, 12, 24]} />
          <meshStandardMaterial color={materialProps.color} roughness={0.45} wireframe={wireframe} />
        </mesh>
        {/* Slender Sculpted Hand */}
        <mesh position={[0.12, -0.66, 0.03]} scale={[0.6, 1.2, 0.8]}>
          <sphereGeometry args={[0.032, 16, 16]} />
          <meshStandardMaterial color={materialProps.color} roughness={0.5} wireframe={wireframe} />
        </mesh>
      </group>
    </group>
  );
};

export const ThreeDViewer: React.FC = () => {
  const [activeGarment, setActiveGarment] = useState<Garment>(MOCK_GARMENTS[0]);
  const [gender, setGender] = useState<BodyGender>('female');
  const [finish, setFinish] = useState<MannequinFinish>('obsidian');
  const [motionMode, setMotionMode] = useState<TrainingMotion>('atelier');
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [lightingMode, setLightingMode] = useState<'studio' | 'spotlight' | 'golden'>('studio');

  // Virtualize Training Anatomical Proportion Sliders
  const [shoulderScale, setShoulderScale] = useState<number>(1.0);
  const [waistScale, setWaistScale] = useState<number>(1.0);
  const [hipScale, setHipScale] = useState<number>(1.0);
  const [heightScale, setHeightScale] = useState<number>(1.0);

  const controlsRef = useRef<any>(null);

  const snapCamera = (view: 'front' | 'side' | 'back' | 'closeup') => {
    if (controlsRef.current) {
      if (view === 'front') {
        controlsRef.current.setAzimuthalAngle(0);
        controlsRef.current.setPolarAngle(Math.PI / 2);
      } else if (view === 'side') {
        controlsRef.current.setAzimuthalAngle(Math.PI / 2);
        controlsRef.current.setPolarAngle(Math.PI / 2);
      } else if (view === 'back') {
        controlsRef.current.setAzimuthalAngle(Math.PI);
        controlsRef.current.setPolarAngle(Math.PI / 2);
      } else if (view === 'closeup') {
        controlsRef.current.setAzimuthalAngle(0);
        controlsRef.current.setPolarAngle(Math.PI / 2.3);
      }
    }
  };

  const garmentColor = activeGarment.variants?.[0]?.colorHex || '#18181b';

  return (
    <div className="space-y-6">
      <PageHeader
        category="Interactive Spatial Atelier"
        title="3D Virtualize Training & Mannequin Studio"
        subtitle="High-fidelity anatomical human models with smooth organic curves, gender typography, and real-time drape physics."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="accent">Procedural Spline Meshes</Badge>
            <Badge variant="muted">PBR Lighting Engine</Badge>
          </div>
        }
      />

      {/* Prominent Model Typology & Training Bar */}
      <div className="p-3 bg-zinc-900/70 border border-zinc-800 rounded-sm flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium hidden sm:inline">Model Typology:</span>
          <button
            type="button"
            onClick={() => {
              setGender('female');
              studioToast.info('Female Contoured Silhouette Active (Hourglass curves)');
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              gender === 'female'
                ? 'bg-[#C9A96E] text-zinc-950 shadow-md font-bold'
                : 'bg-zinc-950 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Female Model (Hourglass Curves)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setGender('male');
              studioToast.info('Male Athletic Silhouette Active (Broad V-Taper form)');
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              gender === 'male'
                ? 'bg-[#C9A96E] text-zinc-950 shadow-md font-bold'
                : 'bg-zinc-950 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Male Model (Athletic Human Form)</span>
          </button>
        </div>

        {/* 3D Virtualize Training Motion Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#C9A96E]" />
            Virtualize Training:
          </span>
          <div className="flex items-center bg-zinc-950 border border-zinc-800 p-0.5 rounded-sm">
            {(
              [
                { id: 'atelier', label: 'Idle Pose' },
                { id: 'runway', label: 'Runway Stride' },
                { id: 'spin', label: '360° Turnaround' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMotionMode(m.id);
                  studioToast.info(`3D Training Motion: ${m.label}`);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider rounded-sm transition-all cursor-pointer ${
                  motionMode === m.id
                    ? 'bg-zinc-800 text-[#dfc491] font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 3D Viewport & Control Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Central WebGL Canvas Viewport */}
        <div className="lg:col-span-9 bg-zinc-950 rounded-sm border border-zinc-800 overflow-hidden relative aspect-[4/3] sm:aspect-[16/10] shadow-2xl">
          <Canvas
            shadows
            camera={{ position: [0, 0.4, 3.4], fov: 42 }}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            {/* Studio Environment Lighting Scenarios */}
            {lightingMode === 'studio' && (
              <>
                <ambientLight intensity={0.8} />
                <directionalLight position={[4, 6, 4]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
                <directionalLight position={[-4, 3, -3]} intensity={0.6} color="#C9A96E" />
                <directionalLight position={[0, -2, 2]} intensity={0.3} color="#ffffff" />
              </>
            )}
            {lightingMode === 'spotlight' && (
              <>
                <ambientLight intensity={0.3} />
                <spotLight position={[0, 8, 2]} intensity={2.8} angle={0.45} penumbra={0.6} castShadow />
                <directionalLight position={[2, 0, -3]} intensity={0.8} color="#dfc491" />
              </>
            )}
            {lightingMode === 'golden' && (
              <>
                <ambientLight intensity={0.6} color="#ffe8cc" />
                <directionalLight position={[5, 4, 3]} intensity={1.8} color="#ffb703" castShadow />
                <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#fb8500" />
              </>
            )}

            {/* Ground Contact Shadow */}
            <ContactShadows position={[0, -1.2, 0]} opacity={0.65} scale={8} blur={1.8} far={4} color="#000000" />

            <Suspense fallback={null}>
              <RealisticMannequin
                gender={gender}
                finish={finish}
                garmentColor={garmentColor}
                garmentCategory={activeGarment.category}
                wireframe={wireframeMode}
                motionMode={motionMode}
                shoulderScale={shoulderScale}
                waistScale={waistScale}
                hipScale={hipScale}
                heightScale={heightScale}
              />
            </Suspense>

            <OrbitControls
              ref={controlsRef}
              enablePan={false}
              minDistance={1.6}
              maxDistance={5.2}
              maxPolarAngle={Math.PI / 1.95}
              minPolarAngle={Math.PI / 4}
            />
          </Canvas>

          {/* Quick Camera Angle Bar */}
          <div className="absolute top-4 left-4 bg-zinc-900/85 backdrop-blur-md border border-zinc-800 p-1 rounded-sm text-xs flex items-center gap-1">
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium px-2">Snap View:</span>
            <button
              type="button"
              onClick={() => snapCamera('front')}
              className="px-2 py-1 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-sm transition-colors cursor-pointer"
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => snapCamera('side')}
              className="px-2 py-1 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-sm transition-colors cursor-pointer"
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => snapCamera('back')}
              className="px-2 py-1 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-sm transition-colors cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => snapCamera('closeup')}
              className="px-2 py-1 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-sm transition-colors cursor-pointer"
            >
              Collar
            </button>
          </div>

          {/* Bottom Floating Bar */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
            <span className="text-[11px] text-zinc-400 bg-zinc-900/85 backdrop-blur-md border border-zinc-800 px-2.5 py-1 rounded-sm pointer-events-auto hidden sm:inline-block">
              Drag to orbit 360° • Scroll to zoom • Continuous Spline Curves
            </span>

            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={() => setWireframeMode(!wireframeMode)}
                className={`px-3 py-1.5 text-xs rounded-sm border transition-colors cursor-pointer backdrop-blur-md ${
                  wireframeMode
                    ? 'bg-[#C9A96E] text-zinc-950 border-[#C9A96E] font-medium'
                    : 'bg-zinc-900/85 border-zinc-800 text-zinc-300 hover:text-white'
                }`}
              >
                Wireframe
              </button>

              <Button
                variant="accent"
                size="sm"
                leftIcon={<Sparkles className="w-3.5 h-3.5" />}
                onClick={() => {
                  studioToast.success(`Transferred ${activeGarment.name} to Photo Studio.`);
                  window.location.href = `/studio?garmentId=${activeGarment.id}`;
                }}
              >
                Try on Portrait
              </Button>
            </div>
          </div>
        </div>

        {/* Right Configuration & Training Suite Sidebar */}
        <div className="lg:col-span-3 space-y-4">
          {/* 1. Body Form Typology (Female Hourglass vs Male Athletic V-Taper) */}
          <div className="p-4 rounded-sm bg-zinc-900/40 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-zinc-300 font-medium">
                Anatomical Silhouette
              </span>
              <Badge variant="accent">Organic Curves</Badge>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setGender('female');
                  studioToast.info('Switched to Female Contoured Silhouette');
                }}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-sm border text-xs font-medium transition-all cursor-pointer ${
                  gender === 'female'
                    ? 'border-[#C9A96E] bg-[#C9A96E]/15 text-[#dfc491]'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Female Model</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setGender('male');
                  studioToast.info('Switched to Male Athletic Silhouette');
                }}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-sm border text-xs font-medium transition-all cursor-pointer ${
                  gender === 'male'
                    ? 'border-[#C9A96E] bg-[#C9A96E]/15 text-[#dfc491]'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Male Model</span>
              </button>
            </div>

            {/* 2. 3D Virtualize Training Motion Switcher */}
            <div className="space-y-2 pt-2 border-t border-zinc-800/80">
              <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#C9A96E]" />
                3D Virtualize Motion
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    { id: 'atelier', label: 'Idle Pose' },
                    { id: 'runway', label: 'Runway Stride' },
                    { id: 'spin', label: '360° Spin' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMotionMode(m.id);
                      studioToast.info(`Motion activated: ${m.label}`);
                    }}
                    className={`py-1.5 px-2 rounded-sm border text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                      motionMode === m.id
                        ? 'border-[#C9A96E] bg-zinc-900 text-[#dfc491] font-semibold'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Anatomical Proportion Calibration Sliders */}
            <div className="space-y-3 pt-2 border-t border-zinc-800/80">
              <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#C9A96E]" />
                Proportion Training
              </span>

              {/* Height */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Height Scale</span>
                  <span className="font-mono text-zinc-200">{(heightScale * 175).toFixed(0)} cm</span>
                </div>
                <input
                  type="range"
                  min="0.90"
                  max="1.15"
                  step="0.02"
                  value={heightScale}
                  onChange={(e) => setHeightScale(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>

              {/* Shoulders */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Shoulder Breadth</span>
                  <span className="font-mono text-zinc-200">{shoulderScale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.85"
                  max="1.25"
                  step="0.05"
                  value={shoulderScale}
                  onChange={(e) => setShoulderScale(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>

              {/* Waist Taper */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Waist Contour</span>
                  <span className="font-mono text-zinc-200">{waistScale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.80"
                  max="1.20"
                  step="0.05"
                  value={waistScale}
                  onChange={(e) => setWaistScale(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>

              {/* Hip Flare */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Hip Proportions</span>
                  <span className="font-mono text-zinc-200">{hipScale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.85"
                  max="1.30"
                  step="0.05"
                  value={hipScale}
                  onChange={(e) => setHipScale(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>
            </div>

            {/* 4. Atelier Finish Selector */}
            <div className="space-y-2 pt-2 border-t border-zinc-800/80">
              <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium block">
                Mannequin Finish
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {(
                  [
                    { id: 'obsidian', label: 'Obsidian Matte' },
                    { id: 'marble', label: 'Carrara Marble' },
                    { id: 'bronze', label: 'Haute Bronze' },
                    { id: 'natural', label: 'Warm Sand' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFinish(f.id)}
                    className={`py-1.5 px-2 rounded-sm border text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                      finish === f.id
                        ? 'border-[#C9A96E] bg-zinc-900 text-[#dfc491]'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Lighting Environment */}
            <div className="space-y-2 pt-2 border-t border-zinc-800/80">
              <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium block">
                Studio Lighting
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    { id: 'studio', label: 'Diffused' },
                    { id: 'spotlight', label: 'Runway' },
                    { id: 'golden', label: 'Golden' },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLightingMode(l.id)}
                    className={`py-1.5 px-1.5 rounded-sm border text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                      lightingMode === l.id
                        ? 'border-[#C9A96E] bg-zinc-900 text-[#dfc491]'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Garment Switcher */}
          <div className="p-4 rounded-sm bg-zinc-900/40 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-zinc-300 font-medium block">
                Draped Garment
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">
                {MOCK_GARMENTS.length} Pieces
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
              {MOCK_GARMENTS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setActiveGarment(g);
                    studioToast.info(`Draped ${g.name} on 3D mannequin`);
                  }}
                  className={`aspect-[3/4] rounded-sm overflow-hidden border transition-all cursor-pointer ${
                    activeGarment.id === g.id
                      ? 'border-[#C9A96E] ring-1 ring-[#C9A96E]'
                      : 'border-zinc-800 opacity-60 hover:opacity-100'
                  }`}
                  title={`${g.name} (${g.category})`}
                >
                  <img src={g.primaryImageUrl} alt={g.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
