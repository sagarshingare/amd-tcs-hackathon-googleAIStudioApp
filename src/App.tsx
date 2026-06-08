import { useState, useMemo } from 'react';
import {
  INITIAL_SHIPMENTS,
  INITIAL_DISRUPTIONS,
  SYSTEM_HUBS,
  solveDijkstraPath
} from './data/logisticData';
import { Shipment, DisruptionEvent, OrchestratorState, OrchestratorLogLine, ShipmentStatus } from './types';
import { MapVisualization } from './components/MapVisualization';
import { AgentStatusPanel } from './components/AgentStatusPanel';
import { SystemDesignTab } from './components/SystemDesignTab';
import { PythonLogicTab } from './components/PythonLogicTab';
import { DeploymentTab } from './components/DeploymentTab';
import { ExplainabilityTab } from './components/ExplainabilityTab';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  FileText,
  Code,
  Server,
  CloudSnow,
  Flame,
  Volume2,
  DollarSign,
  TrendingUp,
  Percent,
  Clock,
  UserCheck,
  RotateCcw
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'architecture' | 'python' | 'rationales' | 'devops'>('dashboard');
  
  // Simulation states
  const [shipments, setShipments] = useState<Shipment[]>(INITIAL_SHIPMENTS);
  const [disruptions, setDisruptions] = useState<DisruptionEvent[]>(INITIAL_DISRUPTIONS);
  const [activeShipmentId, setActiveShipmentId] = useState<string | null>('S-701');
  
  const [orchestratorState, setOrchestratorState] = useState<OrchestratorState>({
    currentStage: 'idle',
    activeDisruptionId: null,
    activeShipmentId: null,
    logs: [
      {
        id: 'L-1',
        timestamp: '15:40:02',
        agentName: 'System',
        message: 'Telemetry ingestion layer initialized successfully.',
        type: 'info'
      },
      {
        id: 'L-2',
        timestamp: '15:40:05',
        agentName: 'System',
        message: 'A* & Dijkstra weights loaded. Listening on Kafka topic: "us-hubs-telemetry".',
        type: 'success'
      }
    ]
  });

  // Calculate blocked hubs currently unresolved
  const blockedHubs = useMemo(() => {
    const blocked = new Set<string>();
    disruptions.forEach(d => {
      if (!d.resolved) {
        blocked.add(d.locationHubId);
      }
    });
    return blocked;
  }, [disruptions]);

  // Handle shipment selection
  const handleSelectShipment = (id: string) => {
    setActiveShipmentId(id);
    // Sync orchestrator log focuses if it helps
  };

  // Helper to add orchestrator console lines
  const addLogLine = (agentName: OrchestratorLogLine['agentName'], message: string, type: OrchestratorLogLine['type'] = 'info') => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLine: OrchestratorLogLine = {
      id: Math.random().toString(),
      timestamp: timeStr,
      agentName,
      message,
      type
    };
    setOrchestratorState(prev => ({
      ...prev,
      logs: [newLine, ...prev.logs]
    }));
  };

  // 1. RESOLVE DISRUPTION DYNAMICALLY
  const handleResolveDisruption = (disruptionId: string) => {
    const target = disruptions.find(d => d.id === disruptionId);
    if (!target) return;

    // Set resolved to true
    setDisruptions(prev => prev.map(d => d.id === disruptionId ? { ...d, resolved: true } : d));
    addLogLine('System', `RESOLVED Incident Alert [${target.id}] at ${target.locationName}.`, 'success');

    // Trigger state transition back to route correction
    setShipments(prev => prev.map(sh => {
      if (sh.status === 'delayed' || sh.status === 'rerouted') {
        // Re-solve path to verify if we can revert back to original ideal route
        const currentBlocked = new Set<string>(blockedHubs);
        currentBlocked.delete(target.locationHubId); // Proactively assume resolved for path solver
        const normalPath = solveDijkstraPath(sh.origin, sh.destination, currentBlocked);
        
        if (normalPath) {
          return {
            ...sh,
            route: normalPath,
            status: 'on_schedule' as ShipmentStatus,
            costToServe: Math.max(sh.costToServe - 800, 3000) // Lower cost
          };
        }
      }
      return sh;
    }));
  };

  // 2. INJECT RANDOM AD-HOC TELEMETRY DISRUPTION
  const handleInjectDisruption = () => {
    const locations = [
      { id: 'MIA', name: 'Miami Hub', desc: 'Port Miami workers initiate wildcat labor blockades.' },
      { id: 'SF', name: 'San Francisco Hub', desc: 'High magnitude earthquake tremors restrict truck dispatch lanes.' },
      { id: 'LA', name: 'Los Angeles Hub', desc: 'Sinking barge blocks local harbor terminal loading rails.' },
      { id: 'ATL', name: 'Atlanta Distribution', desc: 'Severely degraded highway I-85 congestion from chemical truck spill.' }
    ];

    // Pick one location not currently blocked
    const available = locations.filter(loc => !blockedHubs.has(loc.id));
    if (available.length === 0) {
      addLogLine('System', 'All major hubs currently experiences blockages. Ingestion throttled.', 'warn');
      return;
    }

    const selected = available[Math.floor(Math.random() * available.length)];
    const types: ('weather' | 'strike' | 'volatility')[] = ['weather', 'strike', 'volatility'];
    const chosenType = types[Math.floor(Math.random() * types.length)];

    const id = `D-${Math.floor(100 + Math.random() * 900)}`;
    const newDisruption: DisruptionEvent = {
      id,
      type: chosenType,
      severity: 'high',
      locationHubId: selected.id,
      locationName: selected.name,
      description: selected.desc,
      timestamp: new Date().toISOString(),
      resolved: false
    };

    setDisruptions(prev => [newDisruption, ...prev]);
    addLogLine('Disruption Handler', `TELEMETRY EVENT: Alert [${id}] flagged at ${selected.name}! Initiating graph lookup state...`, 'warn');

    // Automatically highlight the impacted shipments if possible and trigger the orchestrator
    const affected = shipments.find(s => s.route.includes(selected.id));
    if (affected) {
      setActiveShipmentId(affected.id);
      setOrchestratorState(prev => ({
        ...prev,
        currentStage: 'disruption_intercept',
        activeDisruptionId: id,
        activeShipmentId: affected.id
      }));
      addLogLine('Disruption Handler', `Shipment [${affected.id}] intersecting hazard zone of ${selected.id}. Issuing state freeze.`, 'warn');
    }
  };

  // 3. STEP INTERACTIVE AI STATE MACHINE FOR ORCHESTRATION
  const handleAutoSimulateStep = () => {
    const stage = orchestratorState.currentStage;
    
    if (stage === 'idle') {
      // Find a shipment currently intersecting a blocked hub that is on template path but not yet rerouted
      const candidate = shipments.find(sh => {
        const containsBlocked = sh.route.some(hId => blockedHubs.has(hId));
        return containsBlocked && sh.status === 'on_schedule';
      });

      if (!candidate) {
        addLogLine('System', 'All current fleet routes fully cleared. Sla metrics operating at peak efficiency.', 'success');
        // Let's create an ad-hoc disruption to demonstrate state transitions!
        handleInjectDisruption();
        return;
      }

      // Found candidate!
      // Find the specific active disruption
      const intersectingHub = candidate.route.find(hId => blockedHubs.has(hId))!;
      const matchingDisruption = disruptions.find(d => d.locationHubId === intersectingHub && !d.resolved)!;

      setOrchestratorState(prev => ({
        ...prev,
        currentStage: 'disruption_intercept',
        activeShipmentId: candidate.id,
        activeDisruptionId: matchingDisruption.id
      }));
      setActiveShipmentId(candidate.id);
      addLogLine('Disruption Handler', `ANOMALY DETECTED: [${candidate.id}] intersects blocked coordinate [${intersectingHub}]. Starting State evaluation thread.`, 'warn');
    }
    
    else if (stage === 'disruption_intercept') {
      // Move to route optimization calculations
      const candidate = shipments.find(s => s.id === orchestratorState.activeShipmentId)!;
      addLogLine('Disruption Handler', `Evaluating collision severity with active alert [${orchestratorState.activeDisruptionId}]. Escalating to Route Optimizer.`, 'info');
      
      setOrchestratorState(prev => ({
        ...prev,
        currentStage: 'route_calculation'
      }));
    }
    
    else if (stage === 'route_calculation') {
      // Perform dynamic A* / Dijkstra path solver
      const candidate = shipments.find(s => s.id === orchestratorState.activeShipmentId)!;
      const origin = candidate.origin;
      const destination = candidate.destination;

      // Dijkstra execution
      const alternatePath = solveDijkstraPath(origin, destination, blockedHubs);

      if (alternatePath) {
        // Reroute calculated! Store proposed route in local session variables
        addLogLine('Route Optimizer', `Dijkstra Graph calculations succeeded: Alternate pathway bypass found. Path: [${alternatePath.join(' -> ')}]`, 'success');
        
        setOrchestratorState(prev => ({
          ...prev,
          currentStage: 'cost_evaluation'
        }));
      } else {
        addLogLine('Route Optimizer', `FATAL: Network graph isolates ${destination} completely. Bypasses physically impossible. Escalated and parked!`, 'warn');
        setOrchestratorState(prev => ({
          ...prev,
          currentStage: 'idle',
          activeDisruptionId: null,
          activeShipmentId: null
        }));
      }
    }
    
    else if (stage === 'cost_evaluation') {
      // Evaluate finance overhead, SLA constraints, and high value flag (HITL rule)
      const candidate = shipments.find(s => s.id === orchestratorState.activeShipmentId)!;
      const alternatePath = solveDijkstraPath(candidate.origin, candidate.destination, blockedHubs)!;

      const isHighValue = candidate.cargoValue >= 1000000;
      
      if (isHighValue) {
        addLogLine('Cost Controller', `COMPLIANCE DETECTED: Shipment S-701 valued at $${(candidate.cargoValue / 1000).toLocaleString()}k flagged. High-Value SLA bypass requires Human Approval.`, 'warn');
        setOrchestratorState(prev => ({
          ...prev,
          currentStage: 'human_approval'
        }));
      } else {
        // Auto-approve and commit!
        addLogLine('Cost Controller', `Variance Audit complete: Delta overhead: +$600. SLA constraints fully respected. Executing automated bypass dispatch...`, 'success');
        
        // Execute path commit immediately
        setShipments(prev => prev.map(sh => {
          if (sh.id === candidate.id) {
            return {
              ...sh,
              route: alternatePath,
              status: 'rerouted' as ShipmentStatus,
              costToServe: sh.costToServe + 600
            };
          }
          return sh;
        }));

        setOrchestratorState(prev => ({
          ...prev,
          currentStage: 'idle',
          activeDisruptionId: null,
          activeShipmentId: null
        }));
      }
    }
  };

  // 4. MANUAL HITL APPROVAL FOR HIGH-VALUE CARGO
  const handleHITLApproval = (approved: boolean) => {
    const candidateId = orchestratorState.activeShipmentId;
    if (!candidateId) return;

    const candidate = shipments.find(s => s.id === candidateId)!;
    const alternatePath = solveDijkstraPath(candidate.origin, candidate.destination, blockedHubs)!;

    if (approved) {
      addLogLine('System', `Operator clear code received. Committing new dispatch sequence for ${candidateId}.`, 'success');
      
      // Update shipments
      setShipments(prev => prev.map(sh => {
        if (sh.id === candidateId) {
          return {
            ...sh,
            route: alternatePath,
            status: 'rerouted' as ShipmentStatus,
            costToServe: sh.costToServe + 2600
          };
        }
        return sh;
      }));
    } else {
      addLogLine('System', `Reroute deployment rejected by human supervisor. Shipment S-701 parked on emergency holding rails.`, 'warn');
      setShipments(prev => prev.map(sh => {
        if (sh.id === candidateId) {
          return {
            ...sh,
            status: 'delayed' as ShipmentStatus
          };
        }
        return sh;
      }));
    }

    // Return solver back to idle
    setOrchestratorState(prev => ({
      ...prev,
      currentStage: 'idle',
      activeDisruptionId: null,
      activeShipmentId: null
    }));
  };

  // Reset simulation back to defaults
  const handleResetSimulation = () => {
    setShipments(INITIAL_SHIPMENTS);
    setDisruptions(INITIAL_DISRUPTIONS);
    setActiveShipmentId('S-701');
    setOrchestratorState({
      currentStage: 'idle',
      activeDisruptionId: null,
      activeShipmentId: null,
      logs: [
        {
          id: 'L-1',
          timestamp: '15:40:02',
          agentName: 'System',
          message: 'Telemetry ingestion layer initialized successfully.',
          type: 'info'
        },
        {
          id: 'L-2',
          timestamp: '15:40:05',
          agentName: 'System',
          message: 'Dijkstra weights loaded. Listening on Kafka topic: "us-hubs-telemetry".',
          type: 'success'
        }
      ]
    });
  };

  return (
    <div className="min-h-screen bg-[#05070A] font-sans text-slate-350 select-none pb-12 antialiased">
      
      {/* 1. TOP GLOBAL TITLE & NAVIGATION HERO */}
      <header className="border-b border-slate-800 bg-[#090C12] sticky top-0 z-50 px-6 py-3.5 flex flex-col xl:flex-row justify-between items-center gap-4">
        <div className="flex gap-4 items-center">
          <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white">
            <Activity className="w-4.5 h-4.5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight uppercase font-sans">
              Logistics AI Orchestrator
            </h1>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-[0.2em] mt-0.5">
              v4.0.2-Stable // System Architect: Lead AI
            </p>
          </div>
        </div>

        {/* Global tab triggers and metadata */}
        <div className="flex flex-wrap items-center gap-6 justify-center">
          <div className="hidden md:flex gap-6 items-center text-xs font-mono">
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-500 uppercase tracking-wider">System Health</span>
              <span className="text-xs text-emerald-400">OPTIMAL // 99.4%</span>
            </div>
            <div className="h-8 w-px bg-slate-800"></div>
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-500 uppercase tracking-wider">Active Agents</span>
              <span className="text-xs text-blue-400">03 ONLINE</span>
            </div>
          </div>

          <div className="flex items-center bg-[#05070A] border border-slate-800 rounded-lg p-1 text-[11px] font-mono text-slate-400">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-1 px-3 rounded select-none cursor-pointer flex items-center gap-1.5 transition-all outline-none ${
                activeTab === 'dashboard' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/25 font-bold' : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Core Control
            </button>
            
            <button
              onClick={() => setActiveTab('architecture')}
              className={`py-1 px-3 rounded select-none cursor-pointer flex items-center gap-1.5 transition-all outline-none ${
                activeTab === 'architecture' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/25 font-bold' : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Architecture
            </button>

            <button
              onClick={() => setActiveTab('python')}
              className={`py-1 px-3 rounded select-none cursor-pointer flex items-center gap-1.5 transition-all outline-none ${
                activeTab === 'python' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/25 font-bold' : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              <Code className="w-3.5 h-3.5" /> Python Engine
            </button>

            <button
              onClick={() => setActiveTab('rationales')}
              className={`py-1 px-3 rounded select-none cursor-pointer flex items-center gap-1.5 transition-all outline-none ${
                activeTab === 'rationales' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/25 font-bold' : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Explainability
            </button>

            <button
              onClick={() => setActiveTab('devops')}
              className={`py-1 px-3 rounded select-none cursor-pointer flex items-center gap-1.5 transition-all outline-none ${
                activeTab === 'devops' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/25 font-bold' : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              <Server className="w-3.5 h-3.5" /> DevOps Scale
            </button>
          </div>
        </div>
      </header>

      {/* 2. TAB TRANSITION STAGE RAILS */}
      <main className="max-w-7xl mx-auto px-6 mt-6">
        
        {activeTab === 'dashboard' && (
          <div className="flex flex-col gap-6">
            
            {/* 2A. ACTIVE HIGH-LEVEL METRICS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#090C12] border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono block tracking-wider uppercase">SLA COMPLIANCE</span>
                  <span className="text-xl font-bold text-white mt-1 font-mono tracking-tight">99.2%</span>
                </div>
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-900/30">
                  <Percent className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-[#090C12] border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono block tracking-wider uppercase">ROUTE SAVINGS DELTA</span>
                  <span className="text-xl font-bold text-blue-400 mt-1 font-mono tracking-tight">$245.6k</span>
                </div>
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-900/30">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-[#090C12] border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono block tracking-wider uppercase">AVG ROUTE ROI</span>
                  <span className="text-xl font-bold text-white mt-1 font-mono tracking-tight">15.6%</span>
                </div>
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-450 border border-purple-900/30">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-[#090C12] border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono block tracking-wider uppercase">ACTIVE INCIDENT BLOCKAGES</span>
                  <span className="text-xl font-bold text-red-400 mt-1 font-mono tracking-tight">
                    {disruptions.filter(d => !d.resolved).length}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-900/20">
                  <AlertTriangle className="w-4 h-4 animate-pulse" />
                </div>
              </div>
            </div>

            {/* 2B. HITL FLOATING APPROVAL BANNER (CRITICAL PATH) */}
            {orchestratorState.currentStage === 'human_approval' && (
              <div className="bg-[#090C12] border-2 border-amber-500/80 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 text-slate-100 shadow-2xl shadow-amber-950/20 animate-pulse">
                <div className="flex gap-3 items-start">
                  <div className="bg-amber-500 text-slate-950 p-2 rounded-xl">
                    <UserCheck className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm tracking-wide text-amber-400 font-mono">HUMAN-IN-THE-LOOP APPROVAL PROTOCOL</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Shipment <strong className="font-mono text-white text-[12px] bg-[#05070A] px-1.5 py-0.5 rounded border border-slate-800">S-701</strong> ({shipments.find(s=>s.id==='S-701')?.cargo}) is classified as a high-value asset worth $1.25M. The Cost Controller identified a route overhead spike of +$2,600 bypassing weather storm DEN. Please authorize the Dijkstra routing dispatch change.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto font-sans font-bold">
                  <button
                    onClick={() => handleHITLApproval(true)}
                    className="flex-grow md:flex-none text-xs bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-700 px-4 py-2.5 rounded-lg transition-transform cursor-pointer shadow-lg"
                  >
                    Approve and Commit Route
                  </button>
                  <button
                    onClick={() => handleHITLApproval(false)}
                    className="flex-grow md:flex-none text-xs bg-[#05070A] border border-slate-800 hover:bg-[#090C12] text-slate-300 px-4 py-2.5 rounded-lg transition-transform cursor-pointer"
                  >
                    Reject & Hold Logistics
                  </button>
                </div>
              </div>
            )}

            {/* 2C. MAP AND STATUS PANELS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Map Layout Left (7 Columns) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <MapVisualization
                  shipments={shipments}
                  disruptions={disruptions}
                  activeShipmentId={activeShipmentId}
                  onSelectShipment={handleSelectShipment}
                  blockedHubs={blockedHubs}
                />

                {/* Sub-Panel: Dynamic Shipments Feed Directory */}
                <div className="bg-[#090C12] border border-slate-800 rounded-2xl p-5 shadow-2xl">
                  <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 border-b border-slate-800 pb-2">
                    Active Fleet Telemetry Board ({shipments.length} cargo transits)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {shipments.map(sh => {
                      const isSelected = sh.id === activeShipmentId;
                      return (
                        <div
                          key={sh.id}
                          onClick={() => handleSelectShipment(sh.id)}
                          className={`p-3 rounded-xl border cursor-pointer select-none transition-all ${
                            isSelected ? 'bg-[#05070A] border-blue-500 shadow-xl shadow-blue-950/20 text-white' : 'bg-[#05070A]/30 border-slate-800 hover:bg-[#05070A]/60 text-slate-300'
                          }`}
                        >
                          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                            <span className="font-bold text-blue-400">{sh.id}</span>
                            <span className={`px-1.5 py-0.5 rounded uppercase font-bold text-[9px] ${
                              sh.status === 'on_schedule' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/40' : 'bg-red-950/60 text-red-300 border border-red-900/40 font-extrabold animate-pulse'
                            }`}>
                              {sh.status.replace('_', ' ')}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-200 mt-1 truncate">{sh.cargo}</h4>
                          <div className="mt-1.5 grid grid-cols-3 gap-1 text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-1.5">
                            <div>SLA: <span className="text-slate-200 font-semibold">{sh.slaHours}h</span></div>
                            <div>Value: <span className="text-amber-400 font-bold">${(sh.cargoValue/1000).toLocaleString()}k</span></div>
                            <div>Cost: <span className="text-slate-305 font-mono">${sh.costToServe.toLocaleString()}</span></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Status Panel Right (5 Columns) */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                
                <AgentStatusPanel
                  orchestratorState={orchestratorState}
                  onAutoSimulateStep={handleAutoSimulateStep}
                  onResetSimulation={handleResetSimulation}
                />

                {/* Sub-Panel: Dynamic ACTIVE DISRUPTION FEED WITH OVERRIDES */}
                <div className="bg-[#090C12] border border-slate-800 rounded-2xl p-5 shadow-2xl">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3">
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">
                      Disruptions Interdiction Feed
                    </h3>
                    <button
                      onClick={handleInjectDisruption}
                      className="font-mono text-[9px] text-blue-400 bg-[#05070A] border border-slate-800 hover:bg-[#090C12] px-2.5 py-1 rounded cursor-pointer uppercase font-bold tracking-wide"
                    >
                      + Force Incident
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-[180px] overflow-y-auto scrollbar-thin rounded-xl">
                    {disruptions.filter(d => !d.resolved).length === 0 ? (
                      <div className="text-center p-6 text-xs text-slate-500 font-mono bg-[#05070A] border border-slate-800/60 rounded-xl select-none">
                        All North American shipping lanes operating normally.
                      </div>
                    ) : (
                      disruptions.map(dis => (
                        <div
                          key={dis.id}
                          className={`p-3 rounded-xl border text-xs leading-relaxed transition-all ${
                            dis.resolved
                              ? 'bg-[#05070A]/50 border-slate-800/40 opacity-45'
                              : dis.type === 'strike'
                              ? 'bg-red-950/20 border-red-900/50 text-red-350 shadow-md'
                              : dis.type === 'weather'
                              ? 'bg-orange-950/20 border-orange-900/30 text-orange-350 shadow-md'
                              : 'bg-blue-950/20 border-blue-900/30 text-blue-300 shadow-md'
                          }`}
                        >
                          <div className="flex justify-between items-center text-[10px] font-mono border-b border-slate-800/40 pb-1.5 mb-1.5">
                            <span className="flex items-center gap-1 font-bold">
                              {dis.type === 'weather' ? <CloudSnow className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
                              [{dis.id}] {dis.type.toUpperCase()}: {dis.locationName}
                            </span>
                            
                            {!dis.resolved && (
                              <button
                                onClick={() => handleResolveDisruption(dis.id)}
                                className="text-[9px] bg-[#05070A] hover:bg-[#090C12] border border-slate-800 px-2.5 py-0.5 rounded text-emerald-400 font-bold transition-all cursor-pointer"
                              >
                                Fix Hub Node
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] font-sans opacity-90">{dis.description}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Sub-Panel: Dynamic Console Logs Terminal */}
                <div className="bg-[#090C12] border border-slate-800 rounded-xl p-4 shadow-2xl h-[200px] flex flex-col justify-between overflow-hidden">
                  <div className="text-[10px] font-mono text-slate-500 border-b border-slate-800 pb-1.5 mb-2 font-bold uppercase tracking-wider">
                    Orchestrator Activity Logs Telemetry Index
                  </div>
                  <div className="flex-grow overflow-y-auto font-mono text-[10px] space-y-2 p-3 bg-[#05070A] rounded-lg border border-slate-800/60 text-zinc-350 pr-1 scrollbar-thin">
                    {orchestratorState.logs.map(log => (
                      <div key={log.id} className="leading-snug">
                        <span className="text-slate-500 font-bold">[{log.timestamp}]</span>{' '}
                        <span className={`font-bold ${
                          log.agentName === 'Route Optimizer' ? 'text-cyan-400' :
                          log.agentName === 'Disruption Handler' ? 'text-rose-400' :
                          log.agentName === 'Cost Controller' ? 'text-emerald-400' : 'text-slate-400'
                        }`}>
                          {log.agentName}:
                        </span>{' '}
                        {log.message}
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {activeTab === 'architecture' && <SystemDesignTab />}

        {activeTab === 'python' && <PythonLogicTab />}

        {activeTab === 'rationales' && <ExplainabilityTab />}

        {activeTab === 'devops' && <DeploymentTab />}

      </main>
    </div>
  );
}
