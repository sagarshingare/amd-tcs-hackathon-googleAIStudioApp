import React, { useMemo } from 'react';
import { SYSTEM_HUBS, solveDijkstraPath } from '../data/logisticData';
import { Hub, Shipment, DisruptionEvent } from '../types';
import { CloudSnow, Flame, AlertCircle, MapPin, Truck, AlertOctagon, HelpCircle } from 'lucide-react';

interface MapVisualizationProps {
  shipments: Shipment[];
  disruptions: DisruptionEvent[];
  activeShipmentId: string | null;
  onSelectShipment: (id: string) => void;
  blockedHubs: Set<string>;
}

export const MapVisualization: React.FC<MapVisualizationProps> = ({
  shipments,
  disruptions,
  activeShipmentId,
  onSelectShipment,
  blockedHubs
}) => {
  // Get active disruptions mapping
  const disruptionMap = useMemo(() => {
    const map: { [hubId: string]: DisruptionEvent } = {};
    disruptions.forEach(d => {
      if (!d.resolved) {
        map[d.locationHubId] = d;
      }
    });
    return map;
  }, [disruptions]);

  // Determine lanes status
  const connectionsList = useMemo(() => {
    const lanes: { id: string; from: Hub; to: Hub; isBlocked: boolean }[] = [];
    const visited = new Set<string>();

    Object.values(SYSTEM_HUBS).forEach(fromHub => {
      fromHub.connections.forEach(toHubId => {
        const toHub = SYSTEM_HUBS[toHubId];
        if (toHub) {
          const laneId = [fromHub.id, toHub.id].sort().join('-');
          if (!visited.has(laneId)) {
            visited.add(laneId);
            const isBlocked = blockedHubs.has(fromHub.id) || blockedHubs.has(toHub.id);
            lanes.push({
              id: laneId,
              from: fromHub,
              to: toHub,
              isBlocked
            });
          }
        }
      });
    });
    return lanes;
  }, [blockedHubs]);

  // Interpolate shipment transit location on the map for visualization
  const activeCargoIndicators = useMemo(() => {
    return shipments.map(sh => {
      const activeRoute = sh.route;
      const curIdx = sh.currentRouteIndex;
      
      let fromHubId = activeRoute[curIdx];
      let toHubId = activeRoute[curIdx + 1] || fromHubId;

      const fromHub = SYSTEM_HUBS[fromHubId];
      const toHub = SYSTEM_HUBS[toHubId];

      if (!fromHub || !toHub) return null;

      // Simulated interpolation offset between hubs (based on elapsed SLA/hours to make it look alive)
      const animatedProgress = 0.5; // Fixed midpoint for simulation styling
      const px = fromHub.x + (toHub.x - fromHub.x) * animatedProgress;
      const py = fromHub.y + (toHub.y - fromHub.y) * animatedProgress;

      return {
        id: sh.id,
        cargo: sh.cargo,
        category: sh.category,
        value: sh.cargoValue,
        px,
        py,
        origin: sh.origin,
        dest: sh.destination,
        isActive: sh.id === activeShipmentId,
        status: sh.status,
        slaHours: sh.slaHours
      };
    }).filter(Boolean);
  }, [shipments, activeShipmentId]);

  return (
    <div className="relative bg-[#090C12] border border-slate-800 rounded-2xl p-5 shadow-2xl h-[520px] flex flex-col justify-between overflow-hidden">
      {/* Background visual cues */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      
      {/* Header Info Banner */}
      <div className="relative z-10 flex justify-between items-center border-b border-slate-800 pb-3 mb-2">
        <div>
          <h3 className="font-sans text-sm font-semibold tracking-wide text-slate-200 flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            LIVE NORTH AMERICA LOGISTICS NETWORK GRAPH
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Dijkstra cost-weights set relative to live dynamic disruptions</p>
        </div>
        
        {/* Legends */}
        <div className="flex gap-4 text-xs font-mono text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Optimal</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 border-t border-dashed border-red-500" />
            <span className="text-red-400 font-semibold">Incident Blockage</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-indigo-500 rounded-sm flex items-center justify-center text-[8px] text-white">★</span>
            <span>Cargo</span>
          </div>
        </div>
      </div>

      {/* Main Map SVG Grid */}
      <div className="relative w-full h-[400px] flex-grow">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* LANES (Connections) */}
          {connectionsList.map(lane => (
            <line
              key={lane.id}
              x1={`${lane.from.x}%`}
              y1={`${lane.from.y}%`}
              x2={`${lane.to.x}%`}
              y2={`${lane.to.y}%`}
              stroke={lane.isBlocked ? '#ef4444' : '#1e293b'}
              strokeWidth={lane.isBlocked ? '2' : '1.2'}
              strokeDasharray={lane.isBlocked ? '3,3' : 'none'}
              className="transition-colors duration-500"
            />
          ))}

          {/* Shipment Paths highlight */}
          {shipments.map(sh => {
            if (sh.route.length < 2) return null;
            // Draw active routing tracks as highlighted paths
            const points = sh.route.map(hId => {
              const hub = SYSTEM_HUBS[hId];
              return hub ? `${hub.x},${hub.y}` : '';
            }).filter(Boolean).join(' ');

            const isShipmentActive = sh.id === activeShipmentId;

            return (
              <polyline
                key={`route-${sh.id}`}
                points={points}
                fill="none"
                stroke={isShipmentActive ? '#06b6d4' : '#10b981'}
                strokeWidth={isShipmentActive ? '2.5' : '1'}
                strokeOpacity={isShipmentActive ? '0.85' : '0.35'}
                className="transition-all duration-500"
              />
            );
          })}

          {/* Dynamic Cargo animations pulsing along SVG paths */}
          {activeCargoIndicators.map(cargo => {
            if (!cargo) return null;
            return (
              <g
                key={`dot-${cargo.id}`}
                className="cursor-pointer"
                onClick={() => onSelectShipment(cargo.id)}
              >
                {/* Ping rings */}
                <circle
                  cx={`${cargo.px}%`}
                  cy={`${cargo.py}%`}
                  r={cargo.isActive ? "3.2" : "1.8"}
                  fill={cargo.isActive ? "#06b6d4" : "#10b981"}
                  className={`animate-ping origin-center`}
                  style={{ transformOrigin: `${cargo.px}% ${cargo.py}%` }}
                />
                
                {/* Center marker */}
                <circle
                  cx={`${cargo.px}%`}
                  cy={`${cargo.py}%`}
                  r={cargo.isActive ? "1.8" : "1.2"}
                  fill={cargo.isActive ? "#22d3ee" : "#34d399"}
                  stroke="#020617"
                  strokeWidth="0.8"
                />
              </g>
            );
          })}
        </svg>

        {/* HUBS (Nodes) Overlay */}
        {Object.values(SYSTEM_HUBS).map(hub => {
          const isBlocked = blockedHubs.has(hub.id);
          const activeDisruption = disruptionMap[hub.id];
          
          return (
            <div
              key={hub.id}
              style={{ left: `${hub.x}%`, top: `${hub.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group"
            >
              {/* Node Indicator */}
              <div
                className={`relative rounded-xl p-1.5 flex items-center justify-center transition-all duration-300 ${
                  isBlocked
                    ? 'bg-rose-950/90 border border-red-500 shadow-lg shadow-red-950/50'
                    : 'bg-slate-900/90 border border-slate-700 hover:border-emerald-500'
                }`}
              >
                {isBlocked ? (
                  activeDisruption?.type === 'weather' ? (
                    <CloudSnow className="w-4 h-4 text-rose-400 animate-pulse" />
                  ) : activeDisruption?.type === 'strike' ? (
                    <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
                  ) : (
                    <AlertOctagon className="w-4 h-4 text-amber-500 animate-pulse" />
                  )
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-slate-400 hover:text-emerald-400 transition-colors" />
                )}

                {/* Micro Label */}
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-950/90 text-[10px] font-semibold text-slate-200 font-sans tracking-wide px-1.5 py-0.5 rounded border border-slate-800">
                  {hub.id}
                </span>

                {/* Hub Detail tooltip */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-48 hidden group-hover:block bg-slate-900 border border-slate-700 rounded-lg p-2.5 shadow-2xl z-30 pointer-events-none">
                  <h4 className="font-bold text-slate-200 text-xs">{hub.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{hub.city}</p>
                  
                  {isBlocked ? (
                    <div className="mt-2 text-xs text-red-400 border-t border-slate-800 pt-1.5 leading-snug">
                      <span className="font-bold uppercase tracking-wider text-[10px] text-red-500">Blockage Active:</span>
                      <p className="text-[10px] text-slate-300 mt-1">{activeDisruption?.description}</p>
                    </div>
                  ) : (
                    <div className="mt-1.5 text-[10px] text-slate-500 border-t border-slate-800 pt-1">
                      Connections: {hub.connections.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Floating Cargo Mini-Dashboard Card */}
        {activeShipmentId && (
          <div className="absolute top-2 left-2 bg-slate-900/95 border border-cyan-500/40 p-3 rounded-lg shadow-2xl z-20 w-64 text-slate-200 font-sans backdrop-blur-sm">
            {(() => {
              const selected = shipments.find(s => s.id === activeShipmentId);
              if (!selected) return null;
              const originHub = SYSTEM_HUBS[selected.origin];
              const destHub = SYSTEM_HUBS[selected.destination];
              return (
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono tracking-wider text-cyan-400 uppercase font-semibold">SELECTED SHIPMENT</span>
                    <span className="bg-cyan-950 text-cyan-300 border border-cyan-900 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">
                      {selected.id}
                    </span>
                  </div>
                  <h4 className="font-medium text-xs text-slate-100 mt-1 truncate">{selected.cargo}</h4>
                  
                  <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] font-mono border-t border-slate-800 pt-2 text-slate-400">
                    <div>Origin: <span className="text-slate-100 font-sans">{originHub?.city.split(',')[0]}</span></div>
                    <div>Destination: <span className="text-slate-100 font-sans">{destHub?.city.split(',')[0]}</span></div>
                    <div>Value: <span className="text-cyan-400 font-semibold">${(selected.cargoValue / 1000).toLocaleString()}k</span></div>
                    <div>CostToServe: <span className="text-slate-200 font-semibold">${selected.costToServe.toLocaleString()}</span></div>
                  </div>

                  <div className="mt-2 text-[10px] font-mono">
                    <div className="text-slate-400 mb-1">Active Optimized Routing:</div>
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 text-slate-100">
                      {selected.route.map((rId, idx) => (
                        <React.Fragment key={rId}>
                          <span className={`px-1 rounded ${idx === selected.currentRouteIndex ? 'bg-cyan-500/25 text-cyan-300 font-bold border border-cyan-400/40' : 'bg-slate-800'}`}>
                            {rId}
                          </span>
                          {idx < selected.route.length - 1 && <span className="text-slate-600">→</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Footer statistics tracking panel */}
      <div className="relative z-10 border-t border-slate-900 pt-2 flex items-center justify-between text-xs font-mono text-slate-400">
        <div className="flex gap-4">
          <div>
            Active Rerouted Transits:{' '}
            <span className="text-cyan-400 font-bold">
              {shipments.filter(s => s.status === 'rerouted').length}
            </span>
          </div>
          <div>
            High-Value Cargo En-Route:{' '}
            <span className="text-amber-400 font-bold">
              {shipments.filter(s => s.cargoValue >= 1000000).length}
            </span>
          </div>
        </div>
        <div className="text-slate-500 select-none text-[10px]">
          Click center dots to inspect active shipments and routes
        </div>
      </div>
    </div>
  );
};
