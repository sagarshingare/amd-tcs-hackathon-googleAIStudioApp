import React from 'react';
import { DEPLOYMENT_PLAN_TEXT } from '../data/logisticData';
import { Server, ShieldCheck, Heart, Cpu, FileCheck } from 'lucide-react';

export const DeploymentTab: React.FC = () => {
  return (
    <div className="bg-[#090C12] border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-6 font-sans text-slate-200">
      
      {/* Header Info */}
      <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <Server className="w-5.5 h-5.5 text-blue-400" />
            Deployment Plan & Devops Blueprint
          </h2>
          <p className="text-xs text-slate-450 font-mono mt-1">
            Standard Containerized Scaling Models, k8s Declarations, and Compliance Frameworks
          </p>
        </div>
        <div className="text-[10px] bg-emerald-950/20 text-emerald-400 border border-emerald-900/40 px-2.5 py-1 rounded font-mono font-bold tracking-wider">
          STATUS: AUDIT STATE READY
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Docker & Deployment (7 columns) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-[#05070A]/50 border border-slate-800 rounded-xl p-4">
            <h3 className="text-xs font-bold text-slate-200 font-mono tracking-wider uppercase mb-3 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              1. High-Performance Containerization Spec
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4 font-sans">
              To deploy this service globally, the multi-agent execution state engine resides in lightweight, un-compiled, multi-stage Alpine images serving FastAPI endpoints.
            </p>
            <pre className="bg-[#05070A] border border-slate-800/80 rounded-lg p-3.5 font-mono text-[9.5px] leading-relaxed text-zinc-300 overflow-x-auto">
              {`# Builder Stage
FROM python:3.11-alpine as builder
RUN apk add --no-cache gcc civil-dev libffi-dev g++
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Runner Stage
FROM python:3.11-alpine as runner
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . /app
ENV PATH=/root/.local/bin:$PATH
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`}
            </pre>
          </div>

          <div className="bg-[#05070A]/50 border border-slate-800 rounded-xl p-4">
            <h3 className="text-xs font-bold text-slate-200 font-mono tracking-wider uppercase mb-3 flex items-center gap-2">
              <Server className="w-4 h-4 text-blue-400" />
              2. Kubernetes Orchestration Declarations (Scaling HPA)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4 font-sans">
              Horizontal Pod Autoscalers dynamically scale replica count between 3 to 15 pods based on microsecond consumer latency and queue load spikes.
            </p>
            <pre className="bg-[#05070A] border border-slate-800/80 rounded-lg p-3.5 font-mono text-[9.5px] leading-relaxed text-zinc-300 overflow-x-auto">
              {`apiVersion: apps/v1
kind: Deployment
metadata:
  name: logistics-agent-orchestrator
  namespace: logistics-core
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
            memory: 512Mi`}
            </pre>
          </div>
        </div>

        {/* Right Side: Security, SLA, Compliance (5 columns) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-[#05070A]/50 border border-slate-800 rounded-xl p-4 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-200 font-mono tracking-wider uppercase mb-1 flex items-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
                SECURITY & ENTERPRISE RISK CHECKLIST
              </h3>
              
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Logistics networks represent critical infrastructure subject to stringent audit validation. Our systems deploy under custom security guardrails:
              </p>

              {/* Security checklist blocks */}
              <div className="space-y-3">
                <div className="flex gap-2.5 items-start text-xs">
                  <div className="mt-0.5 bg-[#05070A] border border-slate-800 rounded p-1 text-emerald-400 font-bold">&#10003;</div>
                  <div>
                    <h4 className="font-bold text-slate-200">SOC 2 Type II Traceability</h4>
                    <span className="text-[11px] text-slate-450 block leading-tight font-sans">Every agent-driven rerouting step stores signed SHA-256 cryptographic hashes containing telemetry reference ids inside immutability ledger zones.</span>
                  </div>
                </div>

                <div className="flex gap-2.5 items-start text-xs">
                  <div className="mt-0.5 bg-[#05070A] border border-slate-800 rounded p-1 text-emerald-400 font-bold">&#10003;</div>
                  <div>
                    <h4 className="font-bold text-slate-200">AES-256 Envelope Encryption</h4>
                    <span className="text-[11px] text-slate-450 block leading-tight font-sans">Sensitive invoice, cargo manifest records and shipper pricing structures are locked at field-level utilizing keys managed via Cloud KMS standards.</span>
                  </div>
                </div>

                <div className="flex gap-2.5 items-start text-xs">
                  <div className="mt-0.5 bg-[#05070A] border border-slate-800 rounded p-1 text-emerald-400 font-bold">&#10003;</div>
                  <div>
                    <h4 className="font-bold text-slate-200">Driver PII Safeguard (GDPR)</h4>
                    <span className="text-[11px] text-slate-450 block leading-tight font-sans">State transfer payloads map randomly assigned vehicle IDs. Driver identities are fully separated from the logistics graph telemetry variables.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#090C12] border border-slate-800/80 p-3.5 rounded-lg text-xs leading-snug text-slate-400 mt-4 font-sans">
              <span className="text-slate-250 font-bold flex items-center gap-1 mb-1 font-mono">
                <FileCheck className="w-3.5 h-3.5 text-blue-400" />
                SLA ASSURANCE CRITERIA
              </span>
              Standard shipments route instantly. High-Value packages (valued &gt; $1.0M) trigger multi-point alert dispatches. Reroutes require dedicated operator authorization codes to continue transit processes.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
