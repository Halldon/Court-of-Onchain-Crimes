"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CanvasTexture, NearestFilter, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import type { CourtCase, WalletEvidenceItem } from "@/lib/types";

type AnimatedGroupRef = {
  rotation: { y: number };
  position: { y: number };
};

type VoxelTextures = {
  cloth?: Texture;
  darkWood?: Texture;
  floor?: Texture;
  metal?: Texture;
  paper?: Texture;
  wall?: Texture;
  wood?: Texture;
};

export function CourtroomScene({
  courtCase,
  selectedEvidenceId,
  onReady,
}: {
  courtCase: CourtCase;
  selectedEvidenceId?: string;
  onReady?: () => void;
}) {
  const selectedEvidenceIndex = Math.max(
    0,
    courtCase.evidence.evidence.findIndex((item) => item.id === selectedEvidenceId),
  );
  const textures = useVoxelTextures();
  const verdictLabel = (courtCase.transcript?.verdict ?? "pending").toUpperCase();
  return (
    <Canvas camera={{ position: [6.15, 4.62, 8.05], fov: 39 }} shadows dpr={[1, 1.5]} onCreated={onReady}>
      <CameraRig focusIndex={selectedEvidenceIndex} />
      <color attach="background" args={["#130b06"]} />
      <fog attach="fog" args={["#130b06", 10, 23]} />
      <ambientLight intensity={0.43} />
      <hemisphereLight args={["#ffe3ad", "#071117", 0.62]} />
      <directionalLight castShadow position={[2.5, 7, 4.5]} intensity={1.65} shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4.5, 3.4, 1.2]} color="#4de7ff" intensity={30} distance={8.5} />
      <pointLight position={[4.2, 3.7, -0.4]} color="#ff5b88" intensity={26} distance={8} />
      <pointLight position={[0, 3.8, -3.4]} color="#f6b936" intensity={74} distance={7.5} />
      <pointLight position={[0, 2.7, 3.2]} color="#ffd6a1" intensity={12} distance={5.5} />
      <CourtRoomSet textures={textures} />
      <Judge textures={textures} />
      <Jury
        guilty={courtCase.transcript?.juryVote.guilty ?? 8}
        total={courtCase.transcript?.juryVote.total ?? 11}
        verdictLabel={verdictLabel}
        focusIndex={selectedEvidenceIndex}
        textures={textures}
      />
      <VoxelCharacter
        position={[-3.62, 0.72, 1.18]}
        rotationY={0.22}
        suit="#1a2531"
        tie="#b92d2b"
        hair="#8b4b24"
        skin="#d99663"
        role="prosecutor"
        textures={textures}
      />
      <VoxelCharacter
        position={[3.58, 0.72, 1.46]}
        rotationY={-0.26}
        suit="#0f3120"
        tie="#48e56f"
        hair="#101010"
        skin="#9b5f3b"
        role="defense"
        textures={textures}
      />
      <VoxelCharacter
        position={[0, 0.76, 2.48]}
        rotationY={3.14}
        suit="#101820"
        tie="#0d3540"
        hair="#101010"
        skin="#111111"
        role="defendant"
        placard={courtCase.wallet}
        scale={1.12}
        textures={textures}
      />
      <EvidenceHolograms courtCase={courtCase} selectedEvidenceId={selectedEvidenceId} />
    </Canvas>
  );
}

function useVoxelTextures(): VoxelTextures {
  return useMemo(() => {
    if (typeof document === "undefined") return {};
    return {
      cloth: makePixelTexture(32, 2, 2, (context, size) => {
        fillPixels(context, size, "#16191f", "#222833", 0.18);
        context.fillStyle = "rgba(255,255,255,0.09)";
        for (let y = 0; y < size; y += 8) context.fillRect(0, y, size, 1);
        for (let x = 0; x < size; x += 10) context.fillRect(x, 0, 1, size);
      }),
      darkWood: makePixelTexture(48, 2, 2, (context, size) => {
        fillPixels(context, size, "#3d2011", "#6d371a", 0.2);
        context.fillStyle = "rgba(246,185,54,0.12)";
        for (let y = 5; y < size; y += 9) context.fillRect(0, y, size, 2);
        context.fillStyle = "rgba(0,0,0,0.22)";
        for (let x = 6; x < size; x += 13) context.fillRect(x, 0, 2, size);
      }),
      floor: makePixelTexture(64, 3, 3, (context, size) => {
        fillPixels(context, size, "#4b2b16", "#7a4925", 0.16);
        context.strokeStyle = "rgba(214,115,32,0.45)";
        context.lineWidth = 2;
        for (let i = 0; i <= size; i += 16) {
          context.beginPath();
          context.moveTo(i, 0);
          context.lineTo(i, size);
          context.stroke();
          context.beginPath();
          context.moveTo(0, i);
          context.lineTo(size, i);
          context.stroke();
        }
        context.fillStyle = "rgba(255,255,255,0.07)";
        for (let i = 0; i < 26; i += 1) context.fillRect((i * 23) % size, (i * 17) % size, 2, 2);
      }),
      metal: makePixelTexture(32, 1, 1, (context, size) => {
        fillPixels(context, size, "#8b6338", "#f6b936", 0.12);
        context.fillStyle = "rgba(255,255,255,0.26)";
        context.fillRect(4, 5, 18, 2);
        context.fillRect(10, 14, 14, 1);
      }),
      paper: makePixelTexture(32, 1, 1, (context, size) => {
        fillPixels(context, size, "#d9d0bd", "#fff5dd", 0.12);
        context.fillStyle = "rgba(61,32,17,0.2)";
        for (let y = 8; y < size; y += 7) context.fillRect(4, y, size - 8, 1);
      }),
      wall: makePixelTexture(64, 3, 2, (context, size) => {
        fillPixels(context, size, "#21120b", "#3a2013", 0.12);
        context.strokeStyle = "rgba(122,69,34,0.36)";
        context.lineWidth = 2;
        for (let y = 0; y <= size; y += 16) {
          context.beginPath();
          context.moveTo(0, y);
          context.lineTo(size, y);
          context.stroke();
        }
        for (let x = 0; x <= size; x += 20) {
          context.beginPath();
          context.moveTo(x + ((x / 20) % 2) * 8, 0);
          context.lineTo(x + ((x / 20) % 2) * 8, size);
          context.stroke();
        }
      }),
      wood: makePixelTexture(64, 3, 2, (context, size) => {
        fillPixels(context, size, "#5a341d", "#9a5b30", 0.2);
        context.fillStyle = "rgba(246,185,54,0.11)";
        for (let y = 6; y < size; y += 10) context.fillRect(0, y, size, 2);
        context.fillStyle = "rgba(0,0,0,0.16)";
        for (let x = 8; x < size; x += 17) context.fillRect(x, 0, 2, size);
      }),
    };
  }, []);
}

