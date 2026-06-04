import React, { useEffect, useMemo, useRef } from 'react';
import { useSimulationStore } from '../store';
import { Terminal, Info, AlertTriangle, CheckCircle2, Pause, Play, RotateCcw, ArrowDown } from 'lucide-react';
import { format } from 'date-fns';
import clsx from 'clsx';

export const EventLog: React.FC = () => {
  const logs = useSimulationStore(state => state.logs);
  const isLogPaused = useSimulationStore(state => state.isLogPaused);
  const autoScrollLogs = useSimulationStore(state => state.autoScrollLogs);
  const clearLogs = useSimulationStore(state => state.clearLogs);
  const toggleLogPaused = useSimulationStore(state => state.toggleLogPaused);
  const toggleAutoScroll = useSimulationStore(state => state.toggleAutoScroll);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScrollLogs && !isLogPaused && containerRef.current) {
      containerRef.current.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [logs.length, autoScrollLogs, isLogPaused]);

  const getIcon = useMemo(() => (type: string) => {
    switch (type) {
      case 'INFO': return <Info className="w-4 h-4 text-accent-blue" />;
      case 'WARNING': return <AlertTriangle className="w-4 h-4 text-accent-orange" />;
      case 'EMERGENCY': return <AlertTriangle className="w-4 h-4 text-accent-red" />;
      case 'SUCCESS': return <CheckCircle2 className="w-4 h-4 text-accent-green" />;
      default: return <Terminal className="w-4 h-4 text-gray-400" />;
    }
  }, []);

  return (
    <div className="h-full bg-dark-800 border-t border-dark-700 flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-dark-700 bg-dark-900 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-accent-blue" />
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Event Log</h2>
            <p className="text-[11px] text-gray-500">Latest {logs.length} entries</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={toggleLogPaused}
            className={clsx(
              'inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition',
              isLogPaused ? 'border-accent-orange bg-accent-orange bg-opacity-10 text-accent-orange' : 'border-dark-700 text-gray-300 hover:border-accent-blue hover:text-white'
            )}
          >
            {isLogPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {isLogPaused ? 'Resume' : 'Pause'}
          </button>

          <button
            onClick={toggleAutoScroll}
            className={clsx(
              'inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition',
              autoScrollLogs ? 'border-accent-blue bg-accent-blue bg-opacity-10 text-accent-blue' : 'border-dark-700 text-gray-300 hover:border-accent-blue hover:text-white'
            )}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            Auto Scroll
          </button>

          <button
            onClick={clearLogs}
            className="inline-flex items-center gap-2 rounded-md border border-dark-700 bg-dark-900 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-accent-red hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Log
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto p-3 space-y-2 text-xs font-mono text-gray-300">
        {logs.length === 0 && (
          <div className="text-center text-gray-500 py-6">No events recorded.</div>
        )}

        {logs.map(log => (
          <div key={log.id} className="rounded-xl border border-dark-700 bg-dark-900 p-3 transition hover:border-accent-blue/30 hover:bg-dark-700">
            <div className="flex items-center gap-2 text-gray-500 text-[11px] mb-1">
              <span>{format(log.timestamp, 'HH:mm:ss')}</span>
              <span className="h-1 w-1 rounded-full bg-gray-500" />
              <span className="uppercase tracking-[0.24em]">{log.type}</span>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <span className="pt-0.5">{getIcon(log.type)}</span>
              <p className={clsx(
                log.type === 'EMERGENCY' ? 'text-accent-red font-semibold' :
                log.type === 'WARNING' ? 'text-accent-orange' :
                log.type === 'SUCCESS' ? 'text-accent-green' :
                'text-gray-200'
              )}>
                {log.message}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
