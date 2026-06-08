import React, { useState, useMemo } from 'react';
import { EXPERT_RATIONALES } from '../data/logisticData';
import { ExplainabilityLogEntry } from '../types';
import { FileText, Search, Filter, ShieldAlert, ArrowRight, UserCheck, ShieldAlert as AlertIcon, Eye } from 'lucide-react';

export const ExplainabilityTab: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedEntry, setSelectedEntry] = useState<ExplainabilityLogEntry | null>(EXPERT_RATIONALES[0]);

  // Filter entries
  const filteredEntries = useMemo(() => {
    return EXPERT_RATIONALES.filter(entry => {
      const matchSearch = 
        entry.shipmentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.cargo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.triggerEvent.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = 
        filterStatus === 'all' || 
        entry.approvalStatus === filterStatus;

      return matchSearch && matchStatus;
    });
  }, [searchTerm, filterStatus]);

  return (
    <div className="bg-[#090C12] border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-6 font-sans text-slate-200">
      
      {/* Header Info Banner */}
      <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <FileText className="w-5.5 h-5.5 text-blue-400" />
            Decision Explainability & Audit Logs
          </h2>
          <p className="text-xs text-slate-450 font-mono mt-1">
            Signed agent-by-agent step justification sequences verifying compliance parameters
          </p>
        </div>
      </div>

      {/* Main Grid: Left lists entries, Right displays selected entry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Directory of logs (5 columns) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex gap-2">
            {/* Search Box */}
            <div className="relative flex-grow">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search logs (S-701, wafers...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#05070A] border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>
            
            {/* Filter Toggle */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="py-1.5 px-3 rounded-lg bg-[#05070A] border border-slate-800 text-xs text-slate-355 focus:outline-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="auto_passed">Auto Passed</option>
            </select>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto scrollbar-thin rounded-xl">
            {filteredEntries.length === 0 ? (
              <div className="text-center p-8 text-xs text-slate-500 border border-slate-800 rounded-xl bg-[#05070A]/30">
                No matching explainability log traces found
              </div>
            ) : (
              filteredEntries.map(entry => {
                const isSelected = selectedEntry?.id === entry.id;
                return (
                  <div
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    className={`p-3 rounded-xl border cursor-pointer select-none transition-all ${
                      isSelected
                        ? 'bg-[#05070A] border-blue-500 shadow-lg text-white'
                        : 'bg-[#05070A]/30 border-slate-800 hover:bg-[#05070A]/60'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-blue-400 font-bold">{entry.shipmentId}</span>
                      <span className={`text-[9px] font-bold font-mono tracking-wide uppercase px-2 py-0.5 rounded border ${
                        entry.approvalStatus === 'approved'
                          ? 'bg-emerald-950/60 text-emerald-400 border-emerald-900/85'
                          : entry.approvalStatus === 'pending'
                          ? 'bg-amber-950/60 text-amber-400 border-amber-900/85 animate-pulse'
                          : 'bg-indigo-950/60 text-indigo-400 border-indigo-900/85'
                      }`}>
                        {entry.approvalStatus}
                      </span>
                    </div>

                    <h4 className="text-xs text-slate-200 mt-1 truncate font-medium">{entry.cargo}</h4>
                    <p className="text-[10px] text-slate-450 mt-1 truncate font-mono">Trigger: {entry.triggerEvent}</p>
                    
                    <div className="mt-2 flex justify-between items-center text-[10px] font-mono text-slate-500 border-t border-slate-800/60 pt-2">
                      <span>Value: ${(entry.cargoValue / 1000).toLocaleString()}k</span>
                      <span className="text-blue-400 font-sans flex items-center gap-1">
                        View Audit Trace <Eye className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Selected Trace Details (7 columns) */}
        <div className="lg:col-span-7 bg-[#05070A] border border-slate-800 rounded-xl p-5 h-[520px] flex flex-col justify-between overflow-y-auto scrollbar-thin">
          {selectedEntry ? (
            <div className="flex flex-col gap-4">
              {/* Detailed Header Info */}
              <div className="border-b border-slate-800 pb-3 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-blue-400 font-bold">{selectedEntry.shipmentId} AUDIT TRAIL</span>
                    <span className="text-[9px] font-mono text-slate-500">Hash ID (SHA-256): {selectedEntry.id.toLowerCase()}</span>
                  </div>
                  <h3 className="font-bold text-slate-200 text-sm mt-1">{selectedEntry.cargo}</h3>
                </div>
                
                <span className={`text-[10px] font-bold font-mono tracking-wide uppercase px-2.5 py-0.5 rounded border ${
                  selectedEntry.approvalStatus === 'approved'
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-500'
                    : selectedEntry.approvalStatus === 'pending'
                    ? 'bg-amber-950 text-amber-400 border-amber-500 animate-pulse'
                    : 'bg-indigo-950 text-indigo-400 border-indigo-500'
                }`}>
                  {selectedEntry.approvalStatus}
                </span>
              </div>

              {/* Cost Delta & SLA details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-center font-mono text-[10px]">
                <div className="bg-[#090C12] p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">ORIGINAL COST</span>
                  <span className="text-slate-350 text-xs font-sans font-bold">${selectedEntry.originalCost.toLocaleString()}</span>
                </div>
                <div className="bg-[#090C12] p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">NEW AUDITED COST</span>
                  <span className="text-blue-450 text-xs font-sans font-bold">${selectedEntry.newCost.toLocaleString()}</span>
                </div>
                <div className="bg-[#090C12] p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">MARGIN DELTA</span>
                  <span className="text-rose-400 text-xs font-sans font-bold">
                    +${(selectedEntry.newCost - selectedEntry.originalCost).toLocaleString()}
                  </span>
                </div>
                <div className="bg-[#090C12] p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">DELIVERY WINDOW</span>
                  <span className="text-slate-300 text-xs font-sans font-bold">
                    {selectedEntry.transitTimeNew} hrs / {selectedEntry.slaLimit} hrs SLA
                  </span>
                </div>
              </div>

              {/* Interactive Route Change Pathway */}
              <div className="bg-[#090C12] border border-slate-800 rounded-xl p-3 text-[11px] font-mono">
                <span className="text-slate-500 block mb-1">ROUTING HIGHWAY BYPASS SEQUENCE:</span>
                <div className="flex items-center gap-1.5 text-slate-100 flex-wrap mt-2">
                  <span className="bg-red-950/60 text-red-400 border border-red-900/60 font-bold px-1.5 py-0.5 rounded">DEN VER (BLOCKED)</span>
                  <span className="text-slate-550 font-sans font-black">&rArr;</span>
                  <span className="text-slate-400">Rerouted bypass:</span>
                  {selectedEntry.newRoute.map((rId, idx) => (
                    <React.Fragment key={rId}>
                      <span className="bg-[#05070A] border border-slate-800 px-1.5 py-0.5 rounded text-blue-300 font-bold">
                        {rId}
                      </span>
                      {idx < selectedEntry.newRoute.length - 1 && <span className="text-slate-750">&rarr;</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* The 3 Agents Rationales Details */}
              <div className="space-y-3.5 border-t border-slate-800 pt-3 flex-grow">
                <div>
                  <h4 className="text-xs font-bold text-rose-400 font-mono tracking-wider flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                    DISRUPTION INTERDICTION LOG
                  </h4>
                  <p className="text-[11px] text-zinc-300 leading-relaxed pl-3 border-l border-rose-900">
                    {selectedEntry.rationales.disruptionHandler}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-blue-450 font-mono tracking-wider flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-450 animate-pulse" />
                    ROUTE OPTIMIZATION RATIONALE
                  </h4>
                  <p className="text-[11px] text-zinc-300 leading-relaxed pl-3 border-l border-blue-900">
                    {selectedEntry.rationales.routeOptimizer}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-emerald-400 font-mono tracking-wider flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    COST CONTROLLER SLA PLA ANALYSIS
                  </h4>
                  <p className="text-[11px] text-zinc-350 leading-relaxed pl-3 border-l border-emerald-900">
                    {selectedEntry.rationales.costController}
                  </p>
                </div>
              </div>

              {/* HITL details */}
              {selectedEntry.approvalRequired && (
                <div className="bg-[#090C12] border border-amber-900/40 rounded-xl p-3 flex justify-between items-center text-xs">
                  <div className="flex gap-2 items-center text-amber-350">
                    <UserCheck className="w-4 h-4 text-amber-450" />
                    <div>
                      <span className="font-bold font-mono text-[10px] block text-slate-500 uppercase">Supervisor Status</span>
                      {selectedEntry.approvedBy ? `Cleared by: ${selectedEntry.approvedBy}` : 'Awaiting manual clearing code...'}
                    </div>
                  </div>
                  
                  <span className="font-mono text-[10px] italic text-slate-500">HITL Required for $500k+ assets</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center p-20 text-xs text-slate-500">
              Select an explainability audit log from the directory to review signed agent rationales.
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};
