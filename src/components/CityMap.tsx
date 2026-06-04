import React, { useCallback, useMemo } from 'react';
import { useSimulationStore } from '../store';
import { BinNode } from './BinNode';
import { RoadEdge } from './RoadEdge';
import { TruckIcon } from './Truck';

const CITY_VIEWBOX = '0 0 800 600';

export const CityMap: React.FC = React.memo(() => {
  const nodes = useSimulationStore(state => state.nodes);
  const edges = useSimulationStore(state => state.edges);
  const trucks = useSimulationStore(state => state.trucks);
  const activeMode = useSimulationStore(state => state.activeMode);
  const dijkstraState = useSimulationStore(state => state.dijkstraState);
  const tspState = useSimulationStore(state => state.tspState);
  const triggerEmergency = useSimulationStore(state => state.triggerEmergency);

  const nodeLookup = useMemo(() => new Map(nodes.map(node => [node.id, node])), [nodes]);

  const isEdgeInRoute = useCallback((source: number, target: number, route: number[]) => {
    if (!route.length) return false;
    for (let i = 0; i < route.length - 1; i += 1) {
      const a = route[i];
      const b = route[i + 1];
      if ((a === source && b === target) || (a === target && b === source)) {
        return true;
      }
    }
    return false;
  }, []);

  const isDijkstraRelaxing = useCallback((source: number, target: number) => {
    if (!dijkstraState) return false;
    return dijkstraState.relaxingEdges.some(edge =>
      (edge.source === source && edge.target === target) || (edge.source === target && edge.target === source)
    );
  }, [dijkstraState]);

  const edgeRenderData = useMemo(
    () => edges.map((edge, idx) => {
      const sourceNode = nodeLookup.get(edge.source)!;
      const targetNode = nodeLookup.get(edge.target)!;
      const isTSPRoute = activeMode === 'TSP' && tspState ? isEdgeInRoute(edge.source, edge.target, tspState.currentBestRoute) : false;
      const isPath = activeMode !== 'TSP' && trucks.some(truck => isEdgeInRoute(edge.source, edge.target, truck.path));
      const isRelaxing = activeMode === 'DIJKSTRA' && isDijkstraRelaxing(edge.source, edge.target);
      return { key: `edge-${idx}`, edge, sourceNode, targetNode, isTSPRoute, isPath, isRelaxing };
    }),
    [edges, nodeLookup, trucks, activeMode, tspState, isEdgeInRoute, isDijkstraRelaxing]
  );

  if (nodes.length === 0) {
    return (
      <div className="w-full h-full min-h-[650px] h-[70vh] rounded-3xl border border-dark-700 bg-dark-900 flex items-center justify-center">
        <div className="text-sm text-gray-400">Waiting for city infrastructure...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[650px] h-[70vh] overflow-hidden rounded-3xl border border-dark-700 bg-dark-900 shadow-inner">
      <svg viewBox={CITY_VIEWBOX} preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.6" />
          </pattern>

          <linearGradient id="roadGlow" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="100%" height="100%" fill="#0f172a" />
        <rect width="100%" height="100%" fill="url(#grid)" />

        {edgeRenderData.map(data => (
          <RoadEdge
            key={data.key}
            edge={data.edge}
            sourceNode={data.sourceNode}
            targetNode={data.targetNode}
            isRelaxing={data.isRelaxing}
            isTSPRoute={data.isTSPRoute}
            isPath={data.isPath}
          />
        ))}

        {nodes.map(node => (
          <BinNode
            key={`node-${node.id}`}
            node={node}
            isDijkstraCurrent={activeMode === 'DIJKSTRA' && dijkstraState?.currentNode === node.id}
            isDijkstraVisited={activeMode === 'DIJKSTRA' && dijkstraState?.visited.has(node.id)}
            isTSPSelected={activeMode === 'TSP' && tspState?.selectedBins.includes(node.id)}
            onClick={() => {
              if (activeMode === 'MAIN') {
                triggerEmergency(node.id);
              }
            }}
          />
        ))}

        {trucks.map(truck => {
          const currentNode = nodeLookup.get(truck.currentNode ?? -1);
          const targetNode = truck.targetNode !== null ? nodeLookup.get(truck.targetNode) : undefined;
          if (!currentNode || (truck.targetNode !== null && !targetNode)) return null;

          const x = truck.targetNode !== null
            ? currentNode.x + (targetNode!.x - currentNode.x) * truck.progress
            : currentNode.x;
          const y = truck.targetNode !== null
            ? currentNode.y + (targetNode!.y - currentNode.y) * truck.progress
            : currentNode.y;

          const loadPercentage = (truck.currentLoad / truck.capacity) * 100;

          return (
            <g key={truck.id}>
              {truck.targetNode !== null && (
                <line
                  x1={currentNode.x}
                  y1={currentNode.y}
                  x2={x}
                  y2={y}
                  stroke="#38bdf8"
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeDasharray="8 6"
                  opacity={0.25}
                />
              )}
              <TruckIcon x={x} y={y} loadPercentage={loadPercentage} />
            </g>
          );
        })}
      </svg>
    </div>
  );
});
