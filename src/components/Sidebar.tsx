import React, { useMemo } from 'react';
import { useSimulationStore } from '../store';
import { Activity, AlertTriangle, Truck, Fuel, TrendingUp } from 'lucide-react';
import { PriorityTable } from './PriorityTable';
import { motion } from 'framer-motion';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string; index: number }> = ({ title, value, icon, color, index }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.3, delay: index * 0.05 }}
    whileHover={{ scale: 1.02 }}
    className="bg-dark-900 border border-dark-700 rounded-3xl p-4 flex items-center gap-4 cursor-default"
  >
    <div className={`p-3 rounded-2xl ${color} bg-opacity-10`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-400 font-medium">{title}</p>
      <motion.p
        key={value}
        initial={{ opacity: 0.5, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-white"
      >
        {value}
      </motion.p>
    </div>
  </motion.div>
);

const CityAnalyticsPanelComponent: React.FC = () => {
  const metrics = useSimulationStore(state => state.metrics);

  const stats = useMemo(() => [
    { title: 'Total Bins', value: metrics.totalBins, icon: <div className="w-5 h-5 bg-white rounded-full" />, color: 'text-white' },
    { title: 'Urgent Bins', value: metrics.urgentBins, icon: <AlertTriangle className="w-5 h-5 text-accent-red" />, color: 'text-accent-red' },
    { title: 'Predicted Overflows', value: metrics.predictedOverflows, icon: <TrendingUp className="w-5 h-5 text-accent-orange" />, color: 'text-accent-orange' },
    { title: 'Waste Collected', value: `${Math.round(metrics.totalWasteCollected)}kg`, icon: <div className="w-5 h-5 bg-accent-green rounded-sm" />, color: 'text-accent-green' },
    { title: 'Total Distance', value: `${Math.round(metrics.totalDistanceTraveled)}km`, icon: <Truck className="w-5 h-5 text-accent-blue" />, color: 'text-accent-blue' },
    { title: 'Fuel Saved', value: `${Math.round(metrics.totalFuelSaved)}%`, icon: <Fuel className="w-5 h-5 text-accent-green" />, color: 'text-accent-green' }
  ], [metrics]);

  return (
    <div className="h-full min-h-0 flex flex-col overflow-hidden bg-dark-800 px-4 py-4">
      <div className="mb-4 border-b border-dark-700 pb-4">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
          <Activity className="w-4 h-4 text-accent-blue" />
          City Analytics
        </h2>
      </div>

      <div className="space-y-4 overflow-y-auto pr-1 pb-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.title} title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} index={index} />
        ))}

        <div className="pt-4 pb-4">
          <PriorityTable />
        </div>
      </div>
    </div>
  );
};

export const CityAnalyticsPanel = React.memo(CityAnalyticsPanelComponent);
