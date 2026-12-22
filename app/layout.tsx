import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";
export const metadata: Metadata = {
  title: "Phomin — Pho in minutes. More than pho.",
  description: "Designer food delivery in San Francisco. Sealed green bags today, Mino robots tomorrow.",
  icons: { icon: "/phomin-icon.jpg" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><Nav /><main>{children}</main>
    <footer className="footer"><strong>phomin.</strong> Pho in minutes. More than pho. · Minoverse &amp; Mino fleet are future vision. · © 2026 Phomin</footer>
  </body></html>);
}
