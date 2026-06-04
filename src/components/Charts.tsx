import React, { useMemo } from 'react';
import { useSimulationStore } from '../store';
import { calculatePriority } from '../utils/algorithms';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';

const ChartBlock: React.FC<{ title: string; children: React.ReactNode; index: number }> = ({ title, children, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    className="bg-dark-900 border border-dark-700 rounded-3xl p-4 h-full flex flex-col w-full"
  >
    <h3 className="text-xs font-bold text-gray-400 mb-3 shrink-0">{title}</h3>
    <div className="flex-1 min-h-0">{children}</div>
  </motion.div>
);

export const ChartsPanel: React.FC = React.memo(() => {
  const nodes = useSimulationStore(state => state.nodes);
  const metrics = useSimulationStore(state => state.metrics);

  const bins = useMemo(() => nodes.filter(node => !node.isDepot), [nodes]);

  const fillLevelData = useMemo(() => bins
    .map(bin => ({ name: `Bin ${bin.id}`, fill: Math.round(bin.fillLevel) }))
    .sort((a, b) => b.fill - a.fill)
    .slice(0, 10), [bins]);

  const priorityData = useMemo(() => bins
    .map(bin => ({ name: `Bin ${bin.id}`, priority: Math.round(calculatePriority(bin)) }))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 10), [bins]);

  const overflowData = useMemo(() => [
    { name: 'Normal', value: Math.max(0, bins.length - metrics.predictedOverflows), color: '#4ade80' },
    { name: 'Predicted Overflow', value: Math.max(0, metrics.predictedOverflows), color: '#fb923c' }
  ], [bins.length, metrics.predictedOverflows]);

  const savingsData = useMemo(() => [
    { name: 'Naive Cost', value: Math.max(1, Math.round(metrics.naiveDistance)) },
    { name: 'Optimized Cost', value: Math.max(0, Math.round(metrics.totalDistanceTraveled)) }
  ], [metrics.naiveDistance, metrics.totalDistanceTraveled]);

  return (
    <div className="flex h-full flex-row gap-4 overflow-hidden px-2 pt-2 pb-2">
      <div className="flex-1 min-w-0">
        <ChartBlock title="Top 10 Bin Fill Levels" index={0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fillLevelData} margin={{ left: -16, right: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222222" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tick={{ dy: 6 }} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#111111', border: '1px solid #222222' }} itemStyle={{ color: '#38bdf8' }} />
              <Bar dataKey="fill" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBlock>
      </div>

      <div className="flex-1 min-w-0">
        <ChartBlock title="Top Priority Bins" index={1}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} margin={{ left: -16, right: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222222" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tick={{ dy: 6 }} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#111111', border: '1px solid #222222' }} itemStyle={{ color: '#f87171' }} />
              <Bar dataKey="priority" fill="#f87171" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBlock>
      </div>

      <div className="flex-1 min-w-0">
        <ChartBlock title="Bin Status Distribution" index={2}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={overflowData} cx="50%" cy="50%" innerRadius={28} outerRadius={55} paddingAngle={5} dataKey="value">
                {overflowData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#111111', border: '1px solid #222222' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartBlock>
      </div>

      <div className="flex-1 min-w-0">
        <ChartBlock title="Distance Optimization" index={3}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={savingsData} layout="vertical" margin={{ top: 8, bottom: 8, left: -20, right: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222222" />
              <XAxis type="number" stroke="#94a3b8" fontSize={10} />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} />
              <Tooltip contentStyle={{ backgroundColor: '#111111', border: '1px solid #222222' }} />
              <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBlock>
      </div>
    </div>
  );
});
