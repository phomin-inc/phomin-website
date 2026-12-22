import { MinoExploded } from "@/components/Client3D";
export const metadata = { title: "Mino V1 — 3D Exploded View · Phomin" };
export default function MinoV1() {
  return (<section>
    <div className="eyebrow" style={{color:"var(--green)"}}>Mino V1 · Canonical Look</div>
    <h2>Meet <span className="pink">Mino.</span></h2>
    <p className="lede">White boxy body, black openable top lid, green pixel-triangle eyes, lidar puck, MINO wordmark, green wheel glow. Tap any part to enter the Part Lab — isolated spinning part with price, build, manufacturing and help tiles. 11 labelled parts, each mapped to its build stage: shell mockup → remote-control prototype → supervised autonomy → pilot fleet. Robots are not a Phase I launch dependency; founder-led deliveries come first.</p>
    <MinoExploded />
  </section>);
}
