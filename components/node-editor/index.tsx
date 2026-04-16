"use client";

import { Toolbar } from "./toolbar";
import { Sidebar } from "./sidebar";
import { Canvas } from "./canvas";
import { cn } from "@/lib/utils";

export function NodeEditor() {
  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 bg-sidebar border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <span className="text-xs font-bold text-white">N</span>
            </div>
            <span className="text-sm font-semibold text-foreground">NodeFlow</span>
          </div>
          <span className="text-xs text-muted-foreground/50">|</span>
          <span className="text-xs text-muted-foreground">Player Controller</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-emerald-400 font-medium">Synced</span>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <Toolbar />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Canvas */}
        <Canvas className="flex-1" />
      </div>

      {/* Status bar */}
      <footer className={cn(
        "flex items-center justify-between px-4 py-1.5",
        "bg-sidebar/80 border-t border-border/50",
        "text-[10px] text-muted-foreground/60"
      )}>
        <div className="flex items-center gap-4">
          <span>6 Nodes</span>
          <span>6 Connections</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Last saved: 2 min ago</span>
          <span>v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}
