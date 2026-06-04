import { useEffect, useRef } from 'react';
import { useSimulationStore } from '../store';
import { getShortestPath, buildDistanceMatrix, solveTSPNearestNeighbor, calculatePriority } from '../utils/algorithms';

export const useSimulationLoop = () => {
  const isRunning = useSimulationStore(state => state.isRunning);
  const speed = useSimulationStore(state => state.speed);
  const activeMode = useSimulationStore(state => state.activeMode);
  const tick = useSimulationStore(state => state.tick);

  const requestRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number | undefined>(undefined);

  const updateTrucks = () => {
    const state = useSimulationStore.getState();
    const { trucks, nodes, edges } = state;

    if (state.activeMode === 'MAIN') {
      const idleTrucks = trucks.filter(truck => truck.status === 'IDLE');
      const currentlyAssignedBins = new Set<number>();

      trucks.forEach(truck => {
        if (truck.status !== 'IDLE') {
          truck.route.forEach(binId => currentlyAssignedBins.add(binId));
        }
      });

      if (idleTrucks.length > 0) {
        const urgentBins = nodes
          .filter(node => !node.isDepot && !currentlyAssignedBins.has(node.id) && calculatePriority(node) > 40)
          .sort((a, b) => calculatePriority(b) - calculatePriority(a));

        if (urgentBins.length > 0) {
          let availableBins = urgentBins.slice();
          useSimulationStore.setState(prev => {
            const newTrucks = [...prev.trucks];

            for (const truck of idleTrucks) {
              if (availableBins.length === 0) break;
              const routeBins = availableBins.slice(0, 4);
              availableBins = availableBins.slice(4);
              const binsToVisit = routeBins.map(bin => bin.id);

              const distanceMatrix = buildDistanceMatrix([0, ...binsToVisit], nodes, edges);
              const result = solveTSPNearestNeighbor(0, binsToVisit, distanceMatrix);

              const truckIndex = newTrucks.findIndex(t => t.id === truck.id);
              if (truckIndex !== -1) {
                newTrucks[truckIndex] = {
                  ...newTrucks[truckIndex],
                  status: 'EN_ROUTE',
                  route: result.route,
                  path: [],
                  targetNode: null,
                  progress: 0
                };
              }

              useSimulationStore.getState().addLog(`Dispatched ${truck.id} to collect ${binsToVisit.length} bins.`, 'INFO');
            }
            return { trucks: newTrucks };
          });
        }
      }
    }

    useSimulationStore.setState(prev => {
      const metricsUpdated = { ...prev.metrics };
      const newNodes = [...prev.nodes];

      const newTrucks = prev.trucks.map(truck => {
        if (truck.status === 'IDLE') return truck;

        const updatedTruck = { ...truck };

        if (updatedTruck.status === 'EN_ROUTE' && updatedTruck.targetNode === null) {
          if (updatedTruck.route.length > 0) {
            const nextBin = updatedTruck.route[0];
            if (nextBin === updatedTruck.currentNode) {
              updatedTruck.route.shift();
              if (updatedTruck.route.length === 0) {
                updatedTruck.status = 'IDLE';
                return updatedTruck;
              }
            } else {
              const { path } = getShortestPath(updatedTruck.currentNode!, nextBin, prev.nodes, prev.edges);
              if (path.length > 1) {
                updatedTruck.path = path;
                updatedTruck.targetNode = path[1];
                updatedTruck.path = path.slice(1);
                updatedTruck.progress = 0;
              } else {
                useSimulationStore.getState().addLog(`Warning: path not available to ${nextBin}`, 'WARNING');
                updatedTruck.route.shift();
              }
            }
          } else {
            updatedTruck.status = 'IDLE';
          }
        }

        if (updatedTruck.targetNode !== null) {
          const edge = prev.edges.find(e =>
            (e.source === updatedTruck.currentNode && e.target === updatedTruck.targetNode) ||
            (e.source === updatedTruck.targetNode && e.target === updatedTruck.currentNode)
          );

          const speedMultiplier = 0.05 * prev.speed;
          updatedTruck.progress += speedMultiplier;

          if (updatedTruck.progress >= 1) {
            const edgeDistance = edge?.distance ?? 1;
            updatedTruck.totalDistanceTraveled += edgeDistance;
            metricsUpdated.totalDistanceTraveled += edgeDistance;
            updatedTruck.currentNode = updatedTruck.targetNode;
            updatedTruck.progress = 0;

            if (updatedTruck.path.length <= 1) {
              const arrivedBin = updatedTruck.targetNode;
              updatedTruck.targetNode = null;
              updatedTruck.path = [];
              updatedTruck.route.shift();

              if (arrivedBin === 0) {
                updatedTruck.currentLoad = 0;
                updatedTruck.status = 'IDLE';
                useSimulationStore.getState().addLog('Truck returned to depot and unloaded.', 'SUCCESS');
              } else {
                const nodeIndex = newNodes.findIndex(n => n.id === arrivedBin);
                if (nodeIndex !== -1) {
                  const bin = newNodes[nodeIndex];
                  if (updatedTruck.currentLoad + bin.wasteWeight > updatedTruck.capacity) {
                    useSimulationStore.getState().addLog(`Truck is full! Returning to depot from Bin ${arrivedBin}.`, 'WARNING');
                    updatedTruck.route = [0];
                    updatedTruck.status = 'RETURNING';
                  } else {
                    updatedTruck.currentLoad += bin.wasteWeight;
                    metricsUpdated.totalWasteCollected += bin.wasteWeight;
                    newNodes[nodeIndex] = { ...bin, fillLevel: 0, wasteWeight: 0 };
                    useSimulationStore.getState().addLog(`Collected waste from Bin ${arrivedBin}.`, 'INFO');
                    if (updatedTruck.currentLoad >= updatedTruck.capacity) {
                      updatedTruck.route = [0];
                      updatedTruck.status = 'RETURNING';
                      useSimulationStore.getState().addLog(`Truck reached capacity at Bin ${arrivedBin}. Returning to depot.`, 'INFO');
                    }
                  }
                }
              }
            } else {
              updatedTruck.path = updatedTruck.path.slice(1);
              updatedTruck.targetNode = updatedTruck.path[0] ?? null;
            }
          }
        }

        return updatedTruck;
      });

      return {
        trucks: newTrucks,
        nodes: newNodes,
        metrics: metricsUpdated
      };
    });
  };

  useEffect(() => {
    const animate = (time: number) => {
      if (!isRunning) {
        lastTimeRef.current = undefined;
        requestRef.current = requestAnimationFrame(animate);
        return;
      }

      if (lastTimeRef.current === undefined) {
        lastTimeRef.current = time;
        requestRef.current = requestAnimationFrame(animate);
        return;
      }

      const deltaTime = time - lastTimeRef.current;
      if (deltaTime >= 100 / Math.max(1, speed)) {
        tick();
        updateTrucks();
        lastTimeRef.current = time;
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isRunning, speed, activeMode, tick]);
};
