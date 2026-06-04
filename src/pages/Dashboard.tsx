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
    <div className="min-h-screen w-screen bg-dark-900 text-white overflow-x-hidden">
      <div className="mx-auto max-w-[1680px] min-h-screen grid grid-rows-[auto_auto_1fr] gap-4 px-4 py-4 lg:px-6">
        <TopNavigation />

        {/* Top 3-column section: left, map, right */}
        <div className="w-full">
          <main className="grid grid-cols-[320px_1fr_320px] gap-6">
            <aside className="min-h-[650px] h-auto overflow-hidden rounded-3xl border border-dark-700 bg-dark-800 p-4">
              <div className="h-full overflow-y-auto">
                <CityAnalyticsPanel />
              </div>
            </aside>

            <section className="min-h-[650px] h-[70vh] overflow-hidden rounded-3xl border border-dark-700 bg-dark-900 p-2">
              <CityMap />
            </section>

            <aside className="min-h-[650px] h-auto overflow-hidden rounded-3xl border border-dark-700 bg-dark-800 p-4">
              <div className="h-full overflow-y-auto">
                <AlgorithmStatusPanel />
                <div className="mt-4">
                  <EventLog />
                </div>
              </div>
            </aside>
          </main>
        </div>

        {/* Charts row full width below top section */}
        <div className="w-full">
          <div className="rounded-3xl border border-dark-700 bg-dark-800 p-4">
            <ChartsPanel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
