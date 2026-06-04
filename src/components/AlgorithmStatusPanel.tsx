import React from 'react';
import { useSimulationStore } from '../store';
import { Cpu, Route, FastForward } from 'lucide-react';
import clsx from 'clsx';

const AlgorithmStatusPanelComponent: React.FC = () => {
  const activeMode = useSimulationStore(state => state.activeMode);
  const setMode = useSimulationStore(state => state.setMode);
  const tspState = useSimulationStore(state => state.tspState);
  const dijkstraState = useSimulationStore(state => state.dijkstraState);

  return (
    <div className="h-full min-h-0 flex flex-col overflow-hidden bg-dark-800 px-4 py-4">
      <div className="mb-4 border-b border-dark-700 pb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-accent-blue" />
          Algorithm Control
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-2 border-b border-dark-700 pb-4">
        {(['MAIN', 'DIJKSTRA', 'TSP'] as const).map(mode => (
          <button
            key={mode}
            onClick={() => setMode(mode)}
            className={clsx(
              'rounded-2xl border px-3 py-2 text-xs font-medium transition',
              activeMode === mode
                ? 'border-accent-blue bg-accent-blue bg-opacity-20 text-accent-blue'
                : 'border-dark-700 text-gray-400 hover:border-accent-blue hover:text-white'
            )}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="overflow-y-auto pr-1 pb-2">
        {activeMode === 'MAIN' && (
          <div className="text-sm text-gray-400">
            <p>Running standard simulation with automatic dispatch heuristics.</p>
          </div>
        )}

        {activeMode === 'DIJKSTRA' && (
          <div className="flex flex-col gap-4 text-xs text-gray-400 font-mono">
            <div className="text-white font-medium flex items-center gap-2">
              <Route className="w-4 h-4 text-accent-orange" /> Shortest Path
            </div>
            {dijkstraState ? (
              <div className="space-y-2">
                <p>Start Node: {dijkstraState.startNode}</p>
                <p>Target Node: {dijkstraState.endNode}</p>
                <p>Current: {dijkstraState.currentNode}</p>
                <p>Visited: {dijkstraState.visited.size}</p>
                <div>
                  <p className="font-semibold text-gray-300 mb-2">Priority Queue</p>
                  <div className="bg-dark-900 rounded-3xl border border-dark-700 p-3 max-h-40 overflow-y-auto">
                    {dijkstraState.priorityQueue.map((item, i) => (
                      <div key={i} className="flex justify-between text-[11px] py-1">
                        <span>Node {item.id}</span>
                        <span className="text-accent-blue">{item.distance}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500">Waiting for routing request...</p>
            )}
          </div>
        )}

        {activeMode === 'TSP' && (
          <div className="flex flex-col gap-4 text-xs text-gray-400 font-mono">
            <div className="text-white font-medium flex items-center gap-2">
              <FastForward className="w-4 h-4 text-accent-green" /> Route Optimization
            </div>
            {tspState ? (
              <div className="space-y-3">
                <p>Status: {tspState.isFinished ? 'Complete' : 'Computing...'}</p>
                <p>Bins to visit: {tspState.selectedBins.length}</p>
                <p>Current Cost: <span className="text-accent-green">{tspState.currentCost}</span></p>
                <div>
                  <p className="font-semibold text-gray-300 mb-2">Best Route</p>
                  <div className="break-words rounded-3xl border border-dark-700 bg-dark-900 p-3 text-[11px]">
                    {tspState.currentBestRoute.join(' → ')}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500">Waiting for dispatch request...</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const AlgorithmStatusPanel = React.memo(AlgorithmStatusPanelComponent);
