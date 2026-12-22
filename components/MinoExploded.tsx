"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Label } from "./three-shared";

/* ---------- Stage system ---------- */
const STAGES = [
  { n: 1, name: "Shell", color: "#98FF98", dark: "#153D24", blurb: "Full-size look mockup — CAD shell, working hinged lid, demo-ready.", gate: "Gate: merchant + investor demos, Brand Ubiquity photos." },
  { n: 2, name: "Remote-control", color: "#FF8C42", dark: "#121212", blurb: "V0.1 teleoperated prototype — drive, lid servo, camera feed, private-site tests.", gate: "Gate: first human-to-Mino handoff, 30/30 loading drills." },
  { n: 3, name: "Autonomy", color: "#FF69B4", dark: "#121212", blurb: "Supervised autonomy — lidar + vision navigation, human follows behind.", gate: "Gate: 200 supervised runs at ≥95%, SF sidewalk permission." },
] as const;

type Part = {
  id: string; name: string; fn: string; stage: 1 | 2 | 3;
  dims: string; material: string; mass: string; note: string;
  price: string; build: string[]; mfg: string; help: string[]; tools: string; next: string;
  base: [number, number, number]; dir: [number, number, number];
};

const PARTS: Part[] = [
  { id: "lid", name: "Top Lid", stage: 1, fn: "Black ribbed cargo lid, rear-hinged and openable, servo latch.", dims: "62 × 70 cm", material: "ABS / fibreglass", mass: "≈1.2 kg", note: "Ribs = stiffness + grip. Hinge at rear so the bag lifts straight out toward the customer.", price: "$120–$450 one-off · $35–$90 at 100 units", build: ["Foam-core + vinyl wrap mockup","3D-printed ABS sections, bonded","Thermoformed ABS (production)"], mfg: "CNC/3D-print master → silicone mould → thermoform. Servo latch + rear hinge.", help: ["Confirm hinge swing clears bag","Seal gasket compression test","Rain-spray leak test"], tools: "Calipers, heat gun, servo tester", next: "Print hinge brackets and test open/close 500 cycles.", base: [0, 1.55, -0.25], dir: [0, 2.7, -0.5] },
  { id: "bag", name: "Phomin Bag", stage: 1, fn: "Sealed green delivery bag — tamper-evident, designer delivery.", dims: "52 × 60 × 24 cm", material: "Insulated textile", mass: "≈0.8 kg empty", note: "Seal-intact check is logged per order in Clean Labelled Data.", price: "$18–$45 each custom · $6–$14 at 500 units", build: ["Plain green stock bag + sticker seal (pilot)","Custom sewn insulated tote","Moulded EPP insert + textile outer"], mfg: "Cut-and-sew with insulation foam, tamper seal strip, screen-printed phomin. wordmark.", help: ["Seal-intact photo check per order","Hot/cold hold test 45 min","Wipe-clean interior"], tools: "Sewing sample, thermometer, seal stickers", next: "Order 25 pilot bags with sticker seals.", base: [0, 1.15, -0.25], dir: [0, 1.8, 0] },
  { id: "bay", name: "Insulated Cargo Bay", stage: 1, fn: "Temperature-holding compartment sized for one sealed bag.", dims: "58 × 66 × 30 cm", material: "Foam-core liner", mass: "≈1.5 kg", note: "Expandable divider later for 2-bag runs; V1 keeps one-bag discipline.", price: "$80–$260 one-off · $30–$80 at 100 units", build: ["Foam-core box liner","EPP moulded tub","Rotomoulded tub + foam insulation"], mfg: "EPP steam-chest moulding or thermoformed liner over foam core.", help: ["Bag fit check, 1 cm clearance","Condensation drain path","Temperature log test"], tools: "Foam cutter, temp logger", next: "Cut foam-core liner and run a pho hold test.", base: [0, 0.95, -0.25], dir: [0, 0.95, 0] },
  { id: "shell", name: "Body Shell", stage: 1, fn: "White boxy shell with MINO wordmark — the V1 look.", dims: "68 × 104 × 40 cm", material: "Thermoformed ABS", mass: "≈3.5 kg", note: "Distinct from Avride/Starship trade dress before commercial launch.", price: "$600–$2,000 mockup · $180–$420 at 100 units", build: ["Foam/3D-print show shell","Fibreglass layup over buck","Thermoformed ABS panels"], mfg: "CAD → CNC buck → thermoform. Keep distinct from Avride/Starship trade dress.", help: ["Trademark/trade-dress check","Panel gap + fastener plan","UV/weather coating"], tools: "CAD, calipers, vinyl wrap", next: "CAD the shell from the V1 render.", base: [0, 0.75, 0], dir: [-2.0, 0.25, 0] },
  { id: "face", name: "Face Screen", stage: 2, fn: "Black face, green pixel-triangle eyes, status expressions.", dims: "56 × 30 cm", material: "LED matrix + acrylic", mass: "≈0.6 kg", note: "Eyes blink, go happy-U on arrival, show order code at handoff.", price: "$90–$320 with controller", build: ["LED matrix panels + diffuser","LCD behind tinted acrylic","E-ink status strip (low power)"], mfg: "Off-the-shelf LED matrices, acrylic face, microcontroller expressions.", help: ["Sunlight readability test","Happy-U + order-code states","Water seal around acrylic"], tools: "Soldering iron, LED controller", next: "Prototype blinking triangle eyes on a bench.", base: [0, 0.85, 1.32], dir: [0, 0.35, 2.0] },
  { id: "lidar", name: "Lidar Puck", stage: 3, fn: "360° lidar with green ring for sidewalk navigation.", dims: "Ø 14 cm", material: "Solid-state lidar", mass: "≈0.4 kg", note: "Spins in this view like the real scan head; feeds obstacle avoidance.", price: "$250–$1,200 depending on range", build: ["2D lidar (bench/navigation assist)","Solid-state 3D lidar","Depth cameras only (budget)"], mfg: "Buy, do not build. Mount on vibration-isolated puck with green ring.", help: ["Sidewalk obstacle test set","Rain/fog behaviour log","Fail-safe stop on signal loss"], tools: "Laptop, ROS 2, test cones", next: "Bench-test a 2D lidar against curb/pedestrian targets.", base: [0, 1.62, 0.85], dir: [0, 2.4, 0.9] },
  { id: "cameras", name: "Camera Deck", stage: 3, fn: "Cameras + sensors around the lidar for visual learning.", dims: "52 × 32 cm deck", material: "4× wide-angle cams", mass: "≈0.5 kg", note: "Visual-learning data joins the Clean Labelled Data asset.", price: "$120–$480 for 4-camera set", build: ["USB wide-angle modules","GMSL automotive cameras","Single front camera (V0.1)"], mfg: "Buy modules, design deck + harness. Visual data joins Clean Labelled Data.", help: ["Consent/privacy signage","Lens cleaning routine","Time-sync with order events"], tools: "Camera calibration checkerboard", next: "Record a supervised route and label events.", base: [0, 1.38, 0.85], dir: [1.8, 1.3, 0.9] },
  { id: "battery", name: "Battery Pack", stage: 2, fn: "Li-ion pack powering drive, compute and glow.", dims: "52 × 44 × 14 cm", material: "Li-ion, swappable", mass: "≈6 kg", note: "Hot-swap at the dock hub keeps Mino rolling between charges.", price: "$350–$900 per swappable pack", build: ["Off-the-shelf e-bike pack","Custom Li-ion pack + BMS","LFP pack (safer, heavier)"], mfg: "Certified pack builder; hot-swap rails + dock charging. Never DIY cells for pilot.", help: ["BMS + thermal cutoff verified","Swap drill under 60 seconds","Charge/fire storage plan"], tools: "Multimeter, torque driver", next: "Size pack from a 4-hour route energy log.", base: [0, 0.42, -0.5], dir: [-2.1, -0.55, -0.7] },
  { id: "compute", name: "Compute Unit", stage: 3, fn: "Jetson-class computer: dispatch, navigation, data logging.", dims: "44 × 36 × 12 cm", material: "Jetson-class SoC", mass: "≈0.9 kg", note: "Logs every handoff/mode-switch/door outcome with reason codes.", price: "$250–$700 Jetson-class + carrier", build: ["Jetson Orin Nano class","Raspberry Pi (teleop only)","x86 mini-PC (bench)"], mfg: "Buy module + carrier board, sealed enclosure, LTE/Wi-Fi.", help: ["Log every handoff/mode-switch","Watchdog + safe-stop","OTA update plan"], tools: "Linux, ROS 2, LTE modem", next: "Run dispatch + logging on bench compute.", base: [0, 0.45, 0.65], dir: [2.1, -0.45, 0.8] },
  { id: "wheels", name: "Hub-Motor Wheels ×4", stage: 2, fn: "Four driven wheels with green glow rings.", dims: "Ø 34 cm", material: "Hub motors, pneumatic", mass: "≈1.8 kg each", note: "4WD for curb cuts and wet SF pavement; glow ring = brand + visibility.", price: "$90–$260 per hub-motor wheel", build: ["RC/AGV hub motors","E-scooter hub motors","Belt-drive motors (more torque)"], mfg: "Buy hub motors, custom fork mounts, pneumatic tyres for curb cuts.", help: ["Wet pavement grip test","Curb-cut climb test","Glow ring visibility check"], tools: "Motor controller, tyre pump", next: "Rolling chassis test at walking pace.", base: [0, 0.42, 0], dir: [0, -0.95, 0] },
  { id: "chassis", name: "Chassis", stage: 2, fn: "Low, stiff 4WD frame everything bolts to.", dims: "64 × 100 cm", material: "Aluminium extrusion", mass: "≈4 kg", note: "Keeps centre of gravity down near the sidewalk.", price: "$250–$800 one-off · $120–$300 at 100", build: ["Aluminium extrusion frame","Welded steel tube","CNC plate + extrusion hybrid"], mfg: "Extrusion cut + brackets first; weld only when geometry freezes.", help: ["Centre-of-gravity check loaded","Bolt torque + threadlock","Suspension travel test"], tools: "Hex keys, saw, square", next: "Build extrusion frame and load-test with bag + battery.", base: [0, 0.3, 0], dir: [0, -1.85, 0] },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function SpinningLidar({ wire, xray }: { wire: boolean; xray: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 2.4; });
  const op = xray ? 0.3 : 1;
  return (
    <group>
      <mesh><cylinderGeometry args={[0.3, 0.34, 0.1, 28]} /><meshStandardMaterial color="#121212" wireframe={wire} transparent opacity={op} /></mesh>
      <group ref={ref} position={[0, 0.18, 0]}>
        <mesh castShadow><cylinderGeometry args={[0.24, 0.27, 0.28, 28]} /><meshStandardMaterial color="#121212" roughness={0.4} wireframe={wire} transparent opacity={op} /></mesh>
        <mesh position={[0.2, 0.02, 0]}><boxGeometry args={[0.1, 0.12, 0.16]} /><meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={2} /></mesh>
      </group>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.04, 10, 40]} /><meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.9} /></mesh>
    </group>
  );
}

