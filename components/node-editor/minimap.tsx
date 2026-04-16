"use client";

import { useCallback, useMemo, RefObject } from "react";
import { NodeData, nodeTypeColors } from "@/lib/node-editor-types";
import { cn } from "@/lib/utils";

interface MinimapProps {
  nodes: NodeData[];
  pan: { x: number; y: number };
  zoom: number;
  containerRef: RefObject<HTMLDivElement | null>;
  onPanChange: (pan: { x: number; y: number }) => void;
}

const minimapNodeColors: Record<string, string> = {
  flow: "bg-blue-500",
  data: "bg-emerald-500",
  event: "bg-orange-500",
  function: "bg-violet-500",
  output: "bg-amber-500",
};

export function Minimap({
  nodes,
  pan,
  zoom,
  containerRef,
  onPanChange,
}: MinimapProps) {
  const minimapWidth = 180;
  const minimapHeight = 120;
  const scale = 0.08;

  // Calculate bounds of all nodes
  const bounds = useMemo(() => {
    if (nodes.length === 0) return { minX: 0, minY: 0, maxX: 1200, maxY: 600 };

    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;

    nodes.forEach((node) => {
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x + 200);
      maxY = Math.max(maxY, node.y + 100);
    });

    // Add padding
    const padding = 100;
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    };
  }, [nodes]);

  const contentWidth = bounds.maxX - bounds.minX;
  const contentHeight = bounds.maxY - bounds.minY;
  const scaleX = minimapWidth / contentWidth;
  const scaleY = minimapHeight / contentHeight;
  const minimapScale = Math.min(scaleX, scaleY, scale);

  // Calculate viewport rectangle
  const viewport = useMemo(() => {
    if (!containerRef.current) return null;

    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;

    const viewportX = (-pan.x / zoom - bounds.minX) * minimapScale;
    const viewportY = (-pan.y / zoom - bounds.minY) * minimapScale;
    const viewportWidth = (containerWidth / zoom) * minimapScale;
    const viewportHeight = (containerHeight / zoom) * minimapScale;

    return {
      x: viewportX,
      y: viewportY,
      width: viewportWidth,
      height: viewportHeight,
    };
  }, [pan, zoom, bounds, minimapScale, containerRef]);

  const handleMinimapClick = useCallback(
    (e: React.MouseEvent) => {
      if (!containerRef.current) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      // Convert minimap coordinates to canvas coordinates
      const canvasX = clickX / minimapScale + bounds.minX;
      const canvasY = clickY / minimapScale + bounds.minY;

      // Center the viewport on the clicked point
      const newPanX = -(canvasX - containerWidth / (2 * zoom)) * zoom;
      const newPanY = -(canvasY - containerHeight / (2 * zoom)) * zoom;

      onPanChange({ x: newPanX, y: newPanY });
    },
    [bounds, minimapScale, zoom, containerRef, onPanChange]
  );

  return (
    <div
      className="absolute bottom-4 right-4 rounded-lg overflow-hidden backdrop-blur-md bg-secondary/60 border border-border/50 shadow-xl cursor-pointer"
      style={{ width: minimapWidth, height: minimapHeight }}
      onClick={handleMinimapClick}
    >
      {/* Node representations */}
      {nodes.map((node) => (
        <div
          key={node.id}
          className={cn(
            "absolute rounded-sm opacity-80",
            minimapNodeColors[node.type]
          )}
          style={{
            left: (node.x - bounds.minX) * minimapScale,
            top: (node.y - bounds.minY) * minimapScale,
            width: Math.max(200 * minimapScale, 4),
            height: Math.max(60 * minimapScale, 3),
          }}
        />
      ))}

      {/* Viewport indicator */}
      {viewport && (
        <div
          className="absolute border-2 border-primary/60 bg-primary/10 rounded-sm"
          style={{
            left: viewport.x,
            top: viewport.y,
            width: viewport.width,
            height: viewport.height,
          }}
        />
      )}
    </div>
  );
}
