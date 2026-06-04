import { useEffect, useRef } from 'react';
import { useSimulationStore } from '../store';
import { buildAdjacencyList, buildDistanceMatrix, solveTSPNearestNeighbor } from '../utils/algorithms';
import type { NodeId } from '../types';

export const useAlgorithmVisualizer = () => {
  const activeMode = useSimulationStore(state => state.activeMode);
  const speed = useSimulationStore(state => state.speed);
  const nodesLength = useSimulationStore(state => state.nodes.length);
  const edgesLength = useSimulationStore(state => state.edges.length);

  const stepRef = useRef<number | undefined>(undefined);
  const lastStepTime = useRef<number>(0);
  const generatorRef = useRef<Generator | null>(null);

  const dijkstraGenerator = function* (startNode: NodeId, endNode: NodeId) {
    const state = useSimulationStore.getState();
    const adj = buildAdjacencyList(state.nodes, state.edges);
    const distances: Record<NodeId, number> = {};
    const previous: Record<NodeId, NodeId | null> = {};
    const unvisited = new Set<NodeId>();

    state.nodes.forEach(n => {
      distances[n.id] = Infinity;
      previous[n.id] = null;
      unvisited.add(n.id);
    });
    distances[startNode] = 0;

    while (unvisited.size > 0) {
      let current: NodeId | null = null;
      let minDistance = Infinity;

      unvisited.forEach(nodeId => {
        if (distances[nodeId] < minDistance) {
          minDistance = distances[nodeId];
          current = nodeId;
        }
      });

      if (current === null || minDistance === Infinity) break;

      const visited = new Set(state.nodes.filter(node => !unvisited.has(node.id)).map(node => node.id));
      const pq = Array.from(unvisited)
        .map(id => ({ id, distance: distances[id] }))
        .filter(item => item.distance !== Infinity)
        .sort((a, b) => a.distance - b.distance);

      useSimulationStore.setState({
        dijkstraState: {
          startNode,
          endNode,
          currentNode: current,
          visited,
          priorityQueue: pq,
          distances: { ...distances },
          previous: { ...previous },
          relaxingEdges: []
        }
      });

      yield;

      if (current === endNode) break;

      unvisited.delete(current);
      const neighbors = adj.get(current) ?? [];

      for (const neighbor of neighbors) {
        if (!unvisited.has(neighbor.target)) continue;

        useSimulationStore.setState(prev => ({
          dijkstraState: prev.dijkstraState ? {
            ...prev.dijkstraState,
            relaxingEdges: [{ source: current!, target: neighbor.target }]
          } : null
        }));

        yield;

        const alt = distances[current] + neighbor.distance;
        if (alt < distances[neighbor.target]) {
          distances[neighbor.target] = alt;
          previous[neighbor.target] = current;
        }
      }
    }

    let curr: NodeId | null = endNode;
    const pathEdges: { source: number; target: number }[] = [];

    while (curr !== null && previous[curr] !== null) {
      pathEdges.push({ source: previous[curr]!, target: curr });
      curr = previous[curr];
    }

    useSimulationStore.setState(prev => ({
      dijkstraState: prev.dijkstraState ? {
        ...prev.dijkstraState,
        currentNode: null,
        relaxingEdges: pathEdges
      } : null
    }));
  };

  useEffect(() => {
    const animateVisualizer = (time: number) => {
      const state = useSimulationStore.getState();
      const interval = 1000 / Math.max(1, speed * 2);

      if (time - lastStepTime.current > interval) {
        if (activeMode === 'DIJKSTRA') {
          if (!state.dijkstraState && state.nodes.length > 0) {
            const start = state.nodes[0].id;
            const end = state.nodes[Math.floor(Math.random() * (state.nodes.length - 1)) + 1].id;
            generatorRef.current = dijkstraGenerator(start, end);
            useSimulationStore.getState().addLog(`Started Dijkstra visualization from ${start} to ${end}`, 'INFO');
          }

          if (generatorRef.current) {
            const next = generatorRef.current.next();
            if (next.done) {
              generatorRef.current = null;
              setTimeout(() => {
                if (useSimulationStore.getState().activeMode === 'DIJKSTRA') {
                  useSimulationStore.setState({ dijkstraState: null });
                }
              }, 2500);
            }
          }
        }

        if (activeMode === 'TSP') {
          if (!state.tspState && state.nodes.length > 0) {
            const binPool = state.nodes.filter(node => !node.isDepot);
            const selectedBins = binPool.sort(() => Math.random() - 0.5).slice(0, Math.min(6, binPool.length)).map(node => node.id);
            useSimulationStore.setState({
              tspState: {
                selectedBins,
                currentBestRoute: [],
                currentCost: 0,
                evaluatingRoute: null,
                isFinished: false
              }
            });
            const distMatrix = buildDistanceMatrix([0, ...selectedBins], state.nodes, state.edges);
            const result = solveTSPNearestNeighbor(0, selectedBins, distMatrix);
            useSimulationStore.getState().addLog(`TSP Route found for ${selectedBins.length} bins. Cost: ${result.cost}`, 'SUCCESS');
            useSimulationStore.setState({
              tspState: {
                selectedBins,
                currentBestRoute: result.route,
                currentCost: result.cost,
                evaluatingRoute: null,
                isFinished: true
              }
            });
            setTimeout(() => {
              if (useSimulationStore.getState().activeMode === 'TSP') {
                useSimulationStore.setState({ tspState: null });
              }
            }, 5000);
          }
        }

        lastStepTime.current = time;
      }

      if (activeMode !== 'MAIN') {
        stepRef.current = requestAnimationFrame(animateVisualizer);
      }
    };

    if (activeMode !== 'MAIN') {
      stepRef.current = requestAnimationFrame(animateVisualizer);
    } else {
      useSimulationStore.setState({ dijkstraState: null, tspState: null });
    }

    return () => {
      if (stepRef.current) cancelAnimationFrame(stepRef.current);
    };
  }, [activeMode, speed, nodesLength, edgesLength]);
};
