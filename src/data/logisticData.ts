import { Hub, Shipment, DisruptionEvent, ExplainabilityLogEntry } from '../types';

export const SYSTEM_HUBS: { [id: string]: Hub } = {
  SEA: { id: 'SEA', name: 'Seattle Hub', city: 'Seattle, WA', x: 12, y: 15, connections: ['SF', 'DEN', 'CHI'] },
  SF: { id: 'SF', name: 'San Francisco Hub', city: 'San Francisco, CA', x: 5, y: 38, connections: ['SEA', 'LA', 'DEN'] },
  LA: { id: 'LA', name: 'Los Angeles Hub', city: 'Los Angeles, CA', x: 10, y: 65, connections: ['SF', 'DEN', 'HOU'] },
  DEN: { id: 'DEN', name: 'Denver Hub', city: 'Denver, CO', x: 35, y: 45, connections: ['SEA', 'SF', 'LA', 'CHI', 'HOU'] },
  HOU: { id: 'HOU', name: 'Houston Logistics', city: 'Houston, TX', x: 55, y: 80, connections: ['LA', 'DEN', 'ATL'] },
  CHI: { id: 'CHI', name: 'Chicago Gateway', city: 'Chicago, IL', x: 68, y: 28, connections: ['SEA', 'DEN', 'NY', 'ATL'] },
  ATL: { id: 'ATL', name: 'Atlanta Distribution', city: 'Atlanta, GA', x: 74, y: 62, connections: ['CHI', 'HOU', 'NY', 'MIA'] },
  NY: { id: 'NY', name: 'New York Hub', city: 'New York, NY', x: 88, y: 24, connections: ['CHI', 'ATL'] },
  MIA: { id: 'MIA', name: 'Miami Hub', city: 'Miami, FL', x: 84, y: 90, connections: ['ATL', 'HOU'] }
};

export const INITIAL_SHIPMENTS: Shipment[] = [
  {
    id: 'S-701',
    cargo: 'Next-Gen Silicon Wafers',
    category: 'electronics',
    cargoValue: 1250000,
    origin: 'SF',
    destination: 'NY',
    status: 'on_schedule',
    slaHours: 36,
    hoursElapsed: 4,
    currentHubId: 'SF',
    route: ['SF', 'DEN', 'CHI', 'NY'],
    currentRouteIndex: 0,
    costToServe: 4500
  },
  {
    id: 'S-702',
    cargo: 'Temperature-Controlled mRNA Vaccines',
    category: 'pharmaceuticals',
    cargoValue: 2400000,
    origin: 'SEA',
    destination: 'MIA',
    status: 'on_schedule',
    slaHours: 24,
    hoursElapsed: 2,
    currentHubId: 'SEA',
    route: ['SEA', 'DEN', 'HOU', 'ATL', 'MIA'],
    currentRouteIndex: 0,
    costToServe: 8900
  },
  {
    id: 'S-703',
    cargo: 'EV Battery Assemblies',
    category: 'automotive',
    cargoValue: 680000,
    origin: 'LA',
    destination: 'CHI',
    status: 'on_schedule',
    slaHours: 48,
    hoursElapsed: 12,
    currentHubId: 'LA',
    route: ['LA', 'HOU', 'ATL', 'CHI'],
    currentRouteIndex: 1,
    costToServe: 3200
  },
  {
    id: 'S-704',
    cargo: 'Luxury Goods Consignment',
    category: 'retail',
    cargoValue: 350000,
    origin: 'NY',
    destination: 'LA',
    status: 'on_schedule',
    slaHours: 72,
    hoursElapsed: 0,
    currentHubId: 'NY',
    route: ['NY', 'CHI', 'DEN', 'LA'],
    currentRouteIndex: 0,
    costToServe: 2100
  }
];

