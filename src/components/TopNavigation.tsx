import React from 'react';
import { useSimulationStore } from '../store';
import { Play, Pause, RotateCcw, FastForward, Settings } from 'lucide-react';
import clsx from 'clsx';

export const TopNavigation: React.FC = () => {
  const { isRunning, toggleSimulation, generateCity, speed, setSpeed } = useSimulationStore();

  return (
    <div className="h-16 bg-dark-800 border-b border-dark-700 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent-blue flex items-center justify-center">
          <Settings className="w-5 h-5 text-dark-900" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">SMART WASTE</h1>
          <p className="text-xs text-accent-blue font-medium uppercase tracking-wider">Optimizer Console</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center bg-dark-900 rounded-lg p-1 border border-dark-700">
          <button
            onClick={toggleSimulation}
            className={clsx(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
              isRunning ? "bg-accent-orange text-dark-900" : "bg-accent-green text-dark-900"
            )}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause' : 'Start'}
          </button>
          
          <button
            onClick={() => setSpeed(speed === 1 ? 2 : speed === 2 ? 5 : 1)}
            className="flex items-center gap-1 px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors"
          >
            <FastForward className="w-4 h-4" />
            {speed}x
          </button>

          <button
            onClick={() => generateCity()}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors border-l border-dark-700"
          >
            <RotateCcw className="w-4 h-4" />
            Generate City
          </button>
        </div>
      </div>
    </div>
  );
};
