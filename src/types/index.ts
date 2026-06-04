export type NodeId = number;

export interface Node {
  id: NodeId;
  x: number;
  y: number;
  isDepot: boolean;
  
  // Bin properties
  fillLevel: number; // 0-100
  growthRate: number; // % increase per tick
  populationDensity: number; // 0-100, affects priority
  wasteWeight: number; // Current weight of waste in kg
}

export interface Edge {
  source: NodeId;
  target: NodeId;
  distance: number;
}

export interface Truck {
  id: string;
  capacity: number;
  currentLoad: number;
  currentNode: NodeId | null;
  targetNode: NodeId | null;
  path: NodeId[]; // Path of nodes to travel
  route: NodeId[]; // High level route of bins to visit
  status: 'IDLE' | 'EN_ROUTE' | 'COLLECTING' | 'RETURNING' | 'UNLOADING';
  progress: number; // Progress along the current edge (0 to 1)
  totalDistanceTraveled: number;
}

export interface EventLogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'INFO' | 'WARNING' | 'EMERGENCY' | 'SUCCESS';
}

export interface Metrics {
  totalBins: number;
  urgentBins: number;
  predictedOverflows: number;
  totalWasteCollected: number;
  totalDistanceTraveled: number;
  naiveDistance: number;
  totalFuelSaved: number;
  truckUtilization: number;
}

export interface SimulationState {
  nodes: Node[];
  edges: Edge[];
  trucks: Truck[];
  logs: EventLogEntry[];
  metrics: Metrics;
  
  isRunning: boolean;
  speed: number;
  tickCount: number;
  
  // Visualization Modes
  activeMode: 'MAIN' | 'DIJKSTRA' | 'TSP';
  
  // Dijkstra Visualization State
  dijkstraState: {
    startNode: NodeId | null;
    endNode: NodeId | null;
    currentNode: NodeId | null;
    visited: Set<NodeId>;
    priorityQueue: { id: NodeId; distance: number }[];
    distances: Record<NodeId, number>;
    previous: Record<NodeId, NodeId | null>;
    relaxingEdges: { source: NodeId; target: NodeId }[];
  } | null;

  // TSP Visualization State
  tspState: {
    selectedBins: NodeId[];
    currentBestRoute: NodeId[];
    currentCost: number;
    evaluatingRoute: NodeId[] | null;
    isFinished: boolean;
  } | null;
}
