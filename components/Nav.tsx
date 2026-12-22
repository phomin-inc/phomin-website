"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
const LINKS = [["Home","/"],["Mino V1","/mino-v1"],["Minoverse","/minoverse"],["Zero to Hero","/#zero-to-hero"]] as const;
export default function Nav(){
  const path = usePathname(); const [open,setOpen]=useState(false);
  return (<header className="nav">
    <Link href="/" className="brand"><Image src="/phomin-icon.jpg" alt="Phomin" width={40} height={40} style={{borderRadius:10}}/><span>phomin.</span></Link>
    <button className="burger" aria-label="Menu" onClick={()=>setOpen(!open)}>☰</button>
    <nav className={open?"links open":"links"}>
      {LINKS.map(([label,href])=>(<Link key={href} href={href} onClick={()=>setOpen(false)} className={path===href?"active":""}>{label}</Link>))}
      <a href="mailto:hello@phomin.ai?subject=Phomin%20waitlist" className="btn btn-pink" style={{padding:"10px 18px"}}>Join the waitlist</a>
    </nav>
  </header>);
}