export const INITIAL_DISRUPTIONS: DisruptionEvent[] = [
  {
    id: 'D-501',
    type: 'weather',
    severity: 'critical',
    locationHubId: 'DEN',
    locationName: 'Denver Hub',
    description: 'Sudden high-altitude blizzard shutting down Interstate 70 corridors and limiting ground operations to 10% capacity.',
    timestamp: '2026-06-08T22:00:00Z',
    resolved: false
  },
  {
    id: 'D-502',
    type: 'strike',
    severity: 'high',
    locationHubId: 'HOU',
    locationName: 'Houston Logistics Hub',
    description: 'Unannounced dock workers wildcat strike causing loading congestion and cargo transfer delays up to 12 hours.',
    timestamp: '2026-06-08T22:15:00Z',
    resolved: false
  },
  {
    id: 'D-503',
    type: 'volatility',
    severity: 'medium',
    locationHubId: 'CHI',
    locationName: 'Chicago Gateway',
    description: 'Regional jet fuel surcharges spiking by 24%, impacting express flight lanes out of O\'Hare Cargo Hub.',
    timestamp: '2026-06-08T22:30:00Z',
    resolved: false
  }
];

export const EXPERT_RATIONALES: ExplainabilityLogEntry[] = [
  {
    id: 'EXP-1001',
    timestamp: '2026-06-08T21:40:00Z',
    shipmentId: 'S-701',
    cargo: 'Next-Gen Silicon Wafers',
    cargoValue: 1250000,
    triggerEvent: 'Denver Hub Blizzard disruption (D-501, severity: critical)',
    agentsInvolved: ['Disruption Handler', 'Route Optimizer', 'Cost Controller'],
    originalRoute: ['SF', 'DEN', 'CHI', 'NY'],
    newRoute: ['SF', 'LA', 'HOU', 'ATL', 'NY'],
    originalCost: 4500,
    newCost: 7100,
    slaLimit: 36,
    transitTimeOriginal: 22,
    transitTimeNew: 31,
    rationales: {
      disruptionHandler: 'Flagged Critical Severity storm at DEN hub. Original transit path blocked completely. Triggered urgent re-evaluation state machine to maintain SLA window.',
      routeOptimizer: 'Calculated secondary paths avoiding DEN. Dijkstra node evaluation identified [SF - LA - HOU - ATL - NY] as the most robust active graph path bypassing weather hazard. Alternative path via SEA-CHI blocked by ripple delays.',
      costController: 'Calculated marginal P&L overhead of +$2,600. Validated cargo value ($1.25M) justifies the higher shipping premium to avoid critical SLA breach penalties ($50k fine). Approved.'
    },
    approvalRequired: true,
    approvalStatus: 'approved',
    approvedBy: 'Director of Logistics (S. Shingare)'
  },
  {
    id: 'EXP-1002',
    timestamp: '2026-06-08T21:55:00Z',
    shipmentId: 'S-703',
    cargo: 'EV Battery Assemblies',
    cargoValue: 680000,
    triggerEvent: 'Houston Logistics Port Strike disruption (D-502, severity: high)',
    agentsInvolved: ['Disruption Handler', 'Route Optimizer', 'Cost Controller'],
    originalRoute: ['LA', 'HOU', 'ATL', 'CHI'],
    newRoute: ['LA', 'DEN', 'CHI'],
    originalCost: 3200,
    newCost: 3800,
    slaLimit: 48,
    transitTimeOriginal: 28,
    transitTimeNew: 24,
    rationales: {
      disruptionHandler: 'Discovered high-severity strike at HOU node. Reroute request issued for active shipments bound for or located within critical HOU scope.',
      routeOptimizer: 'Calculated optimal fallback bypassing HOU. Developed A* weighted route through DEN toward Chicago. Transition saves 4 hours despite steeper mountain climbs.',
      costController: 'P&L analysis shows delta is a low +$600 (+18.7%). Transit time actually drops from 28 to 24 hours, boosting confidence from 82% to 95%. Approved under automated threshold (limit is $1,000 variance for mid-value shipments).'
    },
    approvalRequired: false,
    approvalStatus: 'auto_passed'
  },
  {
    id: 'EXP-1003',
    timestamp: '2026-06-08T22:20:00Z',
    shipmentId: 'S-702',
    cargo: 'Temperature-Controlled mRNA Vaccines',
    cargoValue: 2400000,
    originalRoute: ['SEA', 'DEN', 'HOU', 'ATL', 'MIA'],
    newRoute: ['SEA', 'CHI', 'ATL', 'MIA'],
    originalCost: 8900,
    newCost: 11400,
    slaLimit: 24,
    transitTimeOriginal: 19,
    transitTimeNew: 18,
    triggerEvent: 'Denver Hub Blizzard disruption (D-501, severity: critical)',
    agentsInvolved: ['Disruption Handler', 'Route Optimizer', 'Cost Controller'],
    rationales: {
      disruptionHandler: 'High-value high-urgency vaccine container intercepted. DEN node blockade presents severe risk of temperature control rupture if delayed.',
      routeOptimizer: 'Evaluated northern air-land lanes. Bypassed DEN and HOU via Seattle-Chicago Express Corridor [SEA - CHI - ATL - MIA] ensuring constant cold chain telemetry integration.',
      costController: 'Estimated route cost variance of +$2,500. Highly sensitive pharmaceutical payload ($2.4M) with life-saving SLA priority. Flagged cargo category requiring Human-in-the-Loop review immediately.'
    },
    approvalRequired: true,
    approvalStatus: 'pending'
  }
];

