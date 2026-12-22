import Image from "next/image";
import Link from "next/link";
import { Campus3D } from "@/components/Client3D";

const MILESTONES = [
  ["01", "Foundation", "Incorporation, banking & ownership."],
  ["02", "Validation", "First 100 independent deliveries."],
  ["03", "Merchant Acquisition", "First 10 restaurant partners."],
  ["04", "Digital Infrastructure", "Customer, runner & merchant platforms."],
  ["05", "Robotics", "First functional MINO prototype."],
  ["06", "Integration", "First successful human-to-MINO delivery."],
  ["07", "Traction", "1,000 completed orders and recurring customers."],
  ["08", "Hero", "Evidence supporting a $1,000,000 valuation."],
];

export default function Home() {
  return (
    <>
      <div className="hero">
        <Image className="bg" src="/hero-mino-times-square.webp" alt="Mino robot and Phomin bag in Times Square" fill priority sizes="100vw" />
        <div className="shade" />
        <div className="copy">
          <div className="eyebrow">Designer Food Delivery · San Francisco</div>
          <h1>Pho in minutes.<br /><span className="pink">More than pho.</span></h1>
          <p>Sealed green bags today, Mino robots tomorrow. Robotics-first last-mile delivery, founder-led from San Francisco — one restaurant, one sealed bag, kitchen to customer as quick and hygienic as logistically possible.</p>
          <div className="cta">
            <a className="btn btn-pink" href="mailto:hello@phomin.ai?subject=Phomin%20waitlist">Join the waitlist →</a>
            <a className="btn btn-ghost" href="mailto:hello@phomin.ai?subject=Partner%20with%20Phomin">Partner with us</a>
          </div>
          <p style={{ marginTop: 26 }}><Link href="/minoverse" style={{ color: "var(--mint)", fontWeight: 800 }}>Enter the Minoverse ↓</Link></p>
        </div>
      </div>

      <div className="marquee">CLEAN LABELLED DATA ✦ PHO IN MINUTES ✦ SUSHI IN MINUTES ✦ JOLLOF IN MINUTES ✦ PIZZA IN MINUTES ✦ TACOS IN MINUTES ✦&nbsp;</div>

      <section id="minoverse">
        <h2>Welcome to the <span className="pink">Minoverse.</span></h2>
        <p className="lede">A happy blue-sky campus of the future — Minoversity HQ, Robotics and AI labs, Food Tech, and mini Mino land bots rolling the paths. Future vision, built stage by stage from real deliveries.</p>
        <Campus3D />
      </section>

      <section id="zero-to-hero">
        <h2>Zero to Hero · Project 1,000</h2>
        <p className="lede">Capital-efficient, evidence at every stage. The objective is not simply to declare Phomin a million-dollar company — it is to build a company capable of justifying a million-dollar valuation.</p>
        <div className="grid">
          {MILESTONES.map(([n, t, d]) => (
            <div className="card" key={n}><div className="num">{n}</div><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section>
        <h2>Brand Ubiquity</h2>
        <p className="lede">Curiosity and recognition over direct advertising. Campaign 001 “Pho in Minutes” and Campaign 002 “MINO” run together — stickers and QR codes, restaurant windows, sealed green bags, apparel, and Mino himself, until the whole city knows the bag.</p>
        <div className="grid">
          <div className="card"><h3>Pho in minutes</h3><p>Adaptable across cuisines: sushi, pizza, tacos, jollof — in minutes.</p></div>
          <div className="card"><h3>Designer delivery</h3><p>Premium, recognizable packaging. Sealed fresh, every order.</p></div>
          <div className="card"><h3>Mino Storytime</h3><p>Character-driven cartoon commercials starring the mini land bots.</p></div>
        </div>
      </section>

      <section>
        <h2>Clean Labelled Data</h2>
        <p className="lede">Every order is instrumented from order #1: placed → merchant confirmed → ready (promised vs actual) → pickup wait → handoff and mode-switch → door → outcome, with reason codes, seal-intact checks and contribution per order. Project 1,000 builds two assets: the delivery business and a proprietary labelled last-mile dataset. Consent in terms, pseudonymous IDs, anonymized before outside use — never raw customer data for sale.</p>
        <div className="cta">
          <Link className="btn" href="/mino-v1">Meet Mino V1 in 3D</Link>
          <Link className="btn btn-pink" href="/minoverse">Explore the Minoverse</Link>
        </div>
      </section>
    </>
  );
}
