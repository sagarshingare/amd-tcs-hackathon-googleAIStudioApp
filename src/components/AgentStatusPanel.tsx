import React from 'react';
import { Route, AlertTriangle, ShieldCheck, Cpu, ArrowRight } from 'lucide-react';
import { OrchestratorState } from '../types';

interface AgentStatusPanelProps {
  orchestratorState: OrchestratorState;
  onAutoSimulateStep?: () => void;
  onResetSimulation?: () => void;
}

export const AgentStatusPanel: React.FC<AgentStatusPanelProps> = ({
  orchestratorState,
  onAutoSimulateStep,
  onResetSimulation
}) => {
  const { currentStage, activeDisruptionId, activeShipmentId } = orchestratorState;

  // Render individual Agent Card properties dynamically
  const agents = [
    {
      name: 'Disruption Handler Agent',
      icon: <AlertTriangle className="w-5 h-5 text-rose-400" />,
      role: 'Global Telemetry & Event Interdiction',
      algorithms: 'Heuristic Node Impact Mapping',
      state: currentStage === 'disruption_intercept' ? 'processing' : 'standby',
      desc: 'Monitors real-time feeds (weather indices, worker wildcats, port delays). Hooks into active corridors, shutting down impacted lanes in the system graph.',
      stats: 'Ingestion rate: 142 events/sec | Alert threshold: Severity ≥ High'
    },
    {
      name: 'Route Optimizer Agent',
      icon: <Route className="w-5 h-5 text-cyan-400" />,
      role: 'Graph Topology Computational Solver',
      algorithms: 'Dijkstra / Weighted A* algorithm',
      state: currentStage === 'route_calculation' ? 'processing' : 'standby',
      desc: 'Re-solves dynamic optimal transit corridors when a target node is flagged blocked. Uses network adjacency edges, forcing weight coefficients of blocked nodes to infinity.',
      stats: 'Graph Recalculation: < 14ms | Path confidence: 99.8%'
    },
    {
      name: 'Cost Controller Agent',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      role: 'Transaction P&L & SLA Risk Auditing',
      algorithms: 'Marginal Cost-to-Serve Optimizer',
      state: currentStage === 'cost_evaluation' ? 'processing' : 'standby',
      desc: 'Compares alternative route cost overheads plus fuel volatility surcharges against delivery SLA latency risks. Determines automatic rerouting bounds or escalates to human approval.',
      stats: 'Auto-approval limit: < $1,000 variance | SLA window calculation: Multi-point'
    }
  ];

  return (
    <div className="bg-[#090C12] border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between h-full min-h-[520px]">
      <div>
        <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
          <h3 className="font-sans text-sm font-semibold tracking-wide text-slate-200 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-450 animate-pulse" />
            MULTI-AGENT ORCHESTRATION LAYER
          </h3>
          <span className="text-[10px] bg-[#05070A] border border-slate-800 px-2 py-0.5 rounded font-mono text-blue-400 uppercase font-bold tracking-wider">
            State: {currentStage}
          </span>
        </div>

        {/* Current State Indicator Grid */}
        <div className="mb-4 bg-[#05070A] p-3 rounded-xl border border-slate-800">
          <h4 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">Orchestration pipeline execution flow</h4>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
            <div className={`px-2 py-1 rounded transition-all ${currentStage === 'disruption_intercept' ? 'bg-rose-950 font-bold border border-rose-500/80 text-rose-300 animate-pulse' : 'bg-[#05070A] text-slate-500 border border-slate-850/40'}`}>
              1. Disruption Intercept
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-700" />
            <div className={`px-2 py-1 rounded transition-all ${currentStage === 'route_calculation' ? 'bg-blue-950 font-bold border border-blue-500/80 text-blue-300' : 'bg-[#05070A] text-slate-500 border border-slate-850/40'}`}>
              2. Route Optimizer
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-700" />
            <div className={`px-2 py-1 rounded transition-all ${currentStage === 'cost_evaluation' ? 'bg-emerald-950 font-bold border border-emerald-500/80 text-emerald-300' : 'bg-[#05070A] text-slate-500 border border-slate-850/40'}`}>
              3. Finance Audit
            </div>
            {currentStage === 'human_approval' && (
              <>
                <ArrowRight className="w-3.5 h-3.5 text-slate-700" />
                <div className="px-2 py-1 rounded bg-amber-950 font-bold border border-amber-500 text-amber-300 animate-pulse">
                  4. HITL Approval
                </div>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Cards Grid */}
        <div className="space-y-3">
          {agents.map((agent, idx) => {
            const isActive = agent.state === 'processing';
            return (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border transition-all duration-300 ${
                  isActive
                    ? 'bg-[#05070A] border-blue-500/60 shadow-lg shadow-blue-950/25'
                    : 'bg-[#05070A]/30 border-slate-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex gap-2.5">
                    <div className={`p-1.5 rounded-lg ${isActive ? 'bg-[#05070A] border border-slate-800' : 'bg-[#05070A]'}`}>
                      {agent.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-200 text-xs tracking-wide">{agent.name}</h4>
                      <span className="text-[9px] text-slate-400 font-mono italic block">{agent.role}</span>
                    </div>
                  </div>

                  {/* Operational bubble */}
                  <span
                    className={`text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${
                      isActive
                        ? 'bg-blue-950/60 text-blue-450 border-blue-500/80 animate-pulse'
                        : 'bg-[#05070A] text-slate-600 border-slate-850'
                    }`}
                  >
                    {isActive ? 'ACTIVE_OPTIMIZING' : 'STANDBY'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-350 leading-relaxed mt-2 font-sans">{agent.desc}</p>

                {/* Agent diagnostics metadata overlay */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/60 grid grid-cols-2 gap-2 text-[9px] font-mono text-slate-550">
                  <div>Engine: <span className="text-slate-350">{agent.algorithms}</span></div>
                  <div className="text-right">Metrics: <span className="text-slate-450">{agent.stats}</span></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual step controls */}
      {onAutoSimulateStep && (
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex gap-2">
          <button
            onClick={onAutoSimulateStep}
            disabled={currentStage === 'human_approval'}
            className={`flex-grow font-sans font-semibold text-xs py-2 px-4 rounded-lg select-none transition-all flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-500 text-white border border-blue-700 shadow-md cursor-pointer ${
              currentStage === 'human_approval' ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            {currentStage === 'idle' ? 'Inject Random Telemetry Disruption' : 'Step AI Orchestration Tunnel'}
          </button>
          
          <button
            onClick={onResetSimulation}
            className="font-mono text-[10px] text-slate-400 bg-[#05070A] border border-slate-800 hover:bg-[#090C12] py-2 px-3 rounded-lg select-none cursor-pointer"
          >
            Reset Fleet
          </button>
        </div>
      )}
    </div>
  );
};
