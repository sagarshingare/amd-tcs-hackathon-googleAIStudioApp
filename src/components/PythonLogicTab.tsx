import React, { useState } from 'react';
import { PYTHON_ORCHESTRATOR_CODE } from '../data/logisticData';
import { Code, Play, RefreshCw, Terminal, CheckCircle2 } from 'lucide-react';

interface MockStateDict {
  shipment_id: string;
  cargo_name: string;
  cargo_value: number;
  current_route: string[];
  sla_hours: number;
  hours_elapsed: number;
  original_cost: number;
  proposed_route: string[] | null;
  proposed_cost: number | null;
  estimated_transit_hours: number | null;
  active_disruption: { location_hub: string; type: string; severity: string } | null;
  disruption_detected: boolean;
  reroute_calculated: boolean;
  cost_validated: boolean;
  requires_human_approval: boolean;
  approval_status: string;
  log_history: string[];
}

export const PythonLogicTab: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);
  
  const [stateDict, setStateDict] = useState<MockStateDict>({
    shipment_id: 'S-701',
    cargo_name: 'Next-Gen Silicon Wafers',
    cargo_value: 1250000,
    current_route: ['SF', 'DEN', 'CHI', 'NY'],
    sla_hours: 36,
    hours_elapsed: 4,
    original_cost: 4500,
    proposed_route: null,
    proposed_cost: null,
    estimated_transit_hours: null,
    active_disruption: { location_hub: 'DEN', type: 'Blizzard Storm corridor', severity: 'critical' },
    disruption_detected: false,
    reroute_calculated: false,
    cost_validated: false,
    requires_human_approval: false,
    approval_status: 'PENDING',
    log_history: ['[System] Ingestion pipeline launched. Cargo S-701 active track loaded.']
  });

  const resetStateSimulator = () => {
    setActiveStep(0);
    setStateDict({
      shipment_id: 'S-701',
      cargo_name: 'Next-Gen Silicon Wafers',
      cargo_value: 1250000,
      current_route: ['SF', 'DEN', 'CHI', 'NY'],
      sla_hours: 36,
      hours_elapsed: 4,
      original_cost: 4500,
      proposed_route: null,
      proposed_cost: null,
      estimated_transit_hours: null,
      active_disruption: { location_hub: 'DEN', type: 'Blizzard Storm corridor', severity: 'critical' },
      disruption_detected: false,
      reroute_calculated: false,
      cost_validated: false,
      requires_human_approval: false,
      approval_status: 'PENDING',
      log_history: ['[System] Ingestion pipeline launched. Cargo S-701 active track loaded.']
    });
  };

  const executeSimulatorStep = () => {
    if (activeStep === 0) {
      // Step 1: Disruption intercepts node blockage
      setStateDict(prev => ({
        ...prev,
        disruption_detected: true,
        log_history: [
          ...prev.log_history,
          `[Disruption Handler] INTERCEPT: Critical Blizzard detected at ${prev.active_disruption?.location_hub}. Triggered rerouting.`
        ]
      }));
      setActiveStep(1);
    } else if (activeStep === 1) {
      // Step 2: Route Optimizer recalculates
      setStateDict(prev => ({
        ...prev,
        reroute_calculated: true,
        proposed_route: ['SF', 'LA', 'HOU', 'ATL', 'NY'],
        estimated_transit_hours: 31,
        log_history: [
          ...prev.log_history,
          `[Route Optimizer] Dijkstra path recalculation successful. SF -> NY bypass DEN via [SF, LA, HOU, ATL, NY]. Transit est: 31hrs.`
        ]
      }));
      setActiveStep(2);
    } else if (activeStep === 2) {
      // Step 3: Cost Controller evaluates and flags approval requirement
      setStateDict(prev => {
        const isHighValue = prev.cargo_value >= 1000000;
        return {
          ...prev,
          cost_validated: true,
          proposed_cost: 7100,
          requires_human_approval: isHighValue,
          approval_status: isHighValue ? 'PENDING_HITL_APPROVAL' : 'AUTO_PASSED',
          log_history: [
            ...prev.log_history,
            `[Cost Controller] AUDIT COMPLETE: Alternate route cost: $7,100 (+$2,600). Margin acceptable. High value cargo ($1.25M) flagged: requires human supervisor approval.`
          ]
        };
      });
      setActiveStep(3);
    } else if (activeStep === 3) {
      // Step 4: Approved
      setStateDict(prev => ({
        ...prev,
        approval_status: 'APPROVED',
        log_history: [
          ...prev.log_history,
          `[System] HUMAN APPROVAL RECEIVED. Reroute dispatch committed. Fleet notified.`
        ]
      }));
      setActiveStep(4);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans text-slate-200">
      
      {/* Dynamic Python Orchestrator State Simulator - LEFT (5 columns) */}
      <div className="lg:col-span-5 bg-[#090C12] border border-slate-800 rounded-2xl p-5 shadow-2xl h-[650px] flex flex-col justify-between">
        <div>
          <h3 className="font-sans text-sm font-semibold tracking-wide text-slate-200 border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-blue-400" />
            LIVE AGENT STATE STATE-MACHINE SANDBOX
          </h3>
          
          <p className="text-xs text-slate-450 leading-relaxed mb-4">
            Step through how Python LangGraph agents dynamically read and mutate the un-compiled thread state on trigger events.
          </p>

          {/* Execution steps */}
          <div className="space-y-4 font-sans">
            <div className={`p-3 rounded-lg border text-xs transition-all ${activeStep >= 1 ? 'bg-[#05070A] border-rose-900/40 text-slate-250 shadow-sm' : 'bg-[#05070A]/20 border-slate-850 text-slate-600'}`}>
              <div className="flex justify-between items-center font-mono">
                <span className="font-bold">1. Disruption Detection</span>
                {activeStep >= 1 && <span className="text-rose-450 font-bold uppercase text-[9px]">Intercepted</span>}
              </div>
              <p className="text-[11px] text-slate-450 mt-1">Disruption agent detects weather hazard corridor blockage at Denver.</p>
            </div>

            <div className={`p-3 rounded-lg border text-xs transition-all ${activeStep >= 2 ? 'bg-[#05070A] border-blue-900/40 text-slate-250 shadow-sm' : 'bg-[#05070A]/20 border-slate-850 text-slate-600'}`}>
              <div className="flex justify-between items-center font-mono">
                <span className="font-bold">2. PathSolver Optimizer</span>
                {activeStep >= 2 && <span className="text-blue-400 font-bold uppercase text-[9px]">Dijkstra Solved</span>}
              </div>
              <p className="text-[11px] text-slate-450 mt-1">Optimizer runs graph recalculation logic avoiding disabled coordinates.</p>
            </div>

            <div className={`p-3 rounded-lg border text-xs transition-all ${activeStep >= 3 ? 'bg-[#05070A] border-emerald-900/40 text-slate-250 shadow-sm' : 'bg-[#05070A]/20 border-slate-850 text-slate-600'}`}>
              <div className="flex justify-between items-center font-mono">
                <span className="font-bold">3. Cost Auditor Analysis</span>
                {activeStep >= 3 && <span className="text-emerald-450 font-bold uppercase text-[9px]">Audited</span>}
              </div>
              <p className="text-[11px] text-slate-450 mt-1">Cost controller tracks fuel, mileage spikes & SLA window constraints.</p>
            </div>
            
            <div className={`p-3 rounded-lg border text-xs transition-all ${activeStep >= 4 ? 'bg-[#05070A] border-amber-900/40 text-slate-250 shadow-sm' : 'bg-[#05070A]/20 border-slate-850 text-slate-600'}`}>
              <div className="flex justify-between items-center font-mono">
                <span className="font-bold">4. Final Verification State</span>
                {activeStep >= 4 && <span className="text-amber-450 font-bold uppercase text-[9px]">Approved</span>}
              </div>
              <p className="text-[11px] text-slate-450 mt-1">System commits final dispatch payload or holds for HITL authorization.</p>
            </div>
          </div>
        </div>

        {/* Console Logs */}
        <div className="my-3 bg-[#05070A] border border-slate-800/80 p-3 rounded-lg h-36 overflow-y-auto font-mono text-[10px] text-zinc-300 flex flex-col gap-1.5 scrollbar-thin">
          <div className="text-slate-500 border-b border-slate-800/60 pb-1 mb-1 font-bold uppercase tracking-wider text-[9px]">Simulated Agent Terminal:</div>
          {stateDict.log_history.map((log, idx) => (
            <div key={idx} className="leading-snug">
              {log}
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={executeSimulatorStep}
            disabled={activeStep >= 4}
            className={`flex-grow font-sans font-semibold text-xs py-2.5 px-4 rounded-lg select-none transition-all flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white border border-blue-700 shadow-md cursor-pointer ${
              activeStep >= 4 ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            <Play className="w-3.5 h-3.5" /> Execute Next State Node
          </button>
          
          <button
            onClick={resetStateSimulator}
            className="font-mono text-[10px] text-slate-400 bg-[#05070A] border border-slate-800 hover:bg-[#090C12] py-2.5 px-3 rounded-lg select-none cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Production Python Code Viewer - RIGHT (7 columns) */}
      <div className="lg:col-span-7 bg-[#090C12] border border-slate-800 rounded-2xl p-5 shadow-2xl h-[650px] flex flex-col">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3">
          <h3 className="font-sans text-sm font-semibold tracking-wide text-slate-200 flex items-center gap-2">
            <Code className="w-4 h-4 text-blue-400" />
            CORE ORCHESTRATOR PYTHON LOGIC (LANGGRAPH SPEC)
          </h3>
          <span className="text-[10px] text-slate-500 font-mono">module_orchestrator.py</span>
        </div>
 
        <p className="text-xs text-slate-450 mb-2 leading-relaxed font-sans">
          Production implementation containing our typing constraints, multi-agent evaluation cycles, and shortest path Dijkstra network graph solver.
        </p>

        {/* Code Content Box */}
        <pre className="flex-grow bg-[#05070A] border border-slate-800/80 rounded-xl p-4 overflow-auto font-mono text-[10px] leading-relaxed text-zinc-300 scrollbar-thin">
          <code>{PYTHON_ORCHESTRATOR_CODE}</code>
        </pre>
      </div>

    </div>
  );
};
