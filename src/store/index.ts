import { create } from 'zustand';
import type { StateCreator } from 'zustand';
import type { SimulationState, Truck, EventLogEntry, Metrics, NodeId } from '../types';
import { generateRandomCity } from '../utils/cityGenerator';

const MAX_LOGS = 100;
const TRUCK_CAPACITY = 1000;

const initialMetrics: Metrics = {
  totalBins: 0,
  urgentBins: 0,
  predictedOverflows: 0,
  totalWasteCollected: 0,
  totalDistanceTraveled: 0,
  naiveDistance: 0,
  totalFuelSaved: 0,
  truckUtilization: 0,
};

type CitySlice = {
  nodes: SimulationState['nodes'];
  edges: SimulationState['edges'];
  generateCity: (numNodes?: number) => void;
  triggerEmergency: (nodeId: NodeId) => void;
};

type TruckSlice = {
  trucks: SimulationState['trucks'];
  dispatchTruck: (route: NodeId[]) => void;
};

type AnalyticsSlice = {
  metrics: Metrics;
  updateMetrics: (partial: Partial<Metrics>) => void;
};

type LogSlice = {
  logs: SimulationState['logs'];
  isLogPaused: boolean;
  autoScrollLogs: boolean;
  addLog: (message: string, type: EventLogEntry['type']) => void;
  clearLogs: () => void;
  toggleLogPaused: () => void;
  toggleAutoScroll: () => void;
};

type SimulationControlSlice = {
  isRunning: boolean;
  speed: number;
  tickCount: number;
  activeMode: SimulationState['activeMode'];
  dijkstraState: SimulationState['dijkstraState'];
  tspState: SimulationState['tspState'];
  toggleSimulation: () => void;
  setSpeed: (speed: number) => void;
  setMode: (mode: SimulationState['activeMode']) => void;
  tick: () => void;
};

type SimulationStore = SimulationState & CitySlice & TruckSlice & AnalyticsSlice & LogSlice & SimulationControlSlice;

const createCitySlice: StateCreator<SimulationStore, [], [], CitySlice> = (set, get, _store) => ({
  nodes: [],
  edges: [],
  generateCity: (numNodes = 15) => {
    const { nodes, edges } = generateRandomCity(numNodes, 800, 600);

    const trucks: Truck[] = Array.from({ length: 3 }, (_, i) => ({
      id: `truck-${i + 1}`,
      capacity: TRUCK_CAPACITY,
      currentLoad: 0,
      currentNode: 0,
      targetNode: null,
      path: [],
      route: [],
      status: 'IDLE',
      progress: 0,
      totalDistanceTraveled: 0
    }));

    set({
      nodes: nodes.map(node => ({ ...node, wasteWeight: Math.round(node.fillLevel * 2) })),
      edges,
      trucks,
      logs: [
        {
          id: Math.random().toString(36).slice(2),
          timestamp: new Date(),
          message: 'New city generated.',
          type: 'INFO'
        }
      ],
      metrics: {
        ...initialMetrics,
        totalBins: nodes.filter(n => !n.isDepot).length
      },
      tickCount: 0,
      isRunning: false,
      activeMode: 'MAIN'
    });
  },
  triggerEmergency: (nodeId) => {
    set(state => ({
      nodes: state.nodes.map(node =>
        node.id === nodeId
          ? { ...node, fillLevel: 100, wasteWeight: 200 }
          : node
      )
    }));
    get().addLog(`Emergency at Bin ${nodeId}! Bin is full.`, 'EMERGENCY');
  }
});

const createTruckSlice: StateCreator<SimulationStore, [], [], TruckSlice> = (set, _get, _store) => ({
  trucks: [],
  dispatchTruck: (route) => {
    set(state => {
      const idleTrucks = state.trucks.filter(truck => truck.status === 'IDLE');
      if (idleTrucks.length === 0) return state;

      const truck = idleTrucks[0];
      const updatedTrucks: Truck[] = state.trucks.map(t =>
        t.id === truck.id
          ? {
              ...t,
              route,
              status: 'EN_ROUTE' as const,
              path: [],
              targetNode: null,
              progress: 0
            }
          : t
      );

      return { trucks: updatedTrucks };
    });
  }
});

const createAnalyticsSlice: StateCreator<SimulationStore, [], [], AnalyticsSlice> = (set, _get, _store) => ({
  metrics: initialMetrics,
  updateMetrics: (partial) => set(state => ({ metrics: { ...state.metrics, ...partial } }))
});

const createLogSlice: StateCreator<SimulationStore, [], [], LogSlice> = (set, _get, _store) => ({
  logs: [],
  isLogPaused: false,
  autoScrollLogs: true,
  addLog: (message, type) => {
    set(state => {
      if (state.isLogPaused) return state;
      const log: EventLogEntry = {
        id: Math.random().toString(36).slice(2),
        timestamp: new Date(),
        message,
        type
      };
      return { logs: [...state.logs, log].slice(-MAX_LOGS) };
    });
  },
  clearLogs: () => set({ logs: [] }),
  toggleLogPaused: () => set(state => ({ isLogPaused: !state.isLogPaused })),
  toggleAutoScroll: () => set(state => ({ autoScrollLogs: !state.autoScrollLogs }))
});

const createSimulationControlSlice: StateCreator<SimulationStore, [], [], SimulationControlSlice> = (set, get, _store) => ({
  isRunning: false,
  speed: 1,
  tickCount: 0,
  activeMode: 'MAIN',
  dijkstraState: null,
  tspState: null,
  toggleSimulation: () => set(state => ({ isRunning: !state.isRunning })),
  setSpeed: (speed) => set({ speed }),
  setMode: (mode) => set({ activeMode: mode }),
  tick: () => {
    const state = get();
    if (!state.isRunning) return;

    set(prev => {
      let urgentCount = 0;
      let predictedCount = 0;

      const nodes = prev.nodes.map(node => {
        if (node.isDepot) return node;

        const nextFill = Math.min(100, node.fillLevel + node.growthRate * 0.1 * prev.speed);
        const predictedFill = Math.min(100, nextFill + node.growthRate);

        if (nextFill >= 80) urgentCount++;
        if (predictedFill >= 80) predictedCount++;

        return {
          ...node,
          fillLevel: nextFill,
          wasteWeight: Math.round(nextFill * 2)
        };
      });

      return {
        tickCount: prev.tickCount + 1,
        nodes,
        metrics: {
          ...prev.metrics,
          urgentBins: urgentCount,
          predictedOverflows: predictedCount,
          totalBins: prev.nodes.filter(n => !n.isDepot).length
        }
      };
    });
  }
});

export const useSimulationStore = create<SimulationStore>()(
  (set, get, store) => ({
    ...createCitySlice(set, get, store),
    ...createTruckSlice(set, get, store),
    ...createAnalyticsSlice(set, get, store),
    ...createLogSlice(set, get, store),
    ...createSimulationControlSlice(set, get, store)
  })
);