function makePixelTexture(
  size: number,
  repeatX: number,
  repeatY: number,
  paint: (context: CanvasRenderingContext2D, size: number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.imageSmoothingEnabled = false;
  paint(context, size);
  const texture = new CanvasTexture(canvas);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function fillPixels(context: CanvasRenderingContext2D, size: number, base: string, speck: string, density: number) {
  context.fillStyle = base;
  context.fillRect(0, 0, size, size);
  context.fillStyle = speck;
  const count = Math.floor(size * size * density);
  for (let index = 0; index < count; index += 1) {
    const x = (index * 17 + 7) % size;
    const y = (index * 29 + 11) % size;
    context.globalAlpha = 0.16 + ((index % 5) * 0.035);
    context.fillRect(x, y, 2, 2);
  }
  context.globalAlpha = 1;
}

const cameraPositions: Array<[number, number, number]> = [
  [6.15, 4.62, 8.05],
  [5.8, 4.48, 7.68],
  [6.38, 4.7, 7.92],
  [5.95, 4.38, 7.72],
  [6.3, 4.55, 7.98],
];

const cameraTargets: Array<[number, number, number]> = [
  [-0.16, 1.46, -1.05],
  [-0.92, 1.44, -0.42],
  [0.34, 1.48, -0.66],
  [0.48, 1.38, -0.18],
  [-0.36, 1.38, -0.1],
];

function CameraRig({ focusIndex }: { focusIndex: number }) {
  const { camera } = useThree();
  useFrame(() => {
    const targetPosition = cameraPositions[focusIndex % cameraPositions.length] ?? cameraPositions[0];
    const targetLook = cameraTargets[focusIndex % cameraTargets.length] ?? cameraTargets[0];
    camera.position.x += (targetPosition[0] - camera.position.x) * 0.04;
    camera.position.y += (targetPosition[1] - camera.position.y) * 0.04;
    camera.position.z += (targetPosition[2] - camera.position.z) * 0.04;
    camera.lookAt(targetLook[0], targetLook[1], targetLook[2]);
  });
  return null;
}

function CourtRoomSet({ textures }: { textures: VoxelTextures }) {
  return (
    <group>
      <mesh receiveShadow position={[0, -0.08, 0.3]}>
        <boxGeometry args={[12, 0.12, 10.5]} />
        <meshStandardMaterial color="#543017" map={textures.floor} roughness={0.84} />
      </mesh>
      {Array.from({ length: 10 }).map((_, index) => (
        <mesh key={`plank-x-${index}`} position={[-5.4 + index * 1.2, 0.005, 0.3]}>
          <boxGeometry args={[0.035, 0.025, 10.2]} />
          <meshStandardMaterial color="#7a4925" map={textures.wood} />
        </mesh>
      ))}
      {Array.from({ length: 8 }).map((_, index) => (
        <mesh key={`plank-z-${index}`} position={[0, 0.01, -4.4 + index * 1.25]}>
          <boxGeometry args={[11.7, 0.02, 0.03]} />
          <meshStandardMaterial color="#6c3f21" map={textures.wood} />
        </mesh>
      ))}

      <BackWall textures={textures} />
      <JudgeBench textures={textures} />
      <WitnessStand textures={textures} />
      <CounselTables textures={textures} />
      <AisleRails textures={textures} />
      <CourtSeal />
      <Torch position={[-2.7, 2.35, -4.66]} textures={textures} />
      <Torch position={[2.7, 2.35, -4.66]} textures={textures} />
    </group>
  );
}

function CourtSeal() {
  return (
    <group position={[0, 0.045, 0.52]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <torusGeometry args={[0.92, 0.018, 12, 96]} />
        <meshBasicMaterial color="#f6b936" transparent opacity={0.52} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.58, 0.012, 10, 80]} />
        <meshBasicMaterial color="#4de7ff" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <boxGeometry args={[1.1, 0.035, 0.018]} />
        <meshBasicMaterial color="#f6b936" transparent opacity={0.42} />
      </mesh>
      <mesh position={[0, 0, 0.002]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[1.1, 0.035, 0.018]} />
        <meshBasicMaterial color="#f6b936" transparent opacity={0.42} />
      </mesh>
      <mesh position={[-0.28, 0.1, 0.003]} rotation={[0, 0, -0.55]}>
        <boxGeometry args={[0.62, 0.05, 0.02]} />
        <meshBasicMaterial color="#4de7ff" transparent opacity={0.36} />
      </mesh>
      <mesh position={[0.28, 0.1, 0.003]} rotation={[0, 0, 0.55]}>
        <boxGeometry args={[0.62, 0.05, 0.02]} />
        <meshBasicMaterial color="#4de7ff" transparent opacity={0.36} />
      </mesh>
    </group>
  );
}

function AisleRails({ textures }: { textures: VoxelTextures }) {
  return (
    <group>
      {[-1.18, 1.18].map((x) => (
        <group key={x}>
          <mesh castShadow receiveShadow position={[x, 0.05, 0.82]}>
            <boxGeometry args={[0.075, 0.08, 4.15]} />
            <meshStandardMaterial color="#8a5028" map={textures.wood} roughness={0.72} />
          </mesh>
          {[-1.05, 0.18, 1.35, 2.38].map((z) => (
            <mesh key={z} castShadow receiveShadow position={[x, 0.34, z]}>
              <boxGeometry args={[0.14, 0.62, 0.14]} />
              <meshStandardMaterial color="#6a3b1b" map={textures.wood} roughness={0.72} />
            </mesh>
          ))}
          <mesh castShadow receiveShadow position={[x, 0.68, 0.82]}>
            <boxGeometry args={[0.13, 0.12, 4.2]} />
            <meshStandardMaterial color="#7a4522" map={textures.wood} roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh receiveShadow position={[0, 0.015, 0.78]}>
        <boxGeometry args={[1.95, 0.025, 4.35]} />
        <meshStandardMaterial color="#4a2715" map={textures.floor} roughness={0.82} />
      </mesh>
      <mesh receiveShadow position={[0, 0.042, 0.78]}>
        <boxGeometry args={[1.42, 0.018, 4.1]} />
        <meshStandardMaterial color="#5a100e" emissive="#2a0605" emissiveIntensity={0.18} roughness={0.7} />
      </mesh>
      {[-0.76, 0.76].map((x) => (
        <mesh key={`aisle-glow-${x}`} position={[x, 0.058, 0.78]}>
          <boxGeometry args={[0.035, 0.024, 4.08]} />
          <meshBasicMaterial color="#f6b936" transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function BackWall({ textures }: { textures: VoxelTextures }) {
  return (
    <group>
      <mesh receiveShadow position={[0, 1.75, -4.78]}>
        <boxGeometry args={[12.2, 3.7, 0.26]} />
        <meshStandardMaterial color="#2a170e" map={textures.wall} roughness={0.88} />
      </mesh>
      {[-5.6, -2.1, 2.1, 5.6].map((x) => (
        <mesh key={`wall-post-${x}`} castShadow receiveShadow position={[x, 1.78, -4.56]}>
          <boxGeometry args={[0.18, 3.45, 0.22]} />
          <meshStandardMaterial color="#4b2713" map={textures.darkWood} roughness={0.72} />
        </mesh>
      ))}
      {[-3.55, 3.55].map((x) => (
        <mesh key={`beam-${x}`} castShadow receiveShadow position={[x, 3.55, -4.54]}>
          <boxGeometry args={[2.25, 0.18, 0.22]} />
          <meshStandardMaterial color="#5a341d" map={textures.wood} roughness={0.7} />
        </mesh>
      ))}
      {[-4.15, 4.15].map((x) => (
        <group key={x} position={[x, 2.0, -4.62]}>
          <mesh>
            <boxGeometry args={[1.05, 2.2, 0.05]} />
            <meshStandardMaterial color="#1b120b" emissive="#3a1b09" emissiveIntensity={0.55} />
          </mesh>
          {[-0.24, 0.24].map((paneX) =>
            [-0.55, 0, 0.55].map((paneY) => (
              <mesh key={`${paneX}-${paneY}`} position={[paneX, paneY, 0.04]}>
                <boxGeometry args={[0.34, 0.4, 0.03]} />
                <meshStandardMaterial color="#f6b936" emissive="#d67320" emissiveIntensity={0.65} transparent opacity={0.72} />
              </mesh>
            )),
          )}
        </group>
      ))}
      <mesh position={[0, 2.85, -4.57]}>
        <boxGeometry args={[0.08, 1.22, 0.06]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#5a3000" emissiveIntensity={0.42} />
      </mesh>
      <mesh position={[0.38, 2.55, -4.56]} rotation={[0, 0, 0.7]}>
        <boxGeometry args={[0.08, 0.88, 0.06]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#5a3000" emissiveIntensity={0.42} />
      </mesh>
      <mesh position={[-0.38, 2.55, -4.56]} rotation={[0, 0, -0.7]}>
        <boxGeometry args={[0.08, 0.88, 0.06]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#5a3000" emissiveIntensity={0.42} />
      </mesh>
      <mesh position={[0, 3.02, -4.55]}>
        <boxGeometry args={[1.7, 0.14, 0.05]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#4a2a00" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function JudgeBench({ textures }: { textures: VoxelTextures }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 1.0, -3.25]}>
        <boxGeometry args={[4.85, 1.9, 1.05]} />
        <meshStandardMaterial color="#4b2713" map={textures.darkWood} roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 2.06, -3.34]}>
        <boxGeometry args={[5.35, 0.32, 1.16]} />
        <meshStandardMaterial color="#7a421f" map={textures.wood} roughness={0.68} />
      </mesh>
      <mesh castShadow position={[0, 0.65, -2.67]}>
        <boxGeometry args={[2.0, 1.0, 0.08]} />
        <meshStandardMaterial color="#6d371a" map={textures.wood} />
      </mesh>
      {[-1.65, -0.82, 0.82, 1.65].map((x) => (
        <mesh key={`bench-panel-${x}`} position={[x, 0.96, -2.6]}>
          <boxGeometry args={[0.46, 0.62, 0.055]} />
          <meshStandardMaterial color="#3d2011" map={textures.darkWood} roughness={0.76} />
        </mesh>
      ))}
      <mesh position={[0, 1.0, -2.61]}>
        <boxGeometry args={[0.08, 0.66, 0.05]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#5a3000" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0.24, 0.84, -2.6]} rotation={[0, 0, 0.68]}>
        <boxGeometry args={[0.07, 0.46, 0.05]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#5a3000" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[-0.24, 0.84, -2.6]} rotation={[0, 0, -0.68]}>
        <boxGeometry args={[0.07, 0.46, 0.05]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#5a3000" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

function WitnessStand({ textures }: { textures: VoxelTextures }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.45, 2.55]}>
        <boxGeometry args={[2.05, 0.95, 1.45]} />
        <meshStandardMaterial color="#5a341d" map={textures.darkWood} roughness={0.75} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.92, 2.55]}>
        <boxGeometry args={[2.25, 0.2, 1.62]} />
        <meshStandardMaterial color="#7a4522" map={textures.wood} roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 0.95, 1.92]} rotation={[0, 0.08, 0]}>
        <boxGeometry args={[0.58, 0.035, 0.38]} />
        <meshStandardMaterial color="#d9d0bd" map={textures.paper} roughness={0.62} />
      </mesh>
    </group>
  );
}

function CounselTables({ textures }: { textures: VoxelTextures }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[-2.95, 0.48, 2.45]}>
        <boxGeometry args={[2.0, 0.72, 1.35]} />
        <meshStandardMaterial color="#3d2011" map={textures.darkWood} roughness={0.78} />
      </mesh>
      <mesh castShadow receiveShadow position={[2.95, 0.48, 2.7]}>
        <boxGeometry args={[2.0, 0.72, 1.35]} />
        <meshStandardMaterial color="#3d2011" map={textures.darkWood} roughness={0.78} />
      </mesh>
      <mesh castShadow position={[-2.95, 0.91, 2.45]}>
        <boxGeometry args={[1.3, 0.08, 0.75]} />
        <meshStandardMaterial color="#090d10" />
      </mesh>
      <mesh castShadow position={[2.95, 0.91, 2.7]}>
        <boxGeometry args={[1.3, 0.08, 0.75]} />
        <meshStandardMaterial color="#090d10" />
      </mesh>
      <DocketPapers position={[-3.12, 0.99, 2.18]} textures={textures} />
      <DocketPapers position={[2.72, 0.99, 2.46]} textures={textures} />
    </group>
  );
}

function DocketPapers({ position, textures }: { position: [number, number, number]; textures: VoxelTextures }) {
  return (
    <group position={position}>
      {[-0.16, 0.02, 0.18].map((x, index) => (
        <mesh key={x} castShadow position={[x, 0.01 + index * 0.012, 0]} rotation={[0, 0.1 - index * 0.08, 0]}>
          <boxGeometry args={[0.34, 0.026, 0.24]} />
          <meshStandardMaterial color="#d9d0bd" map={textures.paper} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function Torch({ position, textures }: { position: [number, number, number]; textures: VoxelTextures }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.12, 0.9, 0.12]} />
        <meshStandardMaterial color="#3a2314" map={textures.darkWood} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.18]} />
        <meshStandardMaterial color="#d67320" emissive="#f6b936" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0.03, 0.66, 0.02]}>
        <boxGeometry args={[0.16, 0.24, 0.12]} />
        <meshStandardMaterial color="#ffe3ad" emissive="#f6b936" emissiveIntensity={1.35} />
      </mesh>
      <pointLight position={[0, 0.5, 0.15]} color="#f6b936" intensity={18} distance={4} />
    </group>
  );
}

function Judge({ textures }: { textures: VoxelTextures }) {
  return (
    <group position={[0, 1.48, -3.02]} scale={[1.28, 1.28, 1.28]}>
      <mesh castShadow position={[0, -0.36, 0]}>
        <boxGeometry args={[0.98, 0.78, 0.5]} />
        <meshStandardMaterial color="#08080a" map={textures.cloth} roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0, 0.12, 0]}>
        <boxGeometry args={[0.92, 1.08, 0.48]} />
        <meshStandardMaterial color="#101012" map={textures.cloth} roughness={0.76} />
      </mesh>
      <mesh castShadow position={[0, 0.56, 0]}>
        <boxGeometry args={[1.12, 0.28, 0.52]} />
        <meshStandardMaterial color="#151518" map={textures.cloth} roughness={0.76} />
      </mesh>
      <mesh castShadow position={[0, 0.22, 0.27]}>
        <boxGeometry args={[0.34, 0.82, 0.055]} />
        <meshStandardMaterial color="#17171a" map={textures.cloth} roughness={0.76} />
      </mesh>
      <mesh castShadow position={[-0.17, 0.56, 0.31]} rotation={[0, 0, -0.46]}>
        <boxGeometry args={[0.12, 0.38, 0.055]} />
        <meshStandardMaterial color="#f1eee6" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0.17, 0.56, 0.31]} rotation={[0, 0, 0.46]}>
        <boxGeometry args={[0.12, 0.38, 0.055]} />
        <meshStandardMaterial color="#f1eee6" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.5, 0.335]}>
        <boxGeometry args={[0.16, 0.16, 0.05]} />
        <meshStandardMaterial color="#f6b936" emissive="#5a3000" emissiveIntensity={0.2} />
      </mesh>
      <JudgeHead textures={textures} />
      <mesh castShadow position={[-0.58, 0.18, 0.04]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[0.22, 0.72, 0.22]} />
        <meshStandardMaterial color="#0d0d10" map={textures.cloth} roughness={0.78} />
      </mesh>
      <mesh castShadow position={[-0.66, -0.18, 0.18]}>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color="#c88c5b" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.62, 0.36, 0.08]} rotation={[0, 0, -0.68]}>
        <boxGeometry args={[0.2, 0.84, 0.2]} />
        <meshStandardMaterial color="#0d0d10" map={textures.cloth} roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0.84, 0.68, 0.2]}>
        <boxGeometry args={[0.16, 0.16, 0.16]} />
        <meshStandardMaterial color="#c88c5b" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.88, 0.74, 0.2]} rotation={[0, 0, -0.76]}>
        <boxGeometry args={[0.1, 0.72, 0.1]} />
        <meshStandardMaterial color="#8b4b24" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[1.08, 0.48, 0.26]} rotation={[0, 0, -0.76]}>
        <boxGeometry args={[0.46, 0.18, 0.22]} />
        <meshStandardMaterial color="#d6a157" map={textures.metal} roughness={0.58} />
      </mesh>
      <mesh position={[0, -0.54, 0.31]}>
        <boxGeometry args={[0.72, 0.12, 0.045]} />
        <meshStandardMaterial color="#f6b936" map={textures.metal} emissive="#5a3000" emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[-0.18, -0.54, 0.35]}>
        <boxGeometry args={[0.18, 0.045, 0.035]} />
        <meshStandardMaterial color="#2a170e" />
      </mesh>
      <mesh position={[0.18, -0.54, 0.35]}>
        <boxGeometry args={[0.18, 0.045, 0.035]} />
        <meshStandardMaterial color="#2a170e" />
      </mesh>
    </group>
  );
}

