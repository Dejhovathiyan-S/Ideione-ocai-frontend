import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export interface ScrollState {
  progress: number;
  chapterT?: number;
  mouseX: number;
  mouseY: number;
}

export interface TrophyEngraving {
  nomineeName: string;
  awardTitle: string;
  nominationId: string;
}

interface TrophyStageProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  interactiveOrbit?: boolean;
  accentColor?: string;
  engraving?: TrophyEngraving;
  className?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function buildHeartGeometry(): THREE.TubeGeometry {
  // Parametric heart matching the crisp V-tip & bold sculpted lobes in the OCAI award photo
  const points: THREE.Vector3[] = [];
  const segments = 120;
  const scale = 0.025;
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3) * scale;
    let y =
      (13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)) *
      scale;
    // Sharpen bottom V-point slightly like the physical OCAI statuette
    if (y < -0.18) {
      y -= (-0.18 - y) * 0.22;
    }
    points.push(new THREE.Vector3(x, y, 0));
  }
  const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.35);
  return new THREE.TubeGeometry(curve, 128, 0.052, 20, true);
}

function buildBodyLatheGeometry(): THREE.LatheGeometry {
  // Exact contoured profile matching the OCAI Golden Statuette in the reference photo
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.31, 0.0),
    new THREE.Vector2(0.27, 0.05),
    new THREE.Vector2(0.20, 0.16),
    new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.155, 0.52),
    new THREE.Vector2(0.195, 0.72),
    new THREE.Vector2(0.21, 0.88), // Sculpted hip curve
    new THREE.Vector2(0.17, 1.01),
    new THREE.Vector2(0.135, 1.12), // Slender waist
    new THREE.Vector2(0.168, 1.25), // Ribcage
    new THREE.Vector2(0.198, 1.38), // Upper chest & shoulders
    new THREE.Vector2(0.145, 1.45),
    new THREE.Vector2(0.068, 1.49),
    new THREE.Vector2(0.052, 1.56), // Slender neck
    new THREE.Vector2(0.0, 1.57),
  ];
  return new THREE.LatheGeometry(profile, 48);
}

function buildArmGeometry(side: 1 | -1): THREE.TubeGeometry {
  // Graceful outward elbow curve rising to cradle the lower V-sides of the Heart
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.155, 1.40, 0.0),
    new THREE.Vector3(side * 0.27, 1.56, 0.01),
    new THREE.Vector3(side * 0.34, 1.82, 0.015),
    new THREE.Vector3(side * 0.295, 2.04, 0.01),
    new THREE.Vector3(side * 0.23, 2.20, 0.0),
  ]);
  return new THREE.TubeGeometry(curve, 44, 0.036, 16, false);
}

function buildPlayTriangleGeometry(size: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-size * 0.45, size * 0.55);
  shape.lineTo(size * 0.62, 0);
  shape.lineTo(-size * 0.45, -size * 0.55);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.006,
    bevelThickness: 0.006,
  });
}

