"use client";
import { useMemo } from "react";
import * as THREE from "three";

export function Label({ text, position, scale = 1, color = "#153D24" }: { text: string; position: [number, number, number]; scale?: number; color?: string }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "rgba(248,248,245,0.92)";
    ctx.beginPath(); ctx.roundRect(56, 24, 400, 80, 40); ctx.fill();
    ctx.fillStyle = color; ctx.font = "bold 44px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [text, color]);
  return (
    <sprite position={position} scale={[2.4 * scale, 0.6 * scale, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

export function MinoBot({ position = [0, 0, 0], rotationY = 0, scale = 1 }: { position?: [number, number, number]; rotationY?: number; scale?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* body */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[1.1, 0.7, 1.7]} />
        <meshStandardMaterial color="#F8F8F5" roughness={0.35} />
      </mesh>
      {/* black lid */}
      <mesh position={[0, 0.95, -0.15]} castShadow>
        <boxGeometry args={[0.95, 0.12, 1.15]} />
        <meshStandardMaterial color="#121212" roughness={0.6} />
      </mesh>
      {/* face */}
      <mesh position={[0, 0.62, 0.86]}>
        <boxGeometry args={[0.9, 0.5, 0.04]} />
        <meshStandardMaterial color="#121212" />
      </mesh>
      {[-0.22, 0.22].map((x) => (
        <mesh key={x} position={[x, 0.62, 0.89]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.11, 0.22, 3]} />
          <meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.4} />
        </mesh>
      ))}
      {/* lidar puck */}
      <mesh position={[0, 1.08, 0.55]}>
        <cylinderGeometry args={[0.16, 0.18, 0.18, 24]} />
        <meshStandardMaterial color="#121212" />
      </mesh>
      <mesh position={[0, 1.02, 0.55]}>
        <torusGeometry args={[0.17, 0.025, 10, 32]} />
        <meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.6} />
      </mesh>
      {/* wheels */}
      {[[-0.58, 0.55], [0.58, 0.55], [-0.58, -0.55], [0.58, -0.55]].map(([x, z], i) => (
        <group key={i} position={[x, 0.28, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.16, 24]} />
            <meshStandardMaterial color="#121212" roughness={0.8} />
          </mesh>
          <mesh position={[0, x > 0 ? 0.09 : -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.17, 0.03, 10, 32]} />
            <meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
      {/* underglow */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[1.14, 0.05, 1.74]} />
        <meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.2} transparent opacity={0.85} />
      </mesh>
    </group>
  );
}