function JudgeHead({ textures }: { textures: VoxelTextures }) {
  return (
    <group position={[0, 0.96, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.68, 0.62, 0.62]} />
        <meshStandardMaterial color="#c88c5b" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 0.36, -0.02]}>
        <boxGeometry args={[0.78, 0.2, 0.66]} />
        <meshStandardMaterial color="#ded8cf" map={textures.paper} roughness={0.64} />
      </mesh>
      <mesh castShadow position={[-0.43, 0.09, 0.02]}>
        <boxGeometry args={[0.18, 0.52, 0.48]} />
        <meshStandardMaterial color="#ded8cf" map={textures.paper} roughness={0.66} />
      </mesh>
      <mesh castShadow position={[0.43, 0.09, 0.02]}>
        <boxGeometry args={[0.18, 0.52, 0.48]} />
        <meshStandardMaterial color="#ded8cf" map={textures.paper} roughness={0.66} />
      </mesh>
      {[-0.28, 0, 0.28].map((x) => (
        <mesh key={x} castShadow position={[x, 0.51, 0.04]}>
          <boxGeometry args={[0.18, 0.16, 0.46]} />
          <meshStandardMaterial color="#f1eee6" map={textures.paper} roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[-0.17, 0.11, 0.335]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[0.18, 0.055, 0.03]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      <mesh position={[0.17, 0.11, 0.335]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.18, 0.055, 0.03]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      <mesh position={[-0.17, -0.01, 0.35]}>
        <boxGeometry args={[0.08, 0.08, 0.025]} />
        <meshStandardMaterial color="#061014" />
      </mesh>
      <mesh position={[0.17, -0.01, 0.35]}>
        <boxGeometry args={[0.08, 0.08, 0.025]} />
        <meshStandardMaterial color="#061014" />
      </mesh>
      <mesh position={[0, -0.2, 0.352]}>
        <boxGeometry args={[0.22, 0.045, 0.025]} />
        <meshStandardMaterial color="#4a100d" />
      </mesh>
    </group>
  );
}

function Jury({
  guilty,
  total,
  verdictLabel,
  focusIndex,
  textures,
}: {
  guilty: number;
  total: number;
  verdictLabel: string;
  focusIndex: number;
  textures: VoxelTextures;
}) {
  const positions = useMemo(
    () =>
      Array.from({ length: total }).map((_, index) => ({
        x: 3.02 + (index % 4) * 0.52,
        y: 0.58 + Math.floor(index / 4) * 0.36,
        z: -0.18 - Math.floor(index / 4) * 0.48,
        guilty: index < guilty,
      })),
    [guilty, total],
  );
  return (
    <group>
      <JuryBox textures={textures} />
      {positions.map((position, index) => (
        <JuryMember key={index} position={position} index={index} focusIndex={focusIndex} textures={textures} />
      ))}
      <FloatingSign
        position={[4.16, 2.78, -0.96]}
        color="#ff5b88"
        lines={["JURY VERDICT", `${guilty} / ${total}`, verdictLabel]}
        active={focusIndex === 0}
      />
    </group>
  );
}

function JuryBox({ textures }: { textures: VoxelTextures }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[3.98, 0.22, -0.88]}>
        <boxGeometry args={[3.0, 0.42, 2.7]} />
        <meshStandardMaterial color="#4b2713" map={textures.darkWood} roughness={0.76} />
      </mesh>
      {[0, 1, 2].map((row) => (
        <group key={row}>
          <mesh castShadow receiveShadow position={[3.98, 0.48 + row * 0.34, 0.12 - row * 0.48]}>
            <boxGeometry args={[2.96, 0.22, 0.58]} />
            <meshStandardMaterial color={row % 2 === 0 ? "#6a3b1b" : "#5b3017"} map={textures.wood} roughness={0.72} />
          </mesh>
          <mesh castShadow receiveShadow position={[3.98, 0.74 + row * 0.34, -0.08 - row * 0.48]}>
            <boxGeometry args={[2.96, 0.24, 0.12]} />
            <meshStandardMaterial color="#7a4522" map={textures.wood} roughness={0.68} />
          </mesh>
        </group>
      ))}
      <mesh castShadow receiveShadow position={[3.98, 0.98, 0.42]}>
        <boxGeometry args={[3.24, 0.22, 0.18]} />
        <meshStandardMaterial color="#8a5028" map={textures.wood} roughness={0.66} />
      </mesh>
      <mesh castShadow receiveShadow position={[2.42, 0.96, -0.72]}>
        <boxGeometry args={[0.18, 0.86, 2.36]} />
        <meshStandardMaterial color="#6a3b1b" map={textures.wood} roughness={0.7} />
      </mesh>
      <mesh castShadow receiveShadow position={[5.54, 0.96, -0.72]}>
        <boxGeometry args={[0.18, 0.86, 2.36]} />
        <meshStandardMaterial color="#6a3b1b" map={textures.wood} roughness={0.7} />
      </mesh>
      {[-0.65, 0.15, 0.95].map((z) => (
        <mesh key={z} castShadow receiveShadow position={[3.98, 0.88, z]}>
          <boxGeometry args={[3.14, 0.1, 0.08]} />
          <meshStandardMaterial color="#9a5b30" map={textures.wood} roughness={0.62} />
        </mesh>
      ))}
    </group>
  );
}

