"use client";

import {
  Plus,
  Search,
  Play,
  Square,
  Save,
  Download,
  Settings,
  Layers,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  className?: string;
}

function ToolbarDivider() {
  return <div className="w-px h-6 bg-border/50" />;
}

function ToolbarButton({
  icon: Icon,
  label,
  active,
  onClick,
  variant = "default",
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick?: () => void;
  variant?: "default" | "success" | "danger";
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className={cn(
        "h-8 px-2.5 gap-1.5 text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all",
        active && "bg-primary/20 text-primary hover:bg-primary/30",
        variant === "success" && "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10",
        variant === "danger" && "text-red-400 hover:text-red-300 hover:bg-red-500/10"
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="text-xs font-medium hidden sm:inline">{label}</span>
    </Button>
  );
}

export function Toolbar({ className }: ToolbarProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 px-3 py-2",
        "bg-secondary/50 backdrop-blur-xl border-b border-border/50",
        className
      )}
    >
      {/* File operations */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={Save} label="Save" />
        <ToolbarButton icon={Download} label="Export" />
      </div>

      <ToolbarDivider />

      {/* Edit operations */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={Undo} label="Undo" />
        <ToolbarButton icon={Redo} label="Redo" />
      </div>

      <ToolbarDivider />

      {/* Add nodes */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={Plus} label="Add Node" />
        <ToolbarButton icon={Search} label="Search" />
      </div>

      <ToolbarDivider />

      {/* Playback controls */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={Play} label="Run" variant="success" />
        <ToolbarButton icon={Square} label="Stop" variant="danger" />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* View controls */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={ZoomOut} label="" />
        <ToolbarButton icon={ZoomIn} label="" />
        <ToolbarButton icon={Maximize2} label="" />
      </div>

      <ToolbarDivider />

      {/* Panel toggles */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={Layers} label="Layers" />
        <ToolbarButton icon={Settings} label="Settings" />
      </div>
    </div>
  );
}