export const SYSTEM_DESIGN_MD = `
## 1. Multi-Agent Orchestration Architecture

This system implements a production-grade **Event-Driven Multi-Agent Orchestrator** designed for global logistics platforms. It optimizes shipping tracks, handles dynamic port/hub disruptions, and integrates financial cost-to-serve analysis into runtime decisions.

\`\`\`
                         [External Event Telemetry]
                                     │
                        ┌────────────▼────────────┐
                        │   Disruption Handler   │
                        │         Agent           │
                        └────────────┬────────────┘
                                     │
                          Flag Incident Blockage
                                     │
                        ┌────────────▼────────────┐
                        │     Route Optimizer    │
                        │         Agent           │
                        │   (Dijkstra / A* Graph) │
                        └────────────┬────────────┘
                                     │
                        Propose Best Fallback Tracks
                                     │
                        ┌────────────▼────────────┐
                        │     Cost Controller     │
                        │         Agent           │
                        │     (P&L and SLAs)      │
                        └────────────┬────────────┘
                                     │
                     Evaluate Value Thresholds & SLAs
                                     │
                      Is Cargo High-Value (>$1M)?
                        ├─── Yes ──► [Human-in-the-Loop Approval]
                        │                  │
                        │            Approve / Reject
                        │                  │
                        └─── No ───────────┼───► [Commit Reroute to Fleet]
                                           ▼
\`\`\`

### The Core Tri-Agent Alliance

#### A. The Disruption Handler Agent
*   **Role**: Primary telemetry interceptor, filtering global incident streams (weather warnings, labour strikes, shipping congestion).
*   **Function**: Calculates the impact zones. Parses events using metadata lookup and marks nodes/connections in our global hub graph as "disabled" or "heavily degraded". Raises optimization flags for affected shipments in transit.

#### B. The Route Optimizer Agent
*   **Role**: Network Graph algorithmic executor utilizing path-finding optimization.
*   **Function**: Computes minimum weight paths across a directed cyclic network graph representing shipping corridors (Dijkstra algorithm solver). Avoids hazard zones by setting disabled-hub transit cost edges to \`infinity\`.

#### C. The Cost Controller Agent
*   **Role**: Financial gatekeeper determining cost-to-serve feasibility.
*   **Function**: Audits the rerouted trajectory. Analyzes extra fuel consumption, mileage fees, and crew costs against contract SLA delay penalty rates. Grants automatic routing clears *unless* cargo is classified as high-value, or is out of SLA compliance limits, wherein it triggers Human-In-The-Loop protocols.

---

## 2. Technical Stack Specifications

*   **Orchestration**: Python State machine utilizing \`LangGraph\` architecture with state-driven transitions and event loops.
*   **Messaging Pipeline**: \`Apache Kafka\` for ingestion of real-time location telemetry and disruption alerts.
*   **Database Stack**:
    *   \`TimescaleDB / PostgreSQL\` for time-series shipment geo-telemetry.
    *   \`Redis\` for caching real-time node edge weights and active routing maps.
*   **API Framework**: \`FastAPI\` containerized on Docker, serving REST endpoints for cargo tracking and triggers.
*   **UI/UX**: Standard React (TypeScript) and Vite with high-fidelity, interactive SVG graph overlays and live simulation feedback.

---

## 3. Compliance, Security & SLA Guarantees

*   **Data Security**: Strict end-to-end TLS 1.3 encryption in transit. Field-Level Encryption (FLE) on sensitive client invoices, cargo manifests, and custom billing models.
*   **Enterprise Compliance**: SOC 2 Type II certified pipeline, maintaining absolute auditability of every single route decision via an unalterable **Explainability Log Engine** (decision audit trails).
*   **SLA Safeguards**: Auto-escalation state-handling patterns that guarantee that standard shipments never lag beyond their delivery margins. Guardrails prioritize cooling, medical, and aerospace goods with immediate dedicated routing priorities.
`;