function JuryMember({
  position,
  index,
  focusIndex,
  textures,
}: {
  position: { x: number; y: number; z: number; guilty: boolean };
  index: number;
  focusIndex: number;
  textures: VoxelTextures;
}) {
  const ref = useRef<AnimatedGroupRef | null>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const offset = Math.sin(state.clock.elapsedTime * 3 + index) * 0.025;
    ref.current.position.y = position.y + (index % 4 === focusIndex % 4 ? offset + 0.04 : offset);
  });
  return (
    <group ref={ref} position={[position.x, position.y, position.z]} rotation={[0, -0.22, 0]} scale={0.82}>
      <mesh castShadow position={[0, 0.16, 0]}>
        <boxGeometry args={[0.6, 0.72, 0.38]} />
        <meshStandardMaterial color={jurorSuit(index)} map={textures.cloth} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[0, 0.28, 0.21]}>
        <boxGeometry args={[0.2, 0.46, 0.04]} />
        <meshStandardMaterial color={index % 3 === 0 ? "#f7f2e8" : "#d8d2c6"} roughness={0.56} />
      </mesh>
      <mesh castShadow position={[-0.16, -0.32, 0.03]}>
        <boxGeometry args={[0.18, 0.58, 0.18]} />
        <meshStandardMaterial color={jurorSuit(index)} map={textures.cloth} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[0.16, -0.32, 0.03]}>
        <boxGeometry args={[0.18, 0.58, 0.18]} />
        <meshStandardMaterial color={jurorSuit(index)} map={textures.cloth} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[-0.16, -0.66, 0.14]}>
        <boxGeometry args={[0.24, 0.12, 0.36]} />
        <meshStandardMaterial color="#08090b" roughness={0.68} />
      </mesh>
      <mesh castShadow position={[0.16, -0.66, 0.14]}>
        <boxGeometry args={[0.24, 0.12, 0.36]} />
        <meshStandardMaterial color="#08090b" roughness={0.68} />
      </mesh>
      <mesh castShadow position={[-0.38, 0.22, 0.08]} rotation={[0, 0, 0.34]}>
        <boxGeometry args={[0.18, 0.58, 0.18]} />
        <meshStandardMaterial color={jurorSuit(index)} map={textures.cloth} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[0.38, 0.22, 0.08]} rotation={[0, 0, -0.34]}>
        <boxGeometry args={[0.18, 0.58, 0.18]} />
        <meshStandardMaterial color={jurorSuit(index)} map={textures.cloth} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[-0.28, 0.58, 0.26]}>
        <boxGeometry args={[0.16, 0.16, 0.16]} />
        <meshStandardMaterial color={jurorSkin(index)} roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.28, 0.58, 0.26]}>
        <boxGeometry args={[0.16, 0.16, 0.16]} />
        <meshStandardMaterial color={jurorSkin(index)} roughness={0.7} />
      </mesh>
      <VoxelHead color={jurorSkin(index)} hair={jurorHair(index)} textures={textures} />
      <VotePlacard guilty={position.guilty} index={index} textures={textures} />
    </group>
  );
}

