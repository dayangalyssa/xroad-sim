import { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeftRight, ShieldCheck, ShieldAlert } from 'lucide-react';
import {
  OPCOS,
  OPCO_BY_ID,
  SERVICES,
  SERVICE_BY_CODE,
  buildWithXRoadFlow,
  buildWithoutXRoadFlow,
  buildPayloads,
  getComponentDetails,
} from './data';
import DiagramWithoutXRoad from './DiagramWithoutXRoad';
import DiagramWithXRoad from './DiagramWithXRoad';
import { ControlBar, DataJourneyStrip, ComparisonSummaryCard, ProcessSidebar } from './Panels';
import InspectorModal from './InspectorModals';

function useSimulation(stages) {
  const last = stages.length - 1;
  const [stage, setStage] = useState(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (stage >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStage((s) => Math.min(s + 1, last)), stages[stage].dwell);
    return () => clearTimeout(t);
  }, [playing, stage, last, stages]);

  return {
    stage,
    playing,
    start: useCallback(() => {
      setStage(0);
      setPlaying(true);
    }, []),
    pause: useCallback(() => setPlaying(false), []),
    resume: useCallback(() => {
      if (stage >= 0 && stage < last) setPlaying(true);
    }, [stage, last]),
    next: useCallback(() => {
      setPlaying(false);
      setStage((s) => Math.min(s + 1, last));
    }, [last]),
    prev: useCallback(() => {
      setPlaying(false);
      setStage((s) => Math.max(s - 1, -1));
    }, []),
    restart: useCallback(() => {
      setPlaying(false);
      setStage(-1);
    }, []),
  };
}

