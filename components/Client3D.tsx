"use client";
import dynamic from "next/dynamic";
export const Campus3D = dynamic(() => import("./Campus3D"), { ssr: false, loading: () => <div className="loading3d">Loading Minoverse…</div> });
export const MinoExploded = dynamic(() => import("./MinoExploded"), { ssr: false, loading: () => <div className="loading3d">Loading Mino V1…</div> });
