"use client";
import React, { useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { useShallow } from "zustand/react/shallow";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useStore } from "./types";
import { Loader2, Redo2, Save, Undo } from "lucide-react";
import { useSession } from "next-auth/react";
import { Scene } from "./manHole";
type HtmlUIProps = {
  setTrigger: React.Dispatch<React.SetStateAction<boolean>>;
};

function HtmlUI({ setTrigger }: HtmlUIProps) {
  const { undo, redo, canUndo, canRedo } = useStore(
    useShallow((state) => ({
      undo: state.undo,
      redo: state.redo,
      canUndo: state.undoStack.length > 0,
      canRedo: state.redoStack.length > 0,
    })),
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "y") {
        redo();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  return (
    <div className="absolute top-4 right-4 z-10 flex gap-2 rounded-2xl bg-white/50 p-2 shadow-lg backdrop-blur-md transition-all hover:bg-white/80">
      <button
        className={`group flex items-center justify-center rounded-xl p-3 transition-colors ${
          !canUndo
            ? "cursor-not-allowed opacity-30"
            : "hover:bg-purple-100 hover:text-purple-600 active:scale-95"
        }`}
        onClick={undo}
        disabled={!canUndo}
        title="元に戻す (Ctrl+Z)"
      >
        <Undo size={20} strokeWidth={2.5} />
      </button>
      <div className="my-2 w-px bg-gray-300/50"></div>
      <button
        className={`group flex items-center justify-center rounded-xl p-3 transition-colors ${
          !canRedo
            ? "cursor-not-allowed opacity-30"
            : "hover:bg-purple-100 hover:text-purple-600 active:scale-95"
        }`}
        onClick={redo}
        disabled={!canRedo}
        title="やり直す (Ctrl+Shift+Z)"
      >
        <Redo2 size={20} strokeWidth={2.5} />
      </button>
      <div className="my-2 w-px bg-gray-300/50"></div>
      <button
        className="group flex items-center justify-center rounded-xl p-3 transition-colors hover:bg-blue-100 hover:text-blue-600 active:scale-95"
        onClick={() => setTrigger(true)}
        title="保存・エクスポート"
      >
        <Save size={20} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// Main App

export default function Customize() {
  const [trigger, setTrigger] = useState<boolean>(false);
  const { data: session, status } = useSession();

  return (
    <MainNavgation>
      {status === "authenticated" ? (
        <div className="nv relative w-screen overflow-hidden bg-zinc-100">
          <HtmlUI setTrigger={setTrigger} />
          <Canvas
            className="block"
            shadows
            style={{
              width: "100%",
              height: "100%",
            }}
          >
            <color attach="background" args={["#f0f0f0"]} />
            {/* Background Gradient similar to Radial but using Fog for depth */}
            <fog attach="fog" args={["#f0f0f0", 20, 50]} />
            <Scene trigger={trigger} onSaveComplete={() => setTrigger(false)} />
          </Canvas>
          {trigger && (
            <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-4 shadow-2xl">
                <Loader2 className="animate-spin text-blue-500" size={32} />
                <p className="text-sm font-medium text-gray-600">Saving...</p>
              </div>
            </div>
          )}
        </div>
      ) : status === "loading" ? (
        <div className="nv flex w-full flex-col items-center justify-center bg-zinc-50 text-2xl text-gray-400">
          <Loader2 className="mb-4 animate-spin opacity-50" size={48} />
          <span className="text-sm font-light tracking-widest">LOADING</span>
        </div>
      ) : null}
    </MainNavgation>
  );
}
