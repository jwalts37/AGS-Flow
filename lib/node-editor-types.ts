export type NodeType = 'flow' | 'data' | 'event' | 'function' | 'output';

export type PortType = 'exec' | 'boolean' | 'number' | 'string' | 'object' | 'any';

export interface Port {
  id: string;
  name: string;
  type: PortType;
  connected?: boolean;
}

export interface NodeData {
  id: string;
  type: NodeType;
  title: string;
  x: number;
  y: number;
  inputs: Port[];
  outputs: Port[];
  collapsed?: boolean;
}

export interface Connection {
  id: string;
  sourceNodeId: string;
  sourcePortId: string;
  targetNodeId: string;
  targetPortId: string;
}

export const nodeTypeColors: Record<NodeType, { bg: string; border: string; glow: string; hex: string }> = {
  flow: {
    bg: 'from-blue-500/20 to-blue-600/10',
    border: 'border-blue-500/30',
    glow: 'shadow-blue-500/50',
    hex: '#3b82f6',
  },
  data: {
    bg: 'from-emerald-500/20 to-emerald-600/10',
    border: 'border-emerald-500/30',
    glow: 'shadow-emerald-500/50',
    hex: '#10b981',
  },
  event: {
    bg: 'from-orange-500/20 to-orange-600/10',
    border: 'border-orange-500/30',
    glow: 'shadow-orange-500/50',
    hex: '#f97316',
  },
  function: {
    bg: 'from-violet-500/20 to-violet-600/10',
    border: 'border-violet-500/30',
    glow: 'shadow-violet-500/50',
    hex: '#8b5cf6',
  },
  output: {
    bg: 'from-amber-500/20 to-amber-600/10',
    border: 'border-amber-500/30',
    glow: 'shadow-amber-500/50',
    hex: '#f59e0b',
  },
};

export const portTypeColors: Record<PortType, string> = {
  exec: 'bg-white',
  boolean: 'bg-red-400',
  number: 'bg-emerald-400',
  string: 'bg-pink-400',
  object: 'bg-blue-400',
  any: 'bg-gray-400',
};

export const initialNodes: NodeData[] = [
  {
    id: 'node-1',
    type: 'event',
    title: 'On Game Start',
    x: 100,
    y: 150,
    inputs: [],
    outputs: [
      { id: 'out-1', name: 'Execute', type: 'exec' },
      { id: 'out-2', name: 'Timestamp', type: 'number' },
    ],
  },
  {
    id: 'node-2',
    type: 'data',
    title: 'Get Player',
    x: 400,
    y: 100,
    inputs: [
      { id: 'in-1', name: 'Execute', type: 'exec', connected: true },
    ],
    outputs: [
      { id: 'out-1', name: 'Execute', type: 'exec' },
      { id: 'out-2', name: 'Player', type: 'object' },
      { id: 'out-3', name: 'Is Valid', type: 'boolean' },
    ],
  },
  {
    id: 'node-3',
    type: 'function',
    title: 'Calculate Damage',
    x: 400,
    y: 320,
    inputs: [
      { id: 'in-1', name: 'Base Damage', type: 'number' },
      { id: 'in-2', name: 'Multiplier', type: 'number' },
      { id: 'in-3', name: 'Critical', type: 'boolean' },
    ],
    outputs: [
      { id: 'out-1', name: 'Final Damage', type: 'number' },
    ],
  },
  {
    id: 'node-4',
    type: 'flow',
    title: 'Branch',
    x: 700,
    y: 150,
    inputs: [
      { id: 'in-1', name: 'Execute', type: 'exec', connected: true },
      { id: 'in-2', name: 'Condition', type: 'boolean', connected: true },
    ],
    outputs: [
      { id: 'out-1', name: 'True', type: 'exec' },
      { id: 'out-2', name: 'False', type: 'exec' },
    ],
  },
  {
    id: 'node-5',
    type: 'output',
    title: 'Print to Log',
    x: 1000,
    y: 100,
    inputs: [
      { id: 'in-1', name: 'Execute', type: 'exec', connected: true },
      { id: 'in-2', name: 'Message', type: 'string' },
    ],
    outputs: [
      { id: 'out-1', name: 'Execute', type: 'exec' },
    ],
  },
  {
    id: 'node-6',
    type: 'output',
    title: 'Apply Damage',
    x: 1000,
    y: 280,
    inputs: [
      { id: 'in-1', name: 'Execute', type: 'exec', connected: true },
      { id: 'in-2', name: 'Target', type: 'object' },
      { id: 'in-3', name: 'Amount', type: 'number' },
    ],
    outputs: [
      { id: 'out-1', name: 'Execute', type: 'exec' },
      { id: 'out-2', name: 'Success', type: 'boolean' },
    ],
  },
];

export const initialConnections: Connection[] = [
  {
    id: 'conn-1',
    sourceNodeId: 'node-1',
    sourcePortId: 'out-1',
    targetNodeId: 'node-2',
    targetPortId: 'in-1',
  },
  {
    id: 'conn-2',
    sourceNodeId: 'node-2',
    sourcePortId: 'out-1',
    targetNodeId: 'node-4',
    targetPortId: 'in-1',
  },
  {
    id: 'conn-3',
    sourceNodeId: 'node-2',
    sourcePortId: 'out-3',
    targetNodeId: 'node-4',
    targetPortId: 'in-2',
  },
  {
    id: 'conn-4',
    sourceNodeId: 'node-4',
    sourcePortId: 'out-1',
    targetNodeId: 'node-5',
    targetPortId: 'in-1',
  },
  {
    id: 'conn-5',
    sourceNodeId: 'node-4',
    sourcePortId: 'out-2',
    targetNodeId: 'node-6',
    targetPortId: 'in-1',
  },
  {
    id: 'conn-6',
    sourceNodeId: 'node-3',
    sourcePortId: 'out-1',
    targetNodeId: 'node-6',
    targetPortId: 'in-3',
  },
];
