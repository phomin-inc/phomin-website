import { Campus3D } from "@/components/Client3D";
export const metadata = { title: "Minoverse · Phomin" };
export default function Minoverse() {
  return (<section>
    <div className="eyebrow" style={{color:"var(--green)"}}>Future Vision</div>
    <h2>The <span className="pink">Minoverse</span> campus</h2>
    <p className="lede">Minoversity — a small internship park with housing close to headquarters — plus Robotics Lab, AI Lab, Engineering, Food Tech, Library and Classrooms around the Bowl Plaza. Happy blue sky, company-color accents, only mini Mino land bots on the paths. This is the future we are building toward, stage by stage.</p>
    <Campus3D height={680} />
  </section>);
}
