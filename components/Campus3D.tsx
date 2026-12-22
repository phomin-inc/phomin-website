"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { Label, MinoBot } from "./three-shared";

const BUILDINGS: { name: string; pos: [number, number]; size: [number, number, number]; roof: string; info: string }[] = [
  { name: "Minoversity HQ", pos: [0, -4.5], size: [3.4, 2.6, 2.2], roof: "#FF69B4", info: "Future home of Phomin HQ and Minoversity — internship park with housing near headquarters. Vision, not yet built." },
  { name: "Robotics Lab", pos: [-4.6, -2.2], size: [2.2, 1.7, 1.8], roof: "#28773E", info: "Where Mino V1 goes from shell to supervised autonomy. Bench and private-site tests first." },
  { name: "AI Lab", pos: [4.6, -2.2], size: [2.2, 1.9, 1.8], roof: "#98FF98", info: "Dispatch algorithms, iMessage agent, visual learning — trained on Clean Labelled Data." },
  { name: "Engineering", pos: [-5, 1.6], size: [2.4, 1.5, 1.8], roof: "#153D24", info: "Customer, runner and merchant platforms. Human-first dispatch, then human-to-Mino handoff." },
  { name: "Food Tech", pos: [5, 1.6], size: [2.4, 1.5, 1.8], roof: "#FF8C42", info: "Designer delivery: sealed green bags, tamper-evident packaging, hygiene-first handoff." },
  { name: "Library", pos: [-3.4, 4.6], size: [2, 1.4, 1.6], roof: "#AAF0D1", info: "Company notes, decision log, IP documentation — every invention dated and filed." },
  { name: "Classrooms", pos: [3.4, 4.6], size: [2, 1.4, 1.6], roof: "#28773E", info: "Minoversity classrooms for runners, engineers and operators. Future vision." },
];

function MovingMino({ radius, speed, offset }: { radius: number; speed: number; offset: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + offset;
    if (ref.current) {
      ref.current.position.set(Math.cos(t) * radius, 0, Math.sin(t) * radius);
      ref.current.rotation.y = -t;
    }
  });
  return <group ref={ref}><MinoBot scale={0.55} /></group>;
}

function Scene({ onSelect }: { onSelect: (b: (typeof BUILDINGS)[number]) => void }) {
  return (
    <>
      <color attach="background" args={["#7ec8f7"]} />
      <fog attach="fog" args={["#a8dcf7", 26, 60]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[10, 16, 8]} intensity={1.6} castShadow />
      {/* lawn island */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <cylinderGeometry args={[9.5, 8.2, 0.5, 48]} />
        <meshStandardMaterial color="#28773E" />
      </mesh>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[9.5, 9.5, 0.04, 48]} />
        <meshStandardMaterial color="#3f9e57" />
      </mesh>
      {/* plaza */}
      <mesh position={[0, 0.05, 0.4]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.1, 0.08, 40]} />
        <meshStandardMaterial color="#AAF0D1" />
      </mesh>
      {/* bowl statue */}
      <group position={[0, 0.1, 0.4]}>
        <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.55, 0.7, 0.5, 24]} /><meshStandardMaterial color="#153D24" /></mesh>
        <mesh position={[0, 0.85, 0]}><sphereGeometry args={[0.85, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#FF69B4" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.88, 0]}><cylinderGeometry args={[0.8, 0.8, 0.06, 32]} /><meshStandardMaterial color="#FF8C42" /></mesh>
      </group>
      <Label text="Bowl Plaza" position={[0, 2.1, 0.4]} scale={0.8} />
      {BUILDINGS.map((b) => (
        <group key={b.name} position={[b.pos[0], 0, b.pos[1]]}>
          <mesh position={[0, b.size[1] / 2, 0]} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); onSelect(b); }}>
            <boxGeometry args={b.size} />
            <meshStandardMaterial color="#F8F8F5" roughness={0.5} />
          </mesh>
          <mesh position={[0, b.size[1] + 0.14, 0]} castShadow>
            <boxGeometry args={[b.size[0] + 0.25, 0.28, b.size[2] + 0.25]} />
            <meshStandardMaterial color={b.roof} roughness={0.45} />
          </mesh>
          {/* windows */}
          {[-0.6, 0, 0.6].map((x) => (
            <mesh key={x} position={[x * b.size[0] * 0.55, b.size[1] * 0.55, b.size[2] / 2 + 0.02]}>
              <boxGeometry args={[0.42, 0.6, 0.03]} />
              <meshStandardMaterial color="#bfe6fb" emissive="#7ec8f7" emissiveIntensity={0.25} />
            </mesh>
          ))}
          <Label text={b.name} position={[0, b.size[1] + 0.85, 0]} scale={0.85} />
        </group>
      ))}
      {/* trees */}
      {[[-7, -4], [7, -4], [-7.5, 3], [7.5, 3], [-2, -7], [2.5, 7], [-6, 6.5], [6.5, -6]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.09, 0.12, 0.8, 8]} /><meshStandardMaterial color="#153D24" /></mesh>
          <mesh position={[0, 1.15, 0]} castShadow><sphereGeometry args={[0.55, 20, 16]} /><meshStandardMaterial color={i % 2 ? "#28773E" : "#3EB489"} roughness={0.8} /></mesh>
        </group>
      ))}
      {/* clouds */}
      {[[-8, 7, -8], [7, 8, -6], [0, 9, -12], [-11, 6, 2], [11, 7, 3]].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          {[0, 0.9, -0.9].map((dx, j) => (
            <mesh key={j} position={[dx, j === 1 ? 0.25 : 0, 0]}><sphereGeometry args={[0.85, 20, 16]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>
          ))}
        </group>
      ))}
      <MovingMino radius={3.4} speed={0.22} offset={0} />
      <MovingMino radius={3.4} speed={0.22} offset={2.4} />
      <MovingMino radius={6.8} speed={-0.14} offset={1} />
      <MovingMino radius={6.8} speed={-0.14} offset={4.2} />
      <OrbitControls enablePan={false} minDistance={9} maxDistance={34} maxPolarAngle={Math.PI / 2.15} autoRotate autoRotateSpeed={0.5} />
    </>
  );
}

export default function Campus3D({ height = 560 }: { height?: number }) {
  const [selected, setSelected] = useState<(typeof BUILDINGS)[number]>(BUILDINGS[0]);
  return (
    <div>
      <div style={{ height, borderRadius: 24, overflow: "hidden", boxShadow: "0 24px 60px rgba(21,61,36,.25)" }}>
        <Canvas shadows camera={{ position: [13, 10, 16], fov: 45 }} dpr={[1, 1.8]}>
          <Suspense fallback={null}><Scene onSelect={setSelected} /></Suspense>
        </Canvas>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        {BUILDINGS.map((b) => (
          <button key={b.name} onClick={() => setSelected(b)} className={selected.name === b.name ? "chip chip-active" : "chip"}>{b.name}</button>
        ))}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>{selected.name}</h3>
        <p>{selected.info}</p>
        <p className="muted">Drag to orbit · pinch/scroll to zoom · tap a building. Minoverse is future vision.</p>
      </div>
    </div>
  );
}
