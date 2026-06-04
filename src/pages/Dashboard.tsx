import React, { useEffect } from 'react';
import { TopNavigation } from '../components/TopNavigation';
import { CityAnalyticsPanel } from '../components/Sidebar';
import { AlgorithmStatusPanel } from '../components/AlgorithmStatusPanel';
import { EventLog } from '../components/EventLog';
import { CityMap } from '../components/CityMap';
import { ChartsPanel } from '../components/Charts';
import { useSimulationStore } from '../store';
import { useSimulationLoop } from '../hooks/useSimulationLoop';
import { useAlgorithmVisualizer } from '../hooks/useAlgorithmVisualizer';

export const Dashboard: React.FC = () => {
  const generateCity = useSimulationStore(state => state.generateCity);
  const nodesLength = useSimulationStore(state => state.nodes.length);

  useSimulationLoop();
  useAlgorithmVisualizer();

  useEffect(() => {
    if (nodesLength === 0) {
      generateCity();
    }
  }, [nodesLength, generateCity]);

  return (
    <div className="h-screen w-screen bg-dark-900 text-white overflow-hidden flex flex-col">
      <div className="flex-none px-4 py-4 lg:px-6">
        <TopNavigation />
      </div>

      <div className="flex-1 flex gap-4 px-4 pb-4 lg:px-6 min-h-0 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-[320px] flex flex-col gap-4 overflow-hidden shrink-0">
          <div className="flex-1 rounded-3xl border border-dark-700 bg-dark-800 overflow-hidden">
            <CityAnalyticsPanel />
          </div>
        </aside>

        {/* Main Content Area: Map and Charts */}
        <main className="flex-1 flex flex-col gap-4 min-w-0 overflow-hidden">
          <section className="flex-1 rounded-3xl border border-dark-700 bg-dark-900 p-2 relative overflow-hidden">
            <CityMap />
          </section>

          <section className="h-[280px] rounded-3xl border border-dark-700 bg-dark-800 p-4 shrink-0 overflow-hidden">
            <ChartsPanel />
          </section>
        </main>

        {/* Right Sidebar */}
        <aside className="w-[320px] flex flex-col gap-4 overflow-hidden shrink-0">
          <div className="flex-1 flex flex-col rounded-3xl border border-dark-700 bg-dark-800 p-4 overflow-hidden">
            <AlgorithmStatusPanel />
            <div className="mt-4 flex-1 min-h-0">
              <EventLog />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
