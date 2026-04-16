"use client";

import { Connection, NodeData, PortType, nodeTypeColors } from "@/lib/node-editor-types";

interface ConnectionsProps {
  connections: Connection[];
  nodes: NodeData[];
  getPortPosition: (
    nodeId: string,
    portId: string,
    isOutput: boolean
  ) => { x: number; y: number } | null;
  pendingConnection: {
    sourceNodeId: string;
    sourcePortId: string;
    isOutput: boolean;
    mouseX: number;
    mouseY: number;
  } | null;
}

function getNodeColor(nodes: NodeData[], nodeId: string): string {
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return '#9ca3af';
  return nodeTypeColors[node.type].hex;
}

function getPortType(nodes: NodeData[], nodeId: string, portId: string): PortType {
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return 'any';
  
  const input = node.inputs.find((p) => p.id === portId);
  if (input) return input.type;
  
  const output = node.outputs.find((p) => p.id === portId);
  if (output) return output.type;
  
  return 'any';
}

function ConnectionPath({
  startX,
  startY,
  endX,
  endY,
  sourceColor,
  targetColor,
  portType,
  isActive = false,
}: {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  sourceColor: string;
  targetColor: string;
  portType: PortType;
  isActive?: boolean;
}) {
  // Calculate control points for a smooth bezier curve
  const dx = endX - startX;
  const controlOffset = Math.min(Math.abs(dx) * 0.5, 150);
  
  const path = `M ${startX} ${startY} C ${startX + controlOffset} ${startY}, ${endX - controlOffset} ${endY}, ${endX} ${endY}`;
  
  const gradientId = `gradient-${startX}-${startY}-${endX}-${endY}-${sourceColor}-${targetColor}`.replace(/[.#]/g, '-');

  return (
    <g>
      {/* Glow effect */}
      <path
        d={path}
        fill="none"
        stroke={sourceColor}
        strokeWidth={isActive ? 8 : 6}
        strokeLinecap="round"
        opacity={0.25}
        filter="url(#glow)"
      />
      {/* Secondary glow for depth */}
      <path
        d={path}
        fill="none"
        stroke={targetColor}
        strokeWidth={isActive ? 5 : 4}
        strokeLinecap="round"
        opacity={0.15}
        filter="url(#glow)"
      />
      {/* Main line with gradient from source to target node color */}
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={sourceColor} />
          <stop offset="50%" stopColor={blendColors(sourceColor, targetColor)} />
          <stop offset="100%" stopColor={targetColor} />
        </linearGradient>
      </defs>
      <path
        d={path}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={isActive ? 3 : 2.5}
        strokeLinecap="round"
        className={isActive ? "animate-pulse" : ""}
      />
      {/* Animated flow dots for exec connections */}
      {portType === 'exec' && (
        <>
          <circle r="3" fill="white" opacity="0.9">
            <animateMotion dur="1.5s" repeatCount="indefinite" path={path} />
          </circle>
          <circle r="3" fill="white" opacity="0.5">
            <animateMotion dur="1.5s" repeatCount="indefinite" path={path} begin="0.75s" />
          </circle>
        </>
      )}
    </g>
  );
}

// Simple color blending function
function blendColors(color1: string, color2: string): string {
  const hex1 = color1.replace('#', '');
  const hex2 = color2.replace('#', '');
  
  const r1 = parseInt(hex1.substring(0, 2), 16);
  const g1 = parseInt(hex1.substring(2, 4), 16);
  const b1 = parseInt(hex1.substring(4, 6), 16);
  
  const r2 = parseInt(hex2.substring(0, 2), 16);
  const g2 = parseInt(hex2.substring(2, 4), 16);
  const b2 = parseInt(hex2.substring(4, 6), 16);
  
  const r = Math.round((r1 + r2) / 2);
  const g = Math.round((g1 + g2) / 2);
  const b = Math.round((b1 + b2) / 2);
  
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function Connections({
  connections,
  nodes,
  getPortPosition,
  pendingConnection,
}: ConnectionsProps) {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Existing connections */}
      {connections.map((conn) => {
        const sourcePos = getPortPosition(conn.sourceNodeId, conn.sourcePortId, true);
        const targetPos = getPortPosition(conn.targetNodeId, conn.targetPortId, false);

        if (!sourcePos || !targetPos) return null;

        const portType = getPortType(nodes, conn.sourceNodeId, conn.sourcePortId);
        const sourceColor = getNodeColor(nodes, conn.sourceNodeId);
        const targetColor = getNodeColor(nodes, conn.targetNodeId);

        return (
          <ConnectionPath
            key={conn.id}
            startX={sourcePos.x}
            startY={sourcePos.y}
            endX={targetPos.x}
            endY={targetPos.y}
            sourceColor={sourceColor}
            targetColor={targetColor}
            portType={portType}
          />
        );
      })}

      {/* Pending connection while dragging */}
      {pendingConnection && (() => {
        const portPos = getPortPosition(
          pendingConnection.sourceNodeId,
          pendingConnection.sourcePortId,
          pendingConnection.isOutput
        );

        if (!portPos) return null;

        const portType = getPortType(
          nodes,
          pendingConnection.sourceNodeId,
          pendingConnection.sourcePortId
        );
        
        const sourceColor = getNodeColor(nodes, pendingConnection.sourceNodeId);

        const startX = pendingConnection.isOutput ? portPos.x : pendingConnection.mouseX;
        const startY = pendingConnection.isOutput ? portPos.y : pendingConnection.mouseY;
        const endX = pendingConnection.isOutput ? pendingConnection.mouseX : portPos.x;
        const endY = pendingConnection.isOutput ? pendingConnection.mouseY : portPos.y;

        return (
          <ConnectionPath
            startX={startX}
            startY={startY}
            endX={endX}
            endY={endY}
            sourceColor={sourceColor}
            targetColor={sourceColor}
            portType={portType}
            isActive
          />
        );
      })()}
    </svg>
  );
}