export default function App() {
  const [viewMode, setViewMode] = useState('with'); // 'without' | 'with'
  const [consumerId, setConsumerId] = useState('telkomsel');
  const [providerId, setProviderId] = useState('telkominfra');
  const [serviceCode, setServiceCode] = useState('searchEligibleTalent');
  const [aclAllowed, setAclAllowed] = useState(true);
  const [modal, setModal] = useState(null); // 'request' | 'response' | 'transform' | 'governance' | 'certs' | 'security' | 'component'
  const [selectedComponent, setSelectedComponent] = useState(null);

  const stages = useMemo(
    () =>
      viewMode === 'with'
        ? buildWithXRoadFlow(consumerId, providerId, serviceCode, aclAllowed)
        : buildWithoutXRoadFlow(consumerId, providerId, serviceCode),
    [viewMode, consumerId, providerId, serviceCode, aclAllowed],
  );

  const payloads = useMemo(
    () => buildPayloads(consumerId, providerId, serviceCode, aclAllowed),
    [consumerId, providerId, serviceCode, aclAllowed],
  );

  const sim = useSimulation(stages);
  const currentStage = sim.stage >= 0 ? stages[sim.stage] : null;
  const isCompleted = sim.stage === stages.length - 1;

  const resetSim = () => {
    sim.restart();
    setModal(null);
  };

  const switchView = (mode) => {
    if (mode === viewMode) return;
    sim.restart();
    setModal(null);
    setViewMode(mode);
  };

  const changeConsumer = (nextId) => {
    resetSim();
    if (nextId === providerId) setProviderId(consumerId);
    setConsumerId(nextId);
  };

  const changeProvider = (nextId) => {
    resetSim();
    if (nextId === consumerId) setConsumerId(providerId);
    setProviderId(nextId);
  };

  const swapRoles = () => {
    resetSim();
    setConsumerId(providerId);
    setProviderId(consumerId);
  };

  const changeService = (nextCode) => {
    resetSim();
    setServiceCode(nextCode);
  };

  const toggleAcl = () => {
    sim.restart();
    setAclAllowed((v) => !v);
  };

  const handleSelectComponent = (compKey) => {
    setSelectedComponent(compKey);
    setModal('component');
  };

  const componentDetails = useMemo(() => {
    if (!selectedComponent) return null;
    return getComponentDetails(selectedComponent, {
      viewMode,
      currentStage,
      consumerId,
      providerId,
      serviceCode,
      aclAllowed,
    });
  }, [selectedComponent, viewMode, currentStage, consumerId, providerId, serviceCode, aclAllowed]);

  const consumer = OPCO_BY_ID[consumerId];
  const provider = OPCO_BY_ID[providerId];
  const service = SERVICE_BY_CODE[serviceCode] ?? SERVICES[0];

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-800">
      {/* Top Header with Architecture Switcher */}
      <header className="border-b border-slate-200 bg-white px-5 py-3 shadow-sm">
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold text-slate-900">Telkom Group X-Road Data Exchange Simulator</h1>
              <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-800">
                SIMULATION MODE — DEMONSTRATION ONLY
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Interactive comparison &amp; data-journey walkthrough · HoldCo: <strong>Telkom Indonesia</strong> · OpCos:{' '}
              <strong>Telkomsel, TelkomInfra, Mitratel</strong> (fictional HR talent data)
            </p>
          </div>

          {/* Segmented Architecture View Control */}
          <div role="tablist" aria-label="Architecture view" className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'without'}
              onClick={() => switchView('without')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                viewMode === 'without'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              WITHOUT X-ROAD
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'with'}
              onClick={() => switchView('with')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                viewMode === 'with'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              WITH X-ROAD
            </button>
          </div>
        </div>

        {/* Scenario Configuration Bar */}
        <div className="mx-auto mt-2.5 flex max-w-[1800px] flex-wrap items-center gap-2.5 border-t border-slate-100 pt-2.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
            <span>Consumer</span>
            <select
              aria-label="Consumer OpCo"
              value={consumerId}
              onChange={(e) => changeConsumer(e.target.value)}
              className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {OPCOS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={swapRoles}
            title="Swap Consumer and Provider OpCo"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeftRight size={13} /> Swap
          </button>

          <label className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <span>Provider</span>
            <select
              aria-label="Provider OpCo"
              value={providerId}
              onChange={(e) => changeProvider(e.target.value)}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              {OPCOS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <span>Service</span>
            <select
              aria-label="Requested Service"
              value={serviceCode}
              onChange={(e) => changeService(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
            >
              {SERVICES.map((svc) => (
                <option key={svc.code} value={svc.code}>
                  {svc.code}
                </option>
              ))}
            </select>
          </label>

          {viewMode === 'with' && (
            <button
              type="button"
              onClick={toggleAcl}
              className={`ml-auto inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                aclAllowed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
            >
              {aclAllowed ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
              Governance ACL: {aclAllowed ? 'ALLOWED' : 'DENIED'}
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid max-w-[1800px] gap-4 p-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {viewMode === 'without' ? (
              <DiagramWithoutXRoad
                stage={sim.stage}
                stages={stages}
                consumerId={consumerId}
                providerId={providerId}
                onSelectComponent={handleSelectComponent}
              />
            ) : (
              <DiagramWithXRoad
                stage={sim.stage}
                stages={stages}
                consumerId={consumerId}
                providerId={providerId}
                onSelectComponent={handleSelectComponent}
              />
            )}

            <ControlBar
              sim={sim}
              stages={stages}
              viewMode={viewMode}
              onRestart={resetSim}
              onOpenModal={setModal}
            />
          </div>

          {/* Live Data Before/After Journey Card */}
          <DataJourneyStrip stage={sim.stage} stages={stages} />

          {/* Architectural Comparison Summary Table */}
          <ComparisonSummaryCard highlight={isCompleted} />
        </section>

        <aside className="self-start xl:sticky xl:top-4">
          <div className="max-h-[calc(100vh-2rem)] overflow-y-auto pr-0.5">
            <ProcessSidebar
              viewMode={viewMode}
              stage={sim.stage}
              stages={stages}
              playing={sim.playing}
              consumer={consumer}
              provider={provider}
              service={service}
              aclAllowed={aclAllowed}
              payloads={payloads}
              onOpenModal={setModal}
            />
          </div>
        </aside>
      </main>

      <AnimatePresence>
        {modal && (
          <InspectorModal
            modal={modal}
            onClose={() => setModal(null)}
            consumerId={consumerId}
            providerId={providerId}
            serviceCode={serviceCode}
            aclAllowed={aclAllowed}
            onToggleAcl={toggleAcl}
            payloads={payloads}
            componentDetails={componentDetails}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
