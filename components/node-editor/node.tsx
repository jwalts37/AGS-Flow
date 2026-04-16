"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NodeData,
  Port,
  nodeTypeColors,
  portTypeColors,
} from "@/lib/node-editor-types";

interface NodeProps {
  node: NodeData;
  isSelected: boolean;
  onSelect: () => void;
  onDragStart: (e: React.MouseEvent) => void;
  onPortMouseDown: (nodeId: string, portId: string, isOutput: boolean) => void;
  onPortMouseUp: (nodeId: string, portId: string, isOutput: boolean) => void;
  onToggleCollapse: () => void;
  getPortPosition: (
    nodeId: string,
    portId: string,
    isOutput: boolean
  ) => { x: number; y: number } | null;
}

const nodeTypeIcons: Record<string, string> = {
  flow: "⬡",
  data: "◈",
  event: "⚡",
  function: "ƒ",
  output: "→",
};

function PortDot({
  port,
  isOutput,
  nodeId,
  onMouseDown,
  onMouseUp,
}: {
  port: Port;
  isOutput: boolean;
  nodeId: string;
  onMouseDown: (nodeId: string, portId: string, isOutput: boolean) => void;
  onMouseUp: (nodeId: string, portId: string, isOutput: boolean) => void;
}) {
  const isExec = port.type === "exec";

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        isOutput ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div
        data-port-id={port.id}
        data-port-output={isOutput}
        data-node-id={nodeId}
        onMouseDown={(e) => {
          e.stopPropagation();
          onMouseDown(nodeId, port.id, isOutput);
        }}
        onMouseUp={(e) => {
          e.stopPropagation();
          onMouseUp(nodeId, port.id, isOutput);
        }}
        className={cn(
          "relative cursor-crosshair transition-all duration-200",
          isExec
            ? "w-3.5 h-3.5 rotate-45 border-2 border-white/80 hover:border-white hover:scale-125"
            : "w-3 h-3 rounded-full hover:scale-125",
          !isExec && portTypeColors[port.type],
          port.connected && "ring-2 ring-white/30 ring-offset-1 ring-offset-transparent"
        )}
      >
        {/* Glow effect on hover */}
        <div
          className={cn(
            "absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity blur-sm",
            portTypeColors[port.type]
          )}
        />
      </div>
      <span className="text-xs text-muted-foreground/80">{port.name}</span>
    </div>
  );
}

export function Node({
  node,
  isSelected,
  onSelect,
  onDragStart,
  onPortMouseDown,
  onPortMouseUp,
  onToggleCollapse,
}: NodeProps) {
  const colors = nodeTypeColors[node.type];

  return (
    <div
      className={cn(
        "absolute select-none",
        "min-w-[200px] rounded-lg",
        "transition-all duration-200"
      )}
      style={{
        left: node.x,
        top: node.y,
        transform: "translate(0, 0)",
        // Tight black drop shadow
        boxShadow: isSelected 
          ? `0 4px 12px rgba(0, 0, 0, 0.8), 0 2px 4px rgba(0, 0, 0, 0.9), 0 0 20px ${colors.hex}60, 0 0 40px ${colors.hex}30`
          : '0 4px 12px rgba(0, 0, 0, 0.7), 0 2px 4px rgba(0, 0, 0, 0.8)',
      }}
      onMouseDown={(e) => {
        onSelect();
        onDragStart(e);
      }}
    >
      {/* Glossy border overlay */}
      <div 
        className="absolute inset-0 rounded-lg pointer-events-none"
        style={{
          border: '1px solid transparent',
          background: `linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 50%, rgba(0,0,0,0.1) 100%) border-box`,
          WebkitMask: 'linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      
      {/* Inner glossy highlight on edges */}
      <div 
        className="absolute inset-0 rounded-lg pointer-events-none"
        style={{
          boxShadow: `
            inset 0 1px 0 0 rgba(255, 255, 255, 0.15),
            inset 1px 0 0 0 rgba(255, 255, 255, 0.08),
            inset 0 -1px 0 0 rgba(0, 0, 0, 0.3),
            inset -1px 0 0 0 rgba(0, 0, 0, 0.2)
          `,
        }}
      />
      
      {/* Selection glow ring */}
      {isSelected && (
        <div 
          className="absolute -inset-[2px] rounded-lg pointer-events-none"
          style={{
            border: `2px solid ${colors.hex}`,
            boxShadow: `0 0 15px ${colors.hex}80, inset 0 0 15px ${colors.hex}20`,
          }}
        />
      )}

      {/* Title Bar - Glass gradient */}
      <div
        className="relative rounded-t-lg overflow-hidden"
        style={{
          background: `linear-gradient(180deg, ${colors.hex}40 0%, ${colors.hex}20 50%, ${colors.hex}10 100%)`,
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Glass reflection on titlebar */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 40%, transparent 60%)',
          }}
        />
        <div className="relative flex items-center gap-2 px-3 py-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse();
            }}
            className="text-white/60 hover:text-white transition-colors"
          >
            {node.collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <span className="text-sm opacity-70">{nodeTypeIcons[node.type]}</span>
          <span className="text-sm font-medium text-white/95">
            {node.title}
          </span>
        </div>
      </div>

      {/* Body - Transparent glass */}
      {!node.collapsed && (
        <div 
          className="relative px-3 py-3 space-y-2 rounded-b-lg"
          style={{
            background: 'rgba(20, 25, 35, 0.75)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Subtle glass reflection on body */}
          <div 
            className="absolute inset-0 rounded-b-lg pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 30%)',
            }}
          />
          
          {/* Input/Output rows */}
          <div className="relative flex justify-between gap-8">
            {/* Inputs */}
            <div className="space-y-2">
              {node.inputs.map((port) => (
                <PortDot
                  key={port.id}
                  port={port}
                  isOutput={false}
                  nodeId={node.id}
                  onMouseDown={onPortMouseDown}
                  onMouseUp={onPortMouseUp}
                />
              ))}
            </div>

            {/* Outputs */}
            <div className="space-y-2">
              {node.outputs.map((port) => (
                <PortDot
                  key={port.id}
                  port={port}
                  isOutput={true}
                  nodeId={node.id}
                  onMouseDown={onPortMouseDown}
                  onMouseUp={onPortMouseUp}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Collapsed body styling */}
      {node.collapsed && (
        <div 
          className="h-1 rounded-b-lg"
          style={{
            background: 'rgba(20, 25, 35, 0.75)',
          }}
        />
      )}
    </div>
  );
}