function VotePlacard({ guilty, index, textures }: { guilty: boolean; index: number; textures: VoxelTextures }) {
  return (
    <group position={[0, 1.34 + (index % 2) * 0.04, 0.32]} rotation={[0.08, 0, 0]}>
      <mesh position={[0, -0.32, -0.005]}>
        <boxGeometry args={[0.06, 0.48, 0.035]} />
        <meshStandardMaterial color="#d6a157" map={textures.wood} roughness={0.58} />
      </mesh>
      <mesh castShadow>
        <boxGeometry args={[0.46, 0.34, 0.035]} />
        <meshStandardMaterial color="#f7f2e8" map={textures.paper} roughness={0.46} />
      </mesh>
      <mesh position={[0, 0, 0.028]}>
        <boxGeometry args={[0.2, 0.12, 0.02]} />
        <meshStandardMaterial color={guilty ? "#ff5b57" : "#48e56f"} emissive={guilty ? "#5a100e" : "#0f4a20"} emissiveIntensity={0.32} />
      </mesh>
      <mesh position={[0, guilty ? -0.09 : 0.09, 0.03]}>
        <boxGeometry args={[0.09, 0.1, 0.02]} />
        <meshStandardMaterial color={guilty ? "#ff5b57" : "#48e56f"} emissive={guilty ? "#5a100e" : "#0f4a20"} emissiveIntensity={0.32} />
      </mesh>
    </group>
  );
}

