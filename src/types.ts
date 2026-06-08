export type DisruptionType = 'weather' | 'strike' | 'volatility' | 'congestion';
export type SeverityType = 'low' | 'medium' | 'high' | 'critical';
export type ShipmentStatus = 'on_schedule' | 'delayed' | 'rerouted' | 'completed' | 'awaiting_approval';

export interface Hub {
  id: string;
  name: string;
  city: string;
  x: number; // percentage width 0-100 on our map
  y: number; // percentage height 0-100 on our map
  connections: string[]; // list of connected hub IDs
}

export interface Shipment {
  id: string;
  cargo: string;
  category: 'electronics' | 'pharmaceuticals' | 'automotive' | 'retail';
  cargoValue: number;
  origin: string; // Hub id
  destination: string; // Hub id
  status: ShipmentStatus;
  slaHours: number;
  hoursElapsed: number;
  currentHubId: string;
  route: string[]; // hub IDs in order
  currentRouteIndex: number;
  costToServe: number;
}

export interface DisruptionEvent {
  id: string;
  type: DisruptionType;
  severity: SeverityType;
  locationHubId: string;
  locationName: string;
  description: string;
  timestamp: string;
  resolved: boolean;
}

export interface OrchestratorState {
  currentStage: 'idle' | 'disruption_intercept' | 'route_calculation' | 'cost_evaluation' | 'human_approval' | 'execution_commit';
  activeDisruptionId: string | null;
  activeShipmentId: string | null;
  logs: OrchestratorLogLine[];
}

export interface OrchestratorLogLine {
  id: string;
  timestamp: string;
  agentName: 'System' | 'Route Optimizer' | 'Disruption Handler' | 'Cost Controller';
  message: string;
  details?: string;
  type: 'info' | 'warn' | 'success' | 'action';
}

export interface ExplainabilityLogEntry {
  id: string;
  timestamp: string;
  shipmentId: string;
  cargo: string;
  cargoValue: number;
  triggerEvent: string;
  agentsInvolved: string[];
  originalRoute: string[];
  newRoute: string[];
  originalCost: number;
  newCost: number;
  slaLimit: number;
  transitTimeOriginal: number;
  transitTimeNew: number;
  rationales: {
    disruptionHandler: string;
    routeOptimizer: string;
    costController: string;
  };
  approvalRequired: boolean;
  approvalStatus: 'approved' | 'rejected' | 'pending' | 'auto_passed';
  approvedBy?: string;
}
