import React from 'react';
import { SYSTEM_DESIGN_MD } from '../data/logisticData';
import { BookOpen, RefreshCw, Server, Network, Database, ShieldAlert, Cpu } from 'lucide-react';

export const SystemDesignTab: React.FC = () => {
  return (
    <div className="bg-[#090C12] border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-6 font-sans text-slate-200">
      {/* Tab Header Banner */}
      <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <BookOpen className="w-5.5 h-5.5 text-blue-400" />
            System Architecture & Design Document
          </h2>
          <p className="text-xs text-slate-450 font-mono mt-1">
            Enterprise Blueprint for Multi-Agent Orchestration & Resilient Logistics Networks
          </p>
        </div>
        <div className="text-[10px] bg-red-950/20 text-red-400 border border-red-900/40 px-2.5 py-1 rounded font-mono font-bold tracking-wider">
          CLASSIFICATION: CONFIDENTIAL
        </div>
      </div>

      {/* Grid of Architectural Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#05070A]/50 border border-slate-800/80 p-4 rounded-xl flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400">
              <Network className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-bold text-slate-200 text-sm">Flow Orchestration</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            Event-Driven State Transfer across independent Docker/K8s containers. The system replaces centralized cron pollers with active reactive micro-triggers (Apache Kafka event feeds).
          </p>
        </div>

        <div className="bg-[#05070A]/50 border border-slate-800/80 p-4 rounded-xl flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-400">
              <Database className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-bold text-slate-200 text-sm">Real-time Data Storage</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            Adjacency matrix weights cached index in Redis. Time-series ship trackers log directly into TimescaleDB databases to ensure latency-free Dijkstra/A* lookups.
          </p>
        </div>

        <div className="bg-[#05070A]/50 border border-slate-800/80 p-4 rounded-xl flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
              <ShieldAlert className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-bold text-slate-200 text-sm">Security & Audit Proofs</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            Immutable log hashes for audit security. Integrates directly with SOC-2 control planes, keeping automated rationales for all routed decisions.
          </p>
        </div>
      </div>

      {/* Main Document Details */}
      <div className="bg-[#05070A]/30 border border-slate-800 p-5 rounded-xl">
        <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400 font-mono mb-4 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-blue-400 animate-pulse" />
          I. Core Pipeline Orchestrator Specification
        </h3>

        <div className="space-y-4 text-xs leading-relaxed text-slate-350">
          <p>
            Logistics routing decisions are highly volatile, relying on dynamic variables that vary minute-by-minute. A traditional monolithic database solver lacks resilience when handling sudden, external anomalies (such as labor strikes, storm corridors, or extreme fuel price spikes).
          </p>
          <p>
            Our architecture introduces the <strong>Tri-Agent Alliance</strong>, modeled as a directed acyclic state graph. Node coordinates and routes are evaluated reactively:
          </p>
          
          <ul className="list-disc pl-5 space-y-2 text-slate-450">
            <li>
              <strong className="text-slate-200">State Transition</strong>: At any node failure, State dictionary is parsed. A JSON metadata dictionary holding cargo constraints, SLA windows, origin, and destination is passed between agent containers sequentially.
            </li>
            <li>
              <strong className="text-slate-200">Failure Boundaries</strong>: If the route optimizer outputs no bypass nodes (e.g., due to isolated geography), the state immediately shifts to human operator intervention, stopping silent failures.
            </li>
            <li>
              <strong className="text-slate-200">Dynamic Edge Weights</strong>: Weather severity indicators are converted directly into heavy weight costs which are appended to connection lines on the graph (e.g., a "Critical" snowstorm adds a multiplier of +5.0 to transit weights, triggering alternate routes automatically).
            </li>
          </ul>
        </div>
      </div>

      {/* Interactive Architecture Flow Diagram */}
      <div className="bg-[#05070A] border border-slate-800 rounded-xl p-5">
        <h3 className="text-xs font-bold text-slate-200 font-mono tracking-wider uppercase mb-4">
          Visual Interaction Topology Blueprint
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center font-mono text-[11px]">
          <div className="p-4 rounded bg-[#090C12] border border-rose-900/60 text-rose-300">
            <h4 className="font-bold">1. Intercept telemetry</h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-snug">Disruption Handler parses weather & strikes feeds. Blocks targets.</p>
          </div>
          
          <div className="p-4 rounded bg-[#090C12] border border-blue-900/60 text-blue-300">
            <h4 className="font-bold">2. Path Optimization</h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-snug">Route Optimizer runs Dijkstra shortest-path bypassing blocked hubs.</p>
          </div>

          <div className="p-4 rounded bg-[#090C12] border border-emerald-900/60 text-emerald-300">
            <h4 className="font-bold">3. Financial Audit</h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-snug">Cost Controller optimizes P&L vs penalty thresholds.</p>
          </div>

          <div className="p-4 rounded bg-[#090C12] border border-amber-900/60 text-amber-300">
            <h4 className="font-bold">4. HITL Dispatcher</h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-snug">Renders UI controls for approvals or commits automatically.</p>
          </div>
        </div>
      </div>

      {/* SLA guarantees */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-slate-400">
        <div className="bg-slate-900/20 border border-slate-850 p-4 rounded-xl leading-relaxed">
          <span className="font-bold text-slate-200 text-xs block mb-1">DATA STRATEGY & CAPACITIES</span>
          Coordinates are mapped against static hub locations across North American zones, permitting localized clustering algorithms. Real-time geo-inputs of the moving vehicles can recalculate route steps live at each terminal junction checkpoint.
        </div>
        <div className="bg-slate-900/20 border border-slate-850 p-4 rounded-xl leading-relaxed">
          <span className="font-bold text-slate-200 text-xs block mb-1">ENTERPRISE COMPLIANCE</span>
          Every log includes cryptographic validation hashes of states, permitting easy compliance checks during SOC 2 audits, verifying that no cargo reroute occurred without authorized agents/managers clearing the P&L variance.
        </div>
      </div>
    </div>
  );
};