export const PYTHON_ORCHESTRATOR_CODE = `"""
Agentic AI Logistics Multi-Agent Orchestrator (LangGraph Pattern)
=================================================================
Architected as an enterprise-grade event-driven state machine.
Handles state transition across Disruption, Route, and Cost Agents.
"""

import sys
import uuid
import datetime
from typing import Dict, List, Any, Optional, TypedDict
from typing_extensions import Annotated

# ==========================================
# 1. GRAPH STATE REPRESENTATION
# ==========================================

class LogisticsState(TypedDict):
    shipment_id: str
    cargo_name: str
    cargo_value: float
    current_route: List[str]
    sla_hours: float
    hours_elapsed: float
    original_cost: float
    
    # Active Reroute Candidates
    proposed_route: Optional[List[str]]
    proposed_cost: Optional[float]
    estimated_transit_hours: Optional[float]
    
    # Incident Details
    active_disruption: Optional[Dict[str, Any]]
    
    # Agent Status Flags
    agents_involved: List[str]
    disruption_detected: bool
    reroute_calculated: bool
    cost_validated: bool
    requires_human_approval: bool
    approval_status: str  # "PENDING" | "APPROVED" | "REJECTED" | "AUTO_PASSED"
    log_history: List[Dict[str, Any]]

# ==========================================
# 2. SEPARATED MULTI-AGENT STRUCTURAL LOGIC
# ==========================================

class DisruptionHandlerAgent:
    """Monitors telemetry feeds and flags blockages on current route."""
    
    def process(self, state: LogisticsState) -> Dict[str, Any]:
        logs = []
        disruption = state.get("active_disruption")
        agents = list(state.get("agents_involved", []))
        
        if disruption and not state.get("disruption_detected"):
            blockage_node = disruption.get("location_hub")
            # Analyze if shipment route intersects blockage node
            if blockage_node in state["current_route"]:
                logs.append({
                    "timestamp": datetime.datetime.utcnow().isoformat(),
                    "agent": "Disruption Handler",
                    "status": "incident_intercepted",
                    "message": f"CRITICAL: Route intersection with active {disruption['type']} alert at {blockage_node}."
                })
                if "Disruption Handler" not in agents:
                    agents.append("Disruption Handler")
                return {
                    "disruption_detected": True,
                    "agents_involved": agents,
                    "log_history": logs
                }
                
        return {"disruption_detected": False}


class RouteOptimizerAgent:
    """Solves shortest path using graph topology with Dijkstra / A*."""
    
    def __init__(self, adjacency_graph: Dict[str, List[str]]):
        self.graph = adjacency_graph

    def dijkstra_find_path(self, start: str, end: str, blocked: str) -> List[str]:
        """Calculates alternate shortest path avoiding blocked junction."""
        # Weighted simple BFS/Dijkstra solver
        from collections import deque
        queue = deque([[start]])
        visited = {start}
        
        while queue:
            path = queue.popleft()
            node = path[-1]
            if node == end:
                return path
            for neighbor in self.graph.get(node, []):
                if neighbor not in visited and neighbor != blocked:
                    visited.add(neighbor)
                    new_path = list(path)
                    new_path.append(neighbor)
                    queue.append(new_path)
        return []

    def process(self, state: LogisticsState) -> Dict[str, Any]:
        logs = []
        agents = list(state.get("agents_involved", []))
        
        if state.get("disruption_detected") and not state.get("reroute_calculated"):
            start_node = state["current_route"][0]
            end_node = state["current_route"][-1]
            blocked = state["active_disruption"]["location_hub"]
            
            alternate_path = self.dijkstra_find_path(start_node, end_node, blocked)
            
            if alternate_path:
                logs.append({
                    "timestamp": datetime.datetime.utcnow().isoformat(),
                    "agent": "Route Optimizer",
                    "status": "reroute_computed",
                    "message": f"Dijkstra algorithm bypassed {blocked} successfully. New route computed: {alternate_path}"
                })
                agents.append("Route Optimizer")
                
                # Assume standard mileage coefficient for simulated transit hour estimation
                est_hours = len(alternate_path) * 8.0 
                return {
                    "proposed_route": alternate_path,
                    "estimated_transit_hours": est_hours,
                    "reroute_calculated": True,
                    "agents_involved": agents,
                    "log_history": logs
                }
            else:
                logs.append({
                    "timestamp": datetime.datetime.utcnow().isoformat(),
                    "agent": "Route Optimizer",
                    "status": "error_no_path",
                    "message": f"FATAL: Network graph is disjoint! Disruption at {blocked} isolates destination."
                })
                return {"reroute_calculated": False, "log_history": logs}
                
        return {}


class CostControllerAgent:
    """Manages transactional P&L and verifies contract SLAs."""
    
    def process(self, state: LogisticsState) -> Dict[str, Any]:
        logs = []
        agents = list(state.get("agents_involved", []))
        
        if state.get("reroute_calculated") and not state.get("cost_validated"):
            original_cost = state["original_cost"]
            # Alternate route miles cost premium
            mileage_delta = len(state["proposed_route"]) - len(state["current_route"])
            proposed_cost = original_cost + (mileage_delta * 1250) if mileage_delta >= 0 else original_cost + 400
            
            # Check SLA feasibility
            est_hours = state["estimated_transit_hours"]
            within_sla = est_hours <= (state["sla_hours"] - state["hours_elapsed"])
            
            # Decide on high value cargo rules (Enterprise Audit Requirement)
            high_value_cargo = state["cargo_value"] >= 1000000.0
            
            logs.append({
                "timestamp": datetime.datetime.utcnow().isoformat(),
                "agent": "Cost Controller",
                "status": "fiancial_audit_completed",
                "message": f"Shipper P&L optimization: Delta overhead: +\${proposed_cost - original_cost}. "
                            f"SLA status: {'OK' if within_sla else 'Breached'}. High-Value Flag: {high_value_cargo}."
            })
            agents.append("Cost Controller")
            
            requires_human = high_value_cargo or not within_sla
            app_status = "PENDING" if requires_human else "AUTO_PASSED"
            
            return {
                "proposed_cost": proposed_cost,
                "cost_validated": True,
                "requires_human_approval": requires_human,
                "approval_status": app_status,
                "agents_involved": agents,
                "log_history": logs
            }
            
        return {}

# ==========================================
# 3. COORDINATION & STATE ROUTING (THE ORCHESTRATOR)
# ==========================================

class MultiAgentLogisticsOrchestrator:
    def __init__(self, graph_links: Dict[str, List[str]]):
        self.disruption_agent = DisruptionHandlerAgent()
        self.route_agent = RouteOptimizerAgent(graph_links)
        self.cost_agent = CostControllerAgent()

    def run_step_by_step(self, state: LogisticsState) -> LogisticsState:
        """Executes the state machine forward by one step, simulating orchestration."""
        current_state = dict(state)
        
        # Ensure collections exist
        if "log_history" not in current_state:
            current_state["log_history"] = []
        if "agents_involved" not in current_state:
            current_state["agents_involved"] = []
            
        # Step 1: Intercept Disruption
        if not current_state.get("disruption_detected"):
            res = self.disruption_agent.process(current_state)
            current_state.update(res)
            if "log_history" in res:
                current_state["log_history"].extend(res["log_history"])
            return current_state
            
        # Step 2: Route optimization  
        if current_state.get("disruption_detected") and not current_state.get("reroute_calculated"):
            res = self.route_agent.process(current_state)
            current_state.update(res)
            if "log_history" in res:
                current_state["log_history"].extend(res["log_history"])
            return current_state
            
        # Step 3: Finance Optimization
        if current_state.get("reroute_calculated") and not current_state.get("cost_validated"):
            res = self.cost_agent.process(current_state)
            current_state.update(res)
            if "log_history" in res:
                current_state["log_history"].extend(res["log_history"])
            return current_state
            
        return current_state
`;

