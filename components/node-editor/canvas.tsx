"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { Node } from "./node";
import { Connections } from "./connections";
import { Minimap } from "./minimap";
import {
  NodeData,
  Connection,
  initialNodes,
  initialConnections,
} from "@/lib/node-editor-types";

interface CanvasProps {
  className?: string;
}

export function Canvas({ className }: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [nodes, setNodes] = useState<NodeData[]>(initialNodes);
  const [connections, setConnections] = useState<Connection[]>(initialConnections);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Pan and zoom state
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Node dragging state
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Connection dragging state
  const [pendingConnection, setPendingConnection] = useState<{
    sourceNodeId: string;
    sourcePortId: string;
    isOutput: boolean;
    mouseX: number;
    mouseY: number;
  } | null>(null);

  // Get port position in canvas coordinates
  const getPortPosition = useCallback(
    (nodeId: string, portId: string, isOutput: boolean) => {
      const portElement = document.querySelector(
        `[data-port-id="${portId}"][data-node-id="${nodeId}"][data-port-output="${isOutput}"]`
      ) as HTMLElement;

      if (!portElement || !canvasRef.current) return null;

      const canvasRect = canvasRef.current.getBoundingClientRect();
      const portRect = portElement.getBoundingClientRect();

      return {
        x: (portRect.left + portRect.width / 2 - canvasRect.left) / zoom,
        y: (portRect.top + portRect.height / 2 - canvasRect.top) / zoom,
      };
    },
    [zoom]
  );

  // Handle mouse wheel for zooming
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((prev) => Math.min(Math.max(prev * delta, 0.25), 2));
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      return () => container.removeEventListener("wheel", handleWheel);
    }
  }, [handleWheel]);

  // Handle canvas pan start
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.target === canvasRef.current)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      setSelectedNodeId(null);
    }
  };

  // Handle mouse move for panning, node dragging, and connection dragging
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning) {
        setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      }

      if (draggedNode && canvasRef.current) {
        const canvasRect = canvasRef.current.getBoundingClientRect();
        const newX = (e.clientX - canvasRect.left) / zoom - dragOffset.x;
        const newY = (e.clientY - canvasRect.top) / zoom - dragOffset.y;

        setNodes((prev) =>
          prev.map((node) =>
            node.id === draggedNode ? { ...node, x: newX, y: newY } : node
          )
        );
      }

      if (pendingConnection && canvasRef.current) {
        const canvasRect = canvasRef.current.getBoundingClientRect();
        setPendingConnection((prev) =>
          prev
            ? {
                ...prev,
                mouseX: (e.clientX - canvasRect.left) / zoom,
                mouseY: (e.clientY - canvasRect.top) / zoom,
              }
            : null
        );
      }
    },
    [isPanning, panStart, draggedNode, dragOffset, zoom, pendingConnection]
  );

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    setDraggedNode(null);
    setPendingConnection(null);
  }, []);

  // Handle node drag start
  const handleNodeDragStart = useCallback(
    (nodeId: string, e: React.MouseEvent) => {
      if (!canvasRef.current) return;

      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return;

      const canvasRect = canvasRef.current.getBoundingClientRect();
      const mouseX = (e.clientX - canvasRect.left) / zoom;
      const mouseY = (e.clientY - canvasRect.top) / zoom;

      setDraggedNode(nodeId);
      setDragOffset({ x: mouseX - node.x, y: mouseY - node.y });
    },
    [nodes, zoom]
  );

  // Handle port mouse down (start creating connection)
  const handlePortMouseDown = useCallback(
    (nodeId: string, portId: string, isOutput: boolean) => {
      if (!canvasRef.current) return;

      const portPos = getPortPosition(nodeId, portId, isOutput);
      if (!portPos) return;

      setPendingConnection({
        sourceNodeId: nodeId,
        sourcePortId: portId,
        isOutput,
        mouseX: portPos.x,
        mouseY: portPos.y,
      });
    },
    [getPortPosition]
  );

  // Handle port mouse up (complete connection)
  const handlePortMouseUp = useCallback(
    (nodeId: string, portId: string, isOutput: boolean) => {
      if (!pendingConnection) return;

      // Can't connect to same node
      if (pendingConnection.sourceNodeId === nodeId) {
        setPendingConnection(null);
        return;
      }

      // Must connect output to input or vice versa
      if (pendingConnection.isOutput === isOutput) {
        setPendingConnection(null);
        return;
      }

      const sourceNodeId = pendingConnection.isOutput
        ? pendingConnection.sourceNodeId
        : nodeId;
      const sourcePortId = pendingConnection.isOutput
        ? pendingConnection.sourcePortId
        : portId;
      const targetNodeId = pendingConnection.isOutput
        ? nodeId
        : pendingConnection.sourceNodeId;
      const targetPortId = pendingConnection.isOutput
        ? portId
        : pendingConnection.sourcePortId;

      // Check if connection already exists
      const exists = connections.some(
        (c) =>
          c.sourceNodeId === sourceNodeId &&
          c.sourcePortId === sourcePortId &&
          c.targetNodeId === targetNodeId &&
          c.targetPortId === targetPortId
      );

      if (!exists) {
        setConnections((prev) => [
          ...prev,
          {
            id: `conn-${Date.now()}`,
            sourceNodeId,
            sourcePortId,
            targetNodeId,
            targetPortId,
          },
        ]);
      }

      setPendingConnection(null);
    },
    [pendingConnection, connections]
  );

  // Handle node collapse toggle
  const handleToggleCollapse = useCallback((nodeId: string) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId ? { ...node, collapsed: !node.collapsed } : node
      )
    );
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-background ${className}`}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Grid Background with Uniform Color and Intersection Dots */}
      <div
        className="absolute inset-0"
        style={{
          background: `rgba(100, 130, 160, 0.12)`,
        }}
      >
        {/* Grid Lines and Intersection Dots */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(120, 150, 180, 0.15) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(120, 150, 180, 0.15) 1px, transparent 1px),
              radial-gradient(circle, rgba(200, 220, 240, 0.8) 1.25px, transparent 1.25px)
            `,
            backgroundSize: `${40 * zoom}px ${40 * zoom}px, ${40 * zoom}px ${40 * zoom}px, ${40 * zoom}px ${40 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px, ${pan.x}px ${pan.y}px, ${pan.x + 20 * zoom}px ${pan.y + 20 * zoom}px`,
          }}
        />
      </div>

      {/* Center Spotlight - Brighter glow in center */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: `
            radial-gradient(ellipse 60% 50% at center, rgba(200, 220, 245, 0.22) 0%, rgba(160, 190, 225, 0.12) 35%, transparent 70%)
          `,
        }}
      />
      
      {/* Viewport Vignette Overlay - Fixed to viewing window, spotlight effect */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 0%, transparent 40%, rgba(0, 0, 0, 0.6) 100%)",
          boxShadow: `
            inset 0 0 40px 10px rgba(0, 0, 0, 0.9),
            inset 0 0 80px 20px rgba(0, 0, 0, 0.5)
          `,
        }}
      />
      
      {/* Gloss border/stroke for 3D edge effect */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          border: "1px solid transparent",
          borderImage: "linear-gradient(135deg, rgba(180, 200, 220, 0.4) 0%, rgba(100, 120, 140, 0.15) 50%, rgba(60, 80, 100, 0.3) 100%) 1",
          boxShadow: `
            inset 0 1px 0 0 rgba(200, 220, 240, 0.15),
            inset 1px 0 0 0 rgba(200, 220, 240, 0.1),
            inset 0 -1px 0 0 rgba(0, 0, 0, 0.3),
            inset -1px 0 0 0 rgba(0, 0, 0, 0.2)
          `,
        }}
      />

      {/* Pannable/Zoomable Canvas */}
      <div
        ref={canvasRef}
        className="absolute inset-0"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      >
        {/* Connections */}
        <Connections
          connections={connections}
          nodes={nodes}
          getPortPosition={getPortPosition}
          pendingConnection={pendingConnection}
        />

        {/* Nodes */}
        {nodes.map((node) => (
          <Node
            key={node.id}
            node={node}
            isSelected={selectedNodeId === node.id}
            onSelect={() => setSelectedNodeId(node.id)}
            onDragStart={(e) => handleNodeDragStart(node.id, e)}
            onPortMouseDown={handlePortMouseDown}
            onPortMouseUp={handlePortMouseUp}
            onToggleCollapse={() => handleToggleCollapse(node.id)}
            getPortPosition={getPortPosition}
          />
        ))}
      </div>

      {/* Minimap */}
      <Minimap
        nodes={nodes}
        pan={pan}
        zoom={zoom}
        containerRef={containerRef}
        onPanChange={setPan}
      />

      {/* Zoom indicator */}
      <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-md bg-secondary/80 backdrop-blur-sm border border-border text-xs text-muted-foreground font-mono">
        {Math.round(zoom * 100)}%
      </div>
    </div>
  );
}