function createEngravingTexture(engraving: TrophyEngraving): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 1024, 384);
    bg.addColorStop(0, '#0f080d');
    bg.addColorStop(0.5, '#1d0a16');
    bg.addColorStop(1, '#0b060a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 384);

    ctx.strokeStyle = '#e8a317';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, 988, 348);
    ctx.strokeStyle = 'rgba(243, 198, 79, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 964, 324);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3c64f';
    ctx.font = '600 26px Georgia, serif';
    ctx.fillText('OCAI AWARDS 2026  •  HONOREE', 512, 86);

    ctx.fillStyle = '#faf7f2';
    ctx.font = 'bold 54px Georgia, serif';
    const trimmedName =
      engraving.nomineeName.length > 26
        ? `${engraving.nomineeName.slice(0, 24)}…`
        : engraving.nomineeName;
    ctx.fillText(trimmedName, 512, 178);

    ctx.fillStyle = '#e8a317';
    ctx.font = '500 28px sans-serif';
    const trimmedAward =
      engraving.awardTitle.length > 42
        ? `${engraving.awardTitle.slice(0, 40)}…`
        : engraving.awardTitle;
    ctx.fillText(trimmedAward, 512, 248);

    ctx.fillStyle = '#f5df96';
    ctx.font = '600 24px monospace';
    ctx.fillText(engraving.nominationId, 512, 314);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export const OcaiTrophySculpture: React.FC<{
  scrollStateRef: React.MutableRefObject<ScrollState>;
  reducedMotion: boolean;
  interactiveOrbit: boolean;
  accentColor?: string;
  engraving?: TrophyEngraving;
  centered?: boolean;
}> = ({
  scrollStateRef,
  reducedMotion,
  interactiveOrbit,
  accentColor = '#881337',
  engraving,
  centered = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const { camera, viewport } = useThree();

  const { bodyGeo, heartGeo, leftArmGeo, rightArmGeo, rubyPlayGeo, goldTrimGeo } = useMemo(() => {
    return {
      bodyGeo: buildBodyLatheGeometry(),
      heartGeo: buildHeartGeometry(),
      leftArmGeo: buildArmGeometry(-1),
      rightArmGeo: buildArmGeometry(1),
      rubyPlayGeo: buildPlayTriangleGeometry(0.105, 0.022),
      goldTrimGeo: buildPlayTriangleGeometry(0.125, 0.016),
    };
  }, []);

  const plaqueTexture = useMemo(() => {
    if (!engraving) return null;
    return createEngravingTexture(engraving);
  }, [engraving]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      heartGeo.dispose();
      leftArmGeo.dispose();
      rightArmGeo.dispose();
      rubyPlayGeo.dispose();
      goldTrimGeo.dispose();
    };
  }, [bodyGeo, heartGeo, leftArmGeo, rightArmGeo, rubyPlayGeo, goldTrimGeo]);

  useEffect(() => {
    return () => {
      plaqueTexture?.dispose();
    };
  }, [plaqueTexture]);

  const goldMaterialProps = {
    color: '#efc04b',
    metalness: 0.98,
    roughness: 0.11,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  };

  const glossyBlackProps = {
    color: '#070709',
    metalness: 0.35,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  };

  const targetRimColor = useMemo(() => new THREE.Color(accentColor), [accentColor]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const { progress, mouseX, mouseY } = scrollStateRef.current;

    if (rootRef.current && !reducedMotion) {
      if (centered) {
        rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, 0, 5, dt);
        rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, -0.22, 5, dt);
        if (!interactiveOrbit) {
          rootRef.current.rotation.y += dt * 0.45;
        }
      } else {
        // Chapter 1 (chapterT = 0): right showcase column, front-facing
        // Chapter 2 (chapterT = 1): centered cleanly in left showcase space with minimal left gap, front-facing
        const chapterT = THREE.MathUtils.clamp(
          scrollStateRef.current.chapterT ?? progress / 0.22,
          0,
          1
        );
        const rightTargetX = Math.min(viewport.width * 0.255, 2.25);
        const leftTargetX = -Math.min(viewport.width * 0.30, 2.58);
        const targetPosX = THREE.MathUtils.lerp(rightTargetX, leftTargetX, chapterT);
        const targetPosY = -0.1 + Math.sin(chapterT * Math.PI) * 0.12;
        const targetRotY =
          Math.sin(chapterT * Math.PI) * 0.42 + Math.sin(t * 0.55) * 0.16 + mouseX * 0.18;
        const targetRotX = 0.04 + mouseY * 0.08;

        rootRef.current.rotation.y = THREE.MathUtils.damp(
          rootRef.current.rotation.y,
          targetRotY,
          5.0,
          dt
        );
        rootRef.current.rotation.x = THREE.MathUtils.damp(
          rootRef.current.rotation.x,
          targetRotX,
          5.0,
          dt
        );
        rootRef.current.position.x = THREE.MathUtils.damp(
          rootRef.current.position.x,
          targetPosX,
          5.2,
          dt
        );
        rootRef.current.position.y = THREE.MathUtils.damp(
          rootRef.current.position.y,
          targetPosY,
          4.8,
          dt
        );
      }
    }

    if (!interactiveOrbit && !centered && !reducedMotion) {
      const camX = mouseX * 0.22;
      const camY = 0.92 - mouseY * 0.14;
      const camZ = 6.65;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 3.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 3.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 3.5, dt);
      camera.lookAt(0, 0.85, 0);
    }

    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(targetRimColor, 0.06);
      rimLightRef.current.intensity = 3.2 + Math.sin(progress * Math.PI * 2) * 0.6;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#f5d0de" />
      <spotLight
        position={[4.2, 6.8, 5.5]}
        angle={0.45}
        penumbra={0.85}
        intensity={5.0}
        color="#fff1cc"
      />
      <pointLight
        ref={rimLightRef}
        position={[-4.2, 2.8, -3.2]}
        intensity={3.2}
        color={accentColor}
      />
      <pointLight position={[0, -2.5, 3.0]} intensity={1.8} color="#e8a317" />

      {/* Studio Reflections matching polished 24k gold & obsidian lacquer */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={4.8}
            color="#fff9eb"
            position={[0, 5, -4]}
            scale={[10, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#f3c64f"
            position={[-6, 2, 2]}
            scale={[5, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#7f1d3a"
            position={[6, -1, 3]}
            scale={[6, 6, 1]}
          />
        </group>
      </Environment>

      {/* Sculpted OCAI Golden Heart-Bearer Statuette (No outer halo rings, no square dust, no cone) */}
      <Float
        speed={reducedMotion ? 0 : 1.1}
        rotationIntensity={reducedMotion ? 0 : 0.04}
        floatIntensity={reducedMotion ? 0 : 0.14}
      >
        <group
          ref={rootRef}
          position={[centered ? 0 : 2.1, centered ? -0.22 : -0.1, 0]}
          scale={centered ? 0.78 : 0.84}
        >
          {/* Stepped Glossy Black Cylindrical Pedestal */}
          <group position={[0, -0.84, 0]}>
            {/* Bottom wide beveled plinth */}
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.88, 0.96, 0.14, 56]} />
              <meshPhysicalMaterial {...glossyBlackProps} />
            </mesh>
            {/* Lower step */}
            <mesh position={[0, 0.19, 0]}>
              <cylinderGeometry args={[0.73, 0.85, 0.1, 56]} />
              <meshPhysicalMaterial {...glossyBlackProps} />
            </mesh>
            {/* Tall glossy central drum */}
            <mesh position={[0, 0.51, 0]}>
              <cylinderGeometry args={[0.64, 0.65, 0.56, 56]} />
              <meshPhysicalMaterial {...glossyBlackProps} />
            </mesh>

            {/* Optional Curved Engraving Plaque (only in Personalized 3D Trophy Modal) */}
            {plaqueTexture && (
              <mesh position={[0, 0.51, 0]} rotation={[0, -Math.PI / 2.2, 0]}>
                <cylinderGeometry args={[0.652, 0.656, 0.36, 36, 1, true, 0, Math.PI * 0.9]} />
                <meshStandardMaterial
                  map={plaqueTexture}
                  metalness={0.45}
                  roughness={0.26}
                />
              </mesh>
            )}

            {/* Upper pedestal bevel lip */}
            <mesh position={[0, 0.84, 0]}>
              <cylinderGeometry args={[0.74, 0.65, 0.1, 56]} />
              <meshPhysicalMaterial {...glossyBlackProps} />
            </mesh>
            {/* Thicker 24k Gold Collar Base */}
            <mesh position={[0, 0.94, 0]}>
              <cylinderGeometry args={[0.48, 0.51, 0.11, 56]} />
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>
          </group>

          {/* Sculpted 24k Gold Statuette */}
          <group position={[0, 0.15, 0]}>
            {/* Flowing contoured figure */}
            <mesh geometry={bodyGeo}>
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>

            {/* Oval Golden Head */}
            <mesh position={[0, 1.69, 0.01]} scale={[0.88, 1.15, 0.94]}>
              <sphereGeometry args={[0.132, 32, 24]} />
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>

            {/* Left & Right Raised Arms */}
            <mesh geometry={leftArmGeo}>
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>
            <mesh geometry={rightArmGeo}>
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>

            {/* Hand Clasps meeting the Heart */}
            <mesh position={[-0.22, 2.21, 0]}>
              <sphereGeometry args={[0.044, 16, 16]} />
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>
            <mesh position={[0.22, 2.21, 0]}>
              <sphereGeometry args={[0.044, 16, 16]} />
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>

            {/* Sculpted Open Golden Heart Held Aloft */}
            <mesh geometry={heartGeo} position={[0, 2.42, 0]}>
              <meshPhysicalMaterial {...goldMaterialProps} />
            </mesh>

            {/* Exact Inlaid Ruby-Crimson Play-Button Chest Emblem */}
            <group position={[0, 1.24, 0.165]}>
              <mesh geometry={goldTrimGeo} position={[0, 0, -0.006]}>
                <meshPhysicalMaterial {...goldMaterialProps} />
              </mesh>
              <mesh geometry={rubyPlayGeo}>
                <meshPhysicalMaterial
                  color="#9e0b22"
                  emissive="#6e0717"
                  emissiveIntensity={0.45}
                  metalness={0.35}
                  roughness={0.08}
                  clearcoat={1}
                />
              </mesh>
            </group>
          </group>
        </group>
      </Float>

      {interactiveOrbit && (
        <OrbitControls
          target={[0, 0.55, 0]}
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1.2}
        />
      )}
    </>
  );
};

const FallbackTrophyEmblem: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center pointer-events-none">
    <div className="relative w-64 h-64 rounded-full bg-gradient-to-br from-ocai-plum/40 via-gold-400/15 to-obsidian-900 border border-gold-400/35 flex items-center justify-center shadow-gold animate-pulse-slow">
      <div className="w-40 h-40 rounded-full border border-gold-300/45 flex items-center justify-center">
        <div className="text-center">
          <div className="font-display text-3xl font-bold text-gold-gradient">OCAI</div>
          <div className="text-[10px] uppercase tracking-[0.35em] text-gold-300/80">
            2026 HONORS
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const TrophyStage: React.FC<TrophyStageProps> = ({
  scrollStateRef,
  interactiveOrbit = false,
  accentColor,
  engraving,
  className = '',
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <WebGLErrorBoundary fallback={<FallbackTrophyEmblem />}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.92, 6.65], fov: 40, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <OcaiTrophySculpture
            scrollStateRef={scrollStateRef}
            reducedMotion={reducedMotion}
            interactiveOrbit={interactiveOrbit}
            accentColor={accentColor}
            engraving={engraving}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};
