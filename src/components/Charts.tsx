import React, { useMemo } from 'react';
import { useSimulationStore } from '../store';
import { calculatePriority } from '../utils/algorithms';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const ChartBlock: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-dark-900 border border-dark-700 rounded-3xl p-4 min-h-[300px] w-full">
    <h3 className="text-xs font-bold text-gray-400 mb-3">{title}</h3>
    <div className="h-44">{children}</div>
  </div>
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
    <div className="flex h-full flex-col gap-4 overflow-hidden px-4 pt-4 pb-2">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ChartBlock title="Top 10 Bin Fill Levels">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fillLevelData} margin={{ left: -16, right: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tick={{ dy: 6 }} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} itemStyle={{ color: '#38bdf8' }} />
              <Bar dataKey="fill" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBlock>

        <ChartBlock title="Top Priority Bins">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} margin={{ left: -16, right: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tick={{ dy: 6 }} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} itemStyle={{ color: '#f87171' }} />
              <Bar dataKey="priority" fill="#f87171" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBlock>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ChartBlock title="Bin Status Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={overflowData} cx="50%" cy="50%" innerRadius={28} outerRadius={55} paddingAngle={5} dataKey="value">
                {overflowData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartBlock>

        <ChartBlock title="Distance Optimization">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={savingsData} layout="vertical" margin={{ top: 8, bottom: 8, left: -20, right: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#94a3b8" fontSize={10} />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
              <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBlock>
      </div>
    </div>
  );
});