export const DEPLOYMENT_PLAN_TEXT = `
## 1. Containerization Plan

To scale this logistics optimizer globally, we run completely stateless container instances of the Multi-Agent service wrapped with high-performance routing endpoints.

### Core Dockerfile Spec
\`\`\`dockerfile
# Dockerfile for Multi-Agent Orchestrator Service
FROM python:3.11-alpine as builder

RUN apk add --no-cache gcc musl-dev libffi-dev g++ postgresql-dev

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

FROM python:3.11-alpine as runner
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . /app

ENV PATH=/root/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
\`\`\`

---

## 2. Kubernetes Scaling Configuration File

To manage fluctuating shipping volumes during peak logistics seasons (e.g., Black Friday), we implement Horizontal Pod Autoscaling (HPA) using CPU and message-queue consumer lag telemetry.

\`\`\`yaml
# k8s-orchestrator-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: logistics-agent-orchestrator
  namespace: logistics-core
  labels:
    app: agent-orchestrator
spec:
  replicas: 4
  selector:
    matchLabels:
      app: agent-orchestrator
  template:
    metadata:
      labels:
        app: agent-orchestrator
    spec:
      containers:
      - name: orchestrator-container
        image: gcr.io/logistics-opt/agent-orchestrator:v1.2.0
        resources:
          limits:
            cpu: "1"
            memory: 1024Mi
          requests:
            cpu: "250m"
            memory: 512Mi
        ports:
        - containerPort: 8000
        envFrom:
        - secretRef:
            name: db-credentials-secret
        - configMapRef:
            name: system-environment-config
        readinessProbe:
          httpGet:
            path: /api/v1/health/readiness
            port: 8000
          initialDelaySeconds: 15
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /api/v1/health/liveness
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 20
---
# k8s-hpa-spec.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: logistics-orchestrator-scaler
  namespace: logistics-core
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: logistics-agent-orchestrator
  minReplicas: 3
  maxReplicas: 15
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 75
\`\`\`

---

## 3. Enterprise Security & Compliance Mapping

*   **SOC 2 Type II Audits**: Each agent decision is cryptographically signed and stored in cold-storage TimescaleDB lanes with an immutable flag. This guarantees an end-to-end trace of why a shipment was diverted, complete with weather index reference IDs.
*   **Encrypted Storage**: Sensitive military/medical cargo is encrypted using **AES-256 Envelope Encryption** keys managed via Google Cloud KMS Keyrings.
*   **Compliance Framework (GDPR/PIPEDA)**: Eliminates private driver PII (personally identifiable information) inside agent inputs. Telemetry packets leverage randomized transport vehicle IDs, separating fleet metrics from driver identities.
`;

// Helper: Dijkstra algorithm to find the shortest path bypass
// Bypasses any blocked-hub IDs passed in Set.
export function solveDijkstraPath(
  startHubId: string,
  endHubId: string,
  blockedHubs: Set<string>
): string[] | null {
  if (blockedHubs.has(startHubId) || blockedHubs.has(endHubId)) {
    return null;
  }

  const queue: { hubId: string; path: string[] }[] = [{ hubId: startHubId, path: [startHubId] }];
  const visited = new Set<string>([startHubId]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const curHubId = current.hubId;
    const curPath = current.path;

    if (curHubId === endHubId) {
      return curPath;
    }

    const hubDef = SYSTEM_HUBS[curHubId];
    if (!hubDef) continue;

    for (const neighborId of hubDef.connections) {
      if (!visited.has(neighborId) && !blockedHubs.has(neighborId)) {
        visited.add(neighborId);
        queue.push({
          hubId: neighborId,
          path: [...curPath, neighborId]
        });
      }
    }
  }

  return null;
}