function SpinGroup({ children, scale = 1, y = 0 }: { children: React.ReactNode; scale?: number; y?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.9; });
  return <group ref={ref} scale={scale} position={[0, y, 0]}>{children}</group>;
}

export default function MinoExploded() {
  const [target, setTarget] = useState(0);          // explode target %
  const [explode, setExplode] = useState(0);        // animated %
  const [lidOpen, setLidOpen] = useState(false);
  const [lidAnim, setLidAnim] = useState(0);
  const [selected, setSelected] = useState<string>("chassis");
  const [stageFocus, setStageFocus] = useState<number | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [showDims, setShowDims] = useState(false);
  const [xray, setXray] = useState(false);
  const [wire, setWire] = useState(false);
  const [lab, setLab] = useState(false);

  /* smooth explode + lid animation */
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setExplode((v) => { const d = target - v; return Math.abs(d) < 0.15 ? target : v + d * 0.09; });
      setLidAnim((v) => { const t = lidOpen ? 1 : 0; const d = t - v; return Math.abs(d) < 0.01 ? t : v + d * 0.12; });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, lidOpen]);

  const selIdx = Math.max(0, PARTS.findIndex((p) => p.id === selected));
  const sel = PARTS[selIdx];
  const stage = STAGES[sel.stage - 1];
  const e = explode / 100;

  const cycle = (d: number) => setSelected(PARTS[(selIdx + d + PARTS.length) % PARTS.length].id);
  const pickStage = (n: number) => {
    setStageFocus(stageFocus === n ? null : n);
    const first = PARTS.find((p) => p.stage === n);
    if (first) setSelected(first.id);
    if (target === 0) setTarget(100);
  };

  /* keyboard browsing */
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); cycle(1); }
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); cycle(-1); }
      else if (k === "1" || k === "2" || k === "3") pickStage(Number(k));
      else if (k === "e") setTarget((t) => (t === 100 ? 0 : 100));
      else if (k === "o") setLidOpen((v) => !v);
      else if (k === "l") setShowLabels((v) => !v);
      else if (k === "d") setShowDims((v) => !v);
      else if (k === "x") setXray((v) => !v);
      else if (k === "w") setWire((v) => !v);
      else if (ev.key === "Escape") setLab(false);
      else if (ev.key === "Enter") setLab(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const op = xray ? 0.28 : 1;
  const mat = (color: string, extra: object = {}) => (
    <meshStandardMaterial color={color} wireframe={wire} transparent={xray} opacity={op} {...extra} />
  );

  const nodeFor = (p: Part, labMode = false): React.ReactNode => {
    switch (p.id) {
      case "lid": return (
        <group rotation={[labMode ? -0.85 : -1.95 * ease(lidAnim), 0, 0]} position={[0, 0.1, -0.85]}>
          <mesh position={[0, 0, 0.85]} castShadow><boxGeometry args={[1.5, 0.15, 1.7]} />{mat("#121212", { roughness: 0.55 })}</mesh>
          {[-0.6, -0.3, 0, 0.3, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.1, 0.85]}><boxGeometry args={[0.09, 0.06, 1.55]} />{mat("#2a2a2a")}</mesh>
          ))}
          {[-0.55, 0.55].map((x) => (
            <mesh key={x} position={[x, -0.05, 0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.3, 14]} />{mat("#28773E")}</mesh>
          ))}
        </group>);
      case "bag": return (
        <group>
          <mesh castShadow><boxGeometry args={[1.25, 0.55, 1.45]} />{mat("#28773E", { roughness: 0.7 })}</mesh>
          <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.27, 0.07, 0.3]} />{mat("#FF69B4")}</mesh>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, 0.42, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.16, 0.035, 8, 20, Math.PI]} />{mat("#153D24")}</mesh>
          ))}
          <Label text="phomin." position={[0, 0.05, 0.78]} scale={0.55} color="#F8F8F5" />
        </group>);
      case "bay": return (
        <group>
          <mesh><boxGeometry args={[1.55, 0.5, 1.8]} /><meshStandardMaterial color="#AAF0D1" transparent opacity={xray ? 0.15 : 0.5} wireframe={wire} /></mesh>
          <mesh position={[0, -0.28, 0]}><boxGeometry args={[1.45, 0.08, 1.7]} />{mat("#98FF98")}</mesh>
        </group>);
      case "shell": return (
        <group>
          <mesh castShadow><boxGeometry args={[1.7, 0.95, 2.6]} />{mat("#F8F8F5", { roughness: 0.35 })}</mesh>
          {[-0.86, 0.86].map((x) => (
            <mesh key={x} position={[x, -0.32, 0]}><boxGeometry args={[0.03, 0.1, 2.3]} /><meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.5} /></mesh>
          ))}
          <mesh position={[0, 0.5, 0.72]}><boxGeometry args={[1.72, 0.06, 1.0]} />{mat("#121212")}</mesh>
          <Label text="MINO" position={[0.9, 0.05, 0]} scale={0.6} />
        </group>);
      case "face": return (
        <group>
          <mesh><boxGeometry args={[1.4, 0.75, 0.08]} />{mat("#121212")}</mesh>
          <mesh position={[0, 0, 0.045]}><boxGeometry args={[1.46, 0.81, 0.02]} /><meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={0.9} transparent opacity={0.35} wireframe={wire} /></mesh>
          {[-0.35, 0.35].map((x) => (
            <group key={x} position={[x, 0, 0.07]}>
              {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].slice(0, 5 - r * 2).map((c) => (
                <mesh key={`${r}-${c}`} position={[(c - (4 - r * 2) / 2) * 0.075, -0.14 + r * 0.11, 0]}>
                  <boxGeometry args={[0.055, 0.055, 0.03]} />
                  <meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={2} />
                </mesh>
              )))}
            </group>
          ))}
        </group>);
      case "lidar": return <SpinningLidar wire={wire} xray={xray} />;
      case "cameras": return (
        <group>
          <mesh><boxGeometry args={[1.3, 0.14, 0.8]} />{mat("#121212")}</mesh>
          {[[-0.48, 0.28], [0.48, 0.28], [-0.48, -0.28], [0.48, -0.28]].map(([x, z], i) => (
            <group key={i} position={[x, 0.1, z]}>
              <mesh rotation={[Math.PI / 2.4, 0, 0]}><cylinderGeometry args={[0.09, 0.11, 0.14, 18]} />{mat("#2a2a2a")}</mesh>
              <mesh position={[0, 0.05, 0.05]}><sphereGeometry args={[0.055, 16, 16]} /><meshStandardMaterial color="#7ec8f7" emissive="#28773E" emissiveIntensity={0.7} /></mesh>
            </group>
          ))}
        </group>);
      case "battery": return (
        <group>
          <mesh castShadow><boxGeometry args={[1.3, 0.35, 1.1]} />{mat("#153D24")}</mesh>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, 0.22, 0]}><cylinderGeometry args={[0.07, 0.07, 0.1, 14]} />{mat("#FF8C42")}</mesh>
          ))}
          <mesh position={[0, 0.19, 0]}><boxGeometry args={[0.9, 0.03, 0.2]} /><meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.2} /></mesh>
          <Label text="MINO POWER" position={[0, 0, 0.58]} scale={0.42} color="#98FF98" />
        </group>);
      case "compute": return (
        <group>
          <mesh castShadow><boxGeometry args={[1.1, 0.3, 0.9]} />{mat("#28773E", { emissive: "#153D24", emissiveIntensity: 0.4 })}</mesh>
          {[-0.4, -0.2, 0, 0.2, 0.4].map((x) => (
            <mesh key={x} position={[x, 0.2, 0]}><boxGeometry args={[0.07, 0.12, 0.8]} />{mat("#153D24")}</mesh>
          ))}
          <mesh position={[0.35, 0.02, 0.47]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#FF69B4" emissive="#FF69B4" emissiveIntensity={1.6} /></mesh>
        </group>);
      case "wheels": return (
        <group>{[[-0.95, 0.85], [0.95, 0.85], [-0.95, -0.85], [0.95, -0.85]].map(([x, z], i) => (
          <group key={i} position={[x + Math.sign(x) * e * 0.55, 0, z]} rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow><cylinderGeometry args={[0.42, 0.42, 0.24, 32]} />{mat("#121212", { roughness: 0.85 })}</mesh>
            <mesh><torusGeometry args={[0.42, 0.045, 10, 36]} />{mat("#2a2a2a")}</mesh>
            <mesh position={[0, x > 0 ? 0.13 : -0.13, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.045, 10, 36]} /><meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={1.9} /></mesh>
            <mesh position={[0, x > 0 ? 0.13 : -0.13, 0]}><cylinderGeometry args={[0.13, 0.13, 0.05, 20]} />{mat("#F8F8F5")}</mesh>
          </group>))}
        </group>);
      case "chassis": return (
        <group>
          {[-0.62, 0.62].map((x) => (
            <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[0.16, 0.2, 2.5]} />{mat("#121212")}</mesh>
          ))}
          {[-1.0, -0.35, 0.35, 1.0].map((z) => (
            <mesh key={z} position={[0, 0.02, z]}><boxGeometry args={[1.45, 0.14, 0.18]} />{mat("#2a2a2a")}</mesh>
          ))}
          <mesh position={[0, -0.14, 0]}><boxGeometry args={[1.5, 0.06, 2.3]} /><meshStandardMaterial color="#98FF98" emissive="#28773E" emissiveIntensity={0.8} transparent opacity={0.5} wireframe={wire} /></mesh>
        </group>);
      default: return null;
    }
  };

  const dimLines = useMemo(() => ([
    { pts: [[-1.15, -0.5, -1.3], [-1.15, -0.5, 1.3]] as [number, number, number][], text: "≈104 cm long", at: [-1.35, -0.25, 0] as [number, number, number] },
    { pts: [[-0.85, -0.5, 1.65], [0.85, -0.5, 1.65]] as [number, number, number][], text: "≈68 cm wide", at: [0, -0.25, 1.85] as [number, number, number] },
    { pts: [[1.25, -0.5, 1.3], [1.25, 1.85, 1.3]] as [number, number, number][], text: "≈94 cm tall", at: [1.45, 0.7, 1.3] as [number, number, number] },
  ]), []);

  const labScale = sel.id === "wheels" ? 0.95 : sel.id === "shell" || sel.id === "chassis" ? 1.05 : 1.45;
  const labY = sel.id === "wheels" ? 0.1 : sel.id === "lid" ? -0.2 : -0.35;

  return (
    <div>
      <div className={lab ? "mino-stage-wrap mino-lab-wrap" : "mino-stage-wrap"}>
        {lab ? (
          <>
            <Canvas shadows camera={{ position: [3.4, 2.2, 4.6], fov: 40 }} dpr={[1, 1.8]}>
              <color attach="background" args={["#28773E"]} />
              <Suspense fallback={null}>
                <ambientLight intensity={1.05} />
                <directionalLight position={[5, 8, 5]} intensity={1.8} castShadow />
                <directionalLight position={[-5, 3, -4]} intensity={0.5} color="#AAF0D1" />
                <mesh position={[0, -1.05, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[2.6, 48]} /><meshStandardMaterial color="#153D24" />
                </mesh>
                {[1.5, 2.1].map((r) => (
                  <mesh key={r} position={[0, -1.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[r - 0.03, r, 64]} /><meshStandardMaterial color="#98FF98" transparent opacity={0.55} />
                  </mesh>
                ))}
                <SpinGroup scale={labScale} y={labY}>{nodeFor(sel, true)}</SpinGroup>
                <OrbitControls enablePan={false} minDistance={2.5} maxDistance={10} />
              </Suspense>
            </Canvas>
            <div className="lab-title">
              <div className="lab-eyebrow">◈ Part Lab · {selIdx + 1} / {PARTS.length}</div>
              <h3>{sel.name}</h3>
            </div>
            <div className="lab-tiles lab-tiles-left">
              <div className="lab-tile"><h4>Overview</h4><p>{sel.fn}</p><p className="lab-note">{sel.note}</p></div>
              <div className="lab-tile"><h4>Specs</h4>
                <dl><div><dt>Dimensions</dt><dd>{sel.dims}</dd></div><div><dt>Material</dt><dd>{sel.material}</dd></div><div><dt>Mass</dt><dd>{sel.mass}</dd></div></dl></div>
              <div className="lab-tile lab-price"><h4>Price estimate</h4><p className="lab-big">{sel.price}</p><p className="lab-note">Estimate only — not a quote. Confirm with suppliers before budgeting.</p></div>
            </div>
            <div className="lab-tiles lab-tiles-right">
              <div className="lab-tile"><h4>Build options</h4><ul>{sel.build.map((b) => <li key={b}>{b}</li>)}</ul></div>
              <div className="lab-tile"><h4>Manufacturing</h4><p>{sel.mfg}</p></div>
              <div className="lab-tile"><h4>Help · checklist</h4><ul>{sel.help.map((h) => <li key={h}>☐ {h}</li>)}</ul>
                <p className="lab-note"><strong>Tools:</strong> {sel.tools}</p>
                <p className="lab-note"><strong>Next step:</strong> {sel.next}</p></div>
              <div className="lab-tile"><h4>Stage gate</h4><p>Stage {stage.n} · {stage.name} — {stage.blurb}</p><p className="lab-note">{stage.gate}</p></div>
            </div>
            <div className="lab-bar">
              <button className="hud-btn" onClick={() => cycle(-1)}>← Prev</button>
              <button className="hud-btn hud-btn-pink" onClick={() => setLab(false)}>⬢ Full Mino</button>
              <button className="hud-btn" onClick={() => cycle(1)}>Next →</button>
            </div>
          </>
        ) : (
          <>
            <Canvas shadows camera={{ position: [5.8, 4.4, 7.4], fov: 42 }} dpr={[1, 1.8]}>
              <Suspense fallback={null}>
                <ambientLight intensity={0.95} />
                <directionalLight position={[6, 10, 6]} intensity={1.7} castShadow />
                <directionalLight position={[-6, 4, -4]} intensity={0.4} color="#AAF0D1" />
                <mesh position={[0, -0.56, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[5.2, 56]} /><meshStandardMaterial color="#AAF0D1" />
                </mesh>
                {[2.2, 3.4, 4.6].map((r) => (
                  <mesh key={r} position={[0, -0.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[r - 0.035, r, 64]} /><meshStandardMaterial color="#28773E" transparent opacity={0.35} />
                  </mesh>
                ))}
                {[[-4.4, 3.6, -3.4], [4.6, 4.1, -2.8], [0.5, 4.8, -4.6]].map(([x, y, z], i) => (
                  <group key={i} position={[x, y, z]}>
                    {[[0, 0, 0, 0.55], [0.55, -0.08, 0, 0.42], [-0.55, -0.1, 0, 0.4]].map(([cx, cy, cz, r], j) => (
                      <mesh key={j} position={[cx, cy, cz]}><sphereGeometry args={[r, 20, 20]} /><meshStandardMaterial color="#F8F8F5" transparent opacity={0.92} /></mesh>
                    ))}
                  </group>
                ))}
                {PARTS.map((p, i) => {
                  const t = ease(clamp01(e * 1.45 - i * 0.045));
                  const pos: [number, number, number] = [p.base[0] + p.dir[0] * t, p.base[1] + p.dir[1] * t, p.base[2] + p.dir[2] * t];
                  const dimmed = stageFocus !== null && p.stage !== stageFocus;
                  return (
                    <group key={p.id} position={pos} scale={dimmed ? 0.94 : 1}
                      onClick={(ev) => { ev.stopPropagation(); setSelected(p.id); setLab(true); }}>
                      {nodeFor(p)}
                      {selected === p.id && (
                        <mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                          <ringGeometry args={[0.85, 0.98, 48]} />
                          <meshStandardMaterial color="#FF69B4" emissive="#FF69B4" emissiveIntensity={1.4} transparent opacity={0.9} />
                        </mesh>
                      )}
                      {showLabels && e > 0.2 && (
                        <Label text={p.name} position={[0, 0.85, 0]} scale={selected === p.id ? 0.85 : 0.68}
                          color={selected === p.id ? "#FF69B4" : "#153D24"} />
                      )}
                    </group>
                  );
                })}
                {showDims && dimLines.map((d) => (
                  <group key={d.text}>
                    <Line points={d.pts} color="#153D24" lineWidth={2} dashed dashSize={0.12} gapSize={0.08} />
                    <Label text={d.text} position={d.at} scale={0.62} color="#153D24" />
                  </group>
                ))}
                <OrbitControls enablePan={false} minDistance={4} maxDistance={19} autoRotate={target === 0} autoRotateSpeed={0.7} />
              </Suspense>
            </Canvas>
            <div className="mino-view-toggles">
              {([["Labels", showLabels, () => setShowLabels(!showLabels)],
                 ["Dimensions", showDims, () => setShowDims(!showDims)],
                 ["X-ray", xray, () => setXray(!xray)],
                 ["Wireframe", wire, () => setWire(!wire)]] as const).map(([label, on, fn]) => (
                <button key={label} onClick={fn} className={on ? "chip chip-active" : "chip"} aria-pressed={on}>{label}</button>
              ))}
            </div>
            {/* JARVIS HUD — slim bottom bar, model unobstructed */}
            <div className="mino-hud">
              <button className="hud-btn" onClick={() => cycle(-1)} aria-label="Previous part">‹</button>
              <button className="hud-part" onClick={() => setLab(true)} title="Open Part Lab">
                <span className="part-dot" style={{ background: stage.color }} />
                <strong>{sel.name}</strong><span className="hud-hint">tap part = Part Lab ◈</span>
              </button>
              <button className="hud-btn" onClick={() => cycle(1)} aria-label="Next part">›</button>
              <span className="hud-sep" />
              <label className="hud-explode">Explode {Math.round(explode)}%
                <input type="range" min={0} max={100} value={target} aria-label="Explode amount"
                  onChange={(ev) => setTarget(Number(ev.target.value))} />
              </label>
              <button className="hud-btn" onClick={() => setTarget(target === 100 ? 0 : 100)}>{target === 100 ? "Assemble" : "Explode"}</button>
              <button className="hud-btn hud-btn-pink" onClick={() => { setLidOpen(!lidOpen); setSelected("lid"); }}>{lidOpen ? "Close lid" : "Open lid"}</button>
            </div>
          </>
        )}

        {/* SQUARE STAGE TILE — floating bottom-right */}
        <div className="mino-stage-tile" style={{ background: stage.color, color: stage.dark }} aria-live="polite">
          <div className="mino-stage-tile-eyebrow">Build stage</div>
          <div className="mino-stage-tile-num">{stage.n}</div>
          <div className="mino-stage-tile-name">{stage.name}</div>
          <div className="mino-stage-tile-part">{sel.name}</div>
          <div className="mino-stage-dots">
            {STAGES.map((s) => (
              <button key={s.n} aria-label={`Stage ${s.n} ${s.name}`} onClick={() => pickStage(s.n)}
                className={s.n === stage.n ? "dot dot-on" : "dot"} style={{ background: s.n === stage.n ? stage.dark : "rgba(18,18,18,.28)" }} />
            ))}
          </div>
        </div>
      </div>

      {/* Clickable stage roadmap */}
      <div className="mino-roadmap">
        {STAGES.map((s) => (
          <button key={s.n} onClick={() => pickStage(s.n)}
            className={stageFocus === s.n || sel.stage === s.n ? "mino-road-card road-on" : "mino-road-card"}
            style={{ borderColor: s.color }}>
            <span className="mino-road-num" style={{ background: s.color, color: s.dark }}>{s.n}</span>
            <strong>Stage {s.n} · {s.name}</strong>
            <span>{s.blurb}</span>
            <em>{s.gate}</em>
            <span className="muted">{PARTS.filter((p) => p.stage === s.n).length} parts</span>
          </button>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 14 }}>◈ Tony Stark mode: tap any part on Mino to enter the Part Lab — isolated spinning part, price/build/manufacturing/help tiles. Keys: ←/→ parts · Enter Part Lab · Esc back · 1/2/3 stages · E explode · O lid · L/D/X/W toggles. Prices are estimates, not quotes.</p>
    </div>
  );
}