function jurorSkin(index: number) {
  return ["#c88c5b", "#9b5f3b", "#d9a36d", "#8f5637", "#b8794a"][index % 5];
}

function jurorHair(index: number) {
  return ["#243856", "#8b6338", "#1b1410", "#d6a157", "#5a321c"][index % 5];
}

function jurorSuit(index: number) {
  return ["#172331", "#222a3a", "#2d2019", "#123020", "#2d2239"][index % 5];
}

function VoxelCharacter({
  position,
  skin,
  hair,
  suit,
  tie,
  role,
  placard,
  scale = 1,
  rotationY = 0,
  textures,
}: {
  position: [number, number, number];
  skin: string;
  hair: string;
  suit: string;
  tie: string;
  role: string;
  placard?: string;
  scale?: number;
  rotationY?: number;
  textures: VoxelTextures;
}) {
  const ref = useRef<AnimatedGroupRef | null>(null);
  const isDefendant = role === "defendant";
  const isProsecutor = role === "prosecutor";
  const isDefense = role === "defense";
  const leftArmRotation: [number, number, number] = isDefendant ? [0, 0, 0.52] : isProsecutor ? [0, 0, -0.34] : [0, 0, 0.2];
  const rightArmRotation: [number, number, number] = isDefendant ? [0, 0, -0.52] : isDefense ? [0, 0, -0.72] : [0, 0, -0.18];
  const leftArmPosition: [number, number, number] = isDefendant ? [-0.5, 0.28, 0.1] : [-0.5, 0.16, 0.02];
  const rightArmPosition: [number, number, number] = isDefendant ? [0.5, 0.28, 0.1] : isDefense ? [0.58, 0.36, 0.1] : [0.5, 0.18, 0.04];
  const leftHandPosition: [number, number, number] = isDefendant ? [-0.32, 0.02, 0.25] : [-0.56, -0.22, 0.12];
  const rightHandPosition: [number, number, number] = isDefendant ? [0.32, 0.02, 0.25] : isDefense ? [0.82, 0.68, 0.2] : [0.56, -0.2, 0.14];
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = rotationY + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.045;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <VoxelHead color={skin} hair={hair} textures={textures} />
      <mesh castShadow position={[0, 0.18, 0]}>
        <boxGeometry args={[0.76, 1.02, 0.44]} />
        <meshStandardMaterial color={suit} map={textures.cloth} roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 0.52, 0.255]}>
        <boxGeometry args={[0.42, 0.22, 0.05]} />
        <meshStandardMaterial color="#f7f2e8" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.16, 0.255]}>
        <boxGeometry args={[0.18, 0.68, 0.05]} />
        <meshStandardMaterial color={tie} emissive={tie} emissiveIntensity={0.08} />
      </mesh>
      <mesh castShadow position={leftArmPosition} rotation={leftArmRotation}>
        <boxGeometry args={[0.22, 0.82, 0.22]} />
        <meshStandardMaterial color={suit} map={textures.cloth} />
      </mesh>
      <mesh castShadow position={rightArmPosition} rotation={rightArmRotation}>
        <boxGeometry args={[0.22, 0.82, 0.22]} />
        <meshStandardMaterial color={suit} map={textures.cloth} />
      </mesh>
      <mesh castShadow position={leftHandPosition}>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      <mesh castShadow position={rightHandPosition}>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      <mesh castShadow position={[-0.2, -0.34, 0]}>
        <boxGeometry args={[0.24, 0.72, 0.24]} />
        <meshStandardMaterial color="#121316" map={textures.cloth} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[0.2, -0.34, 0]}>
        <boxGeometry args={[0.24, 0.72, 0.24]} />
        <meshStandardMaterial color="#121316" map={textures.cloth} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[-0.2, -0.72, 0.15]}>
        <boxGeometry args={[0.3, 0.12, 0.42]} />
        <meshStandardMaterial color="#070809" roughness={0.68} />
      </mesh>
      <mesh castShadow position={[0.2, -0.72, 0.15]}>
        <boxGeometry args={[0.3, 0.12, 0.42]} />
        <meshStandardMaterial color="#070809" roughness={0.68} />
      </mesh>
      {isProsecutor ? (
        <mesh castShadow position={[-0.18, -0.02, 0.31]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.26, 0.08, 0.035]} />
          <meshStandardMaterial color="#f7f2e8" emissive="#3a1010" emissiveIntensity={0.12} />
        </mesh>
      ) : null}
      {isDefense ? (
        <mesh castShadow position={[0.82, 0.96, 0.22]} rotation={[0, 0, -0.28]}>
          <boxGeometry args={[0.32, 0.08, 0.035]} />
          <meshStandardMaterial color="#48e56f" emissive="#0f4a20" emissiveIntensity={0.3} />
        </mesh>
      ) : null}
      {placard ? (
        <>
          <mesh position={[0, 0.28, 0.29]}>
            <boxGeometry args={[0.76, 0.38, 0.03]} />
            <meshStandardMaterial color="#f7f2e8" map={textures.paper} />
          </mesh>
          <mesh position={[0, 0.34, 0.315]}>
            <boxGeometry args={[0.46, 0.06, 0.02]} />
            <meshStandardMaterial color="#061014" />
          </mesh>
          <mesh position={[0, 0.22, 0.315]}>
            <boxGeometry args={[0.32, 0.06, 0.02]} />
            <meshStandardMaterial color="#061014" />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function VoxelHead({ color, hair, textures }: { color: string; hair: string; textures: VoxelTextures }) {
  return (
    <group position={[0, 0.82, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.58, 0.58, 0.58]} />
        <meshStandardMaterial color={color} roughness={0.74} />
      </mesh>
      <mesh castShadow position={[0, 0.34, -0.02]}>
        <boxGeometry args={[0.64, 0.2, 0.62]} />
        <meshStandardMaterial color={hair} map={textures.cloth} />
      </mesh>
      <mesh position={[-0.16, 0.08, 0.31]}>
        <boxGeometry args={[0.09, 0.08, 0.025]} />
        <meshStandardMaterial color="#061014" />
      </mesh>
      <mesh position={[0.16, 0.08, 0.31]}>
        <boxGeometry args={[0.09, 0.08, 0.025]} />
        <meshStandardMaterial color="#061014" />
      </mesh>
      <mesh position={[0, -0.12, 0.315]}>
        <boxGeometry args={[0.18, 0.045, 0.025]} />
        <meshStandardMaterial color="#5a1a12" />
      </mesh>
    </group>
  );
}

function EvidenceHolograms({ courtCase, selectedEvidenceId }: { courtCase: CourtCase; selectedEvidenceId?: string }) {
  const items = courtCase.evidence.evidence.slice(0, 4);
  const positions: Array<[number, number, number]> = [
    [-2.25, 2.0, 1.08],
    [-2.15, 1.34, 1.42],
    [2.75, 1.72, 1.62],
    [2.9, 1.08, 1.95],
  ];
  const colors = ["#ff5b57", "#ff5b57", "#48e56f", "#4de7ff"];
  return (
    <group>
      <FloatingSign position={[-2.55, 3.0, -1.45]} color="#4de7ff" lines={["ONCHAIN", "EVIDENCE"]} />
      {items.map((item, index) => (
        <FloatingSign
          key={item.id}
          position={positions[index]}
          color={colors[index]}
          lines={[item.title.toUpperCase(), evidenceHologramValue(item)]}
          active={item.id === selectedEvidenceId}
        />
      ))}
    </group>
  );
}

function evidenceHologramValue(item: WalletEvidenceItem) {
  if (item.category === "unknown") return "DEMO-SAFE";
  if (typeof item.amountUsd === "number") return formatUsd(item.amountUsd);
  return item.confidence.toUpperCase();
}

function FloatingSign({
  position,
  color,
  lines,
  active = false,
}: {
  position: [number, number, number];
  color: string;
  lines: string[];
  active?: boolean;
}) {
  const ref = useRef<AnimatedGroupRef | null>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.045;
    ref.current.rotation.y = -0.24 + Math.sin(state.clock.elapsedTime * 2) * (active ? 0.045 : 0.014);
  });
  return (
    <group ref={ref} position={position} rotation={[0, -0.24, 0]} scale={active ? 1.1 : 1}>
      <mesh>
        <boxGeometry args={[1.38, 0.78, 0.04]} />
        <meshStandardMaterial color="#071117" emissive={color} emissiveIntensity={active ? 0.46 : 0.2} transparent opacity={active ? 0.88 : 0.76} />
      </mesh>
      <mesh>
        <boxGeometry args={[1.5, 0.9, 0.02]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={active ? 0.95 : 0.68} />
      </mesh>
      {lines.map((line, index) => (
        <mesh key={`${line}-${index}`} position={[0, 0.22 - index * 0.24, 0.045]}>
          <boxGeometry args={[Math.min(1.05, Math.max(0.28, line.length * 0.055)), index === 1 ? 0.09 : 0.07, 0.02]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function formatUsd(value: number) {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}
