"use client";

import { useState } from "react";
import {
  ChevronRight,
  Workflow,
  Database,
  Zap,
  FunctionSquare,
  ArrowRightFromLine,
  GripVertical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NodeType } from "@/lib/node-editor-types";

interface SidebarProps {
  className?: string;
}

interface NodeCategory {
  name: string;
  icon: React.ElementType;
  type: NodeType;
  color: string;
  nodes: { name: string; description: string }[];
}

const categories: NodeCategory[] = [
  {
    name: "Flow Control",
    icon: Workflow,
    type: "flow",
    color: "text-blue-400",
    nodes: [
      { name: "Branch", description: "Conditional execution" },
      { name: "Sequence", description: "Execute in order" },
      { name: "For Loop", description: "Iterate over array" },
      { name: "While Loop", description: "Loop with condition" },
      { name: "Delay", description: "Wait before continuing" },
    ],
  },
  {
    name: "Data",
    icon: Database,
    type: "data",
    color: "text-emerald-400",
    nodes: [
      { name: "Get Variable", description: "Read from storage" },
      { name: "Set Variable", description: "Write to storage" },
      { name: "Array", description: "Create array" },
      { name: "Object", description: "Create object" },
      { name: "Transform", description: "Map/filter data" },
    ],
  },
  {
    name: "Events",
    icon: Zap,
    type: "event",
    color: "text-orange-400",
    nodes: [
      { name: "On Start", description: "Run on initialization" },
      { name: "On Update", description: "Run every frame" },
      { name: "On Input", description: "Handle user input" },
      { name: "On Collision", description: "Physics events" },
      { name: "Custom Event", description: "User-defined event" },
    ],
  },
  {
    name: "Functions",
    icon: FunctionSquare,
    type: "function",
    color: "text-violet-400",
    nodes: [
      { name: "Math", description: "Arithmetic operations" },
      { name: "String", description: "Text manipulation" },
      { name: "Compare", description: "Comparison operators" },
      { name: "Logic", description: "Boolean operations" },
      { name: "Random", description: "Random generation" },
    ],
  },
  {
    name: "Output",
    icon: ArrowRightFromLine,
    type: "output",
    color: "text-amber-400",
    nodes: [
      { name: "Print", description: "Log to console" },
      { name: "Spawn", description: "Create object" },
      { name: "Destroy", description: "Remove object" },
      { name: "Play Sound", description: "Audio playback" },
      { name: "Set Property", description: "Modify values" },
    ],
  },
];

function CategorySection({ category }: { category: NodeCategory }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="border-b border-border/30 last:border-b-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2.5",
          "text-sm font-medium text-foreground/90",
          "hover:bg-white/[0.03] transition-colors"
        )}
      >
        <ChevronRight
          className={cn(
            "w-4 h-4 text-muted-foreground transition-transform",
            isOpen && "rotate-90"
          )}
        />
        <category.icon className={cn("w-4 h-4", category.color)} />
        <span>{category.name}</span>
        <span className="ml-auto text-xs text-muted-foreground/60">
          {category.nodes.length}
        </span>
      </button>

      {isOpen && (
        <div className="pb-2">
          {category.nodes.map((node) => (
            <div
              key={node.name}
              draggable
              className={cn(
                "group flex items-center gap-2 mx-2 px-2 py-1.5 rounded-md",
                "cursor-grab active:cursor-grabbing",
                "hover:bg-white/[0.05] transition-colors"
              )}
            >
              <GripVertical className="w-3 h-3 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-foreground/80">
                  {node.name}
                </div>
                <div className="text-[10px] text-muted-foreground/60 truncate">
                  {node.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ className }: SidebarProps) {
  return (
    <div
      className={cn(
        "flex flex-col w-56 bg-sidebar border-r border-border/50",
        "backdrop-blur-xl",
        className
      )}
    >
      {/* Header */}
      <div className="px-3 py-3 border-b border-border/50">
        <h2 className="text-sm font-semibold text-foreground/90">Node Library</h2>
        <p className="text-xs text-muted-foreground/60 mt-0.5">
          Drag nodes to canvas
        </p>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-border/30">
        <input
          type="text"
          placeholder="Search nodes..."
          className={cn(
            "w-full px-3 py-1.5 rounded-md text-xs",
            "bg-input/50 border border-border/50",
            "placeholder:text-muted-foreground/40",
            "focus:outline-none focus:ring-1 focus:ring-primary/50",
            "transition-all"
          )}
        />
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto">
        {categories.map((category) => (
          <CategorySection key={category.name} category={category} />
        ))}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-border/30">
        <div className="text-[10px] text-muted-foreground/50 text-center">
          {categories.reduce((acc, cat) => acc + cat.nodes.length, 0)} nodes
          available
        </div>
      </div>
    </div>
  );
}
