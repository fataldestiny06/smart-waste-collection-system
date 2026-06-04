import React, { useMemo } from 'react';
import { useSimulationStore } from '../store';
import { calculatePriority } from '../utils/algorithms';
import { motion, AnimatePresence } from 'framer-motion';
import { ListOrdered } from 'lucide-react';

const PriorityTableComponent: React.FC = () => {
  const nodes = useSimulationStore(state => state.nodes);

  const rankedBins = useMemo(() => nodes
    .filter(node => !node.isDepot)
    .map(node => ({ id: node.id, priority: calculatePriority(node), fill: node.fillLevel }))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 10), [nodes]);

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-3xl flex flex-col overflow-hidden">
      <div className="p-4 border-b border-dark-700 flex items-center gap-2">
        <ListOrdered className="w-4 h-4 text-accent-orange" />
        <h3 className="text-sm font-bold text-gray-400">Priority Queue</h3>
      </div>
      <div className="p-2 flex-1 overflow-hidden">
        <div className="grid grid-cols-3 text-xs font-semibold text-gray-500 pb-2 border-b border-dark-700 px-2">
          <span>Rank</span>
          <span>Bin ID</span>
          <span className="text-right">Score</span>
        </div>
        <div className="relative h-56 overflow-hidden">
          <AnimatePresence>
            {rankedBins.map((bin, index) => (
              <motion.div
                key={bin.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: index * 28 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 290, damping: 28 }}
                className="absolute w-full grid grid-cols-3 items-center gap-2 rounded-xl bg-dark-800 px-2 py-1 text-xs"
                style={{ top: 0 }}
              >
                <span className="text-gray-400">#{index + 1}</span>
                <span className="text-white font-mono">Bin {bin.id}</span>
                <span className="text-right font-mono text-accent-orange">{bin.priority.toFixed(1)}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export const PriorityTable = React.memo(PriorityTableComponent);
