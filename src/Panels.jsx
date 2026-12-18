import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Send,
  FileCode2,
  EyeOff,
  SlidersHorizontal,
  BadgeCheck,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Info,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { COMPARISON_ROWS, CONVENTIONAL_CHALLENGES } from './data';

const Btn = ({ icon: Icon, children, className = '', ...p }) => (
  <button
    type="button"
    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    {...p}
  >
    <Icon size={15} />
    {children}
  </button>
);

export function ControlBar({ sim, stages, viewMode, onRestart, onOpenModal }) {
  const { stage, playing } = sim;
  const last = stages.length - 1;
  const s = stage >= 0 ? stages[stage] : null;
  const sec = 'border border-slate-300 bg-white text-slate-700 enabled:hover:bg-slate-100';

  return (
    <div className="border-t border-slate-200 bg-white">
      <div className="h-1.5 bg-slate-100">
        <div
          className={`h-full transition-all duration-500 ${s?.denied ? 'bg-rose-600' : s?.final ? 'bg-emerald-600' : 'bg-blue-600'}`}
          style={{ width: `${stage < 0 ? 0 : ((stage + 1) / stages.length) * 100}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
        <Btn icon={Send} onClick={sim.start} className="bg-blue-600 px-4 text-white shadow hover:bg-blue-700">
          REQUEST TALENT DATA
        </Btn>
        <Btn icon={Pause} onClick={sim.pause} disabled={!playing} className={sec}>
          PAUSE
        </Btn>
        <Btn icon={Play} onClick={sim.resume} disabled={playing || stage < 0 || stage >= last} className={sec}>
          RESUME
        </Btn>
        <Btn icon={SkipBack} onClick={sim.prev} disabled={stage < 0} className={sec}>
          PREVIOUS STEP
        </Btn>
        <Btn icon={SkipForward} onClick={sim.next} disabled={stage >= last} className={sec}>
          NEXT STEP
        </Btn>
        <Btn icon={RotateCcw} onClick={onRestart} disabled={stage < 0} className={sec}>
          RESTART
        </Btn>
        <span className="ml-auto rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600">
          {s ? `Step ${stage + 1}/${stages.length} · state: ${s.stateId}` : 'state: idle'}
        </span>
      </div>

      {/* Inspection Action Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-50/80 px-3 py-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Inspectors:</span>
        <Btn icon={FileCode2} onClick={() => onOpenModal('request')} className="border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100">
          INSPECT REQUEST
        </Btn>
        <Btn
          icon={FileCode2}
          onClick={() => onOpenModal('response')}
          className="border border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100"
        >
          INSPECT RESPONSE
        </Btn>
        <Btn
          icon={EyeOff}
          onClick={() => onOpenModal('transform')}
          className="border border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100"
        >
          INSPECT DATA TRANSFORMATION
        </Btn>
        {viewMode === 'with' && (
          <>
            <Btn
              icon={SlidersHorizontal}
              onClick={() => onOpenModal('governance')}
              className="border border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100"
            >
              VIEW GOVERNANCE POLICY
            </Btn>
            <Btn
              icon={BadgeCheck}
              onClick={() => onOpenModal('certs')}
              className="border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
            >
              VIEW CERTIFICATE VALIDATION
            </Btn>
          </>
        )}
        <Btn
          icon={ShieldCheck}
          onClick={() => onOpenModal('security')}
          className="border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
        >
          VIEW SECURITY DETAILS
        </Btn>
      </div>
    </div>
  );
}

const fmtJson = (val) => (typeof val === 'string' ? val : JSON.stringify(val, null, 2));

export function DataJourneyStrip({ stage, stages }) {
  const s = stage >= 0 ? stages[stage] : null;
  if (!s) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Data Transformation &amp; Processing State</div>
        <p className="mt-1 text-sm text-slate-600">
          Click <strong className="text-blue-700">REQUEST TALENT DATA</strong> to trace what happens to the actual talent data (Before vs. After processing) at each stage—or click any component in the diagram to inspect its role.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      key={s.stateId}
      initial={{ opacity: 0.5, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border bg-white p-4 shadow-sm ${
        s.denied ? 'border-rose-300' : s.final ? 'border-emerald-300' : 'border-blue-200'
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Component: <span className="text-slate-800">{s.componentName}</span>
          </span>
          <h3 className="text-sm font-extrabold text-slate-900">{s.operation}</h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
            s.denied
              ? 'bg-rose-100 text-rose-800'
              : s.final
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-blue-100 text-blue-800'
          }`}
        >
          {s.packetDesc}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Data Before Processing</div>
          <pre className="max-h-44 overflow-auto whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-slate-700">
            {fmtJson(s.beforeData)}
          </pre>
        </div>

        <div className="hidden items-center justify-center md:flex">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <ArrowRight size={16} />
          </div>
        </div>

        <div
          className={`rounded-lg border p-3 ${
            s.denied
              ? 'border-rose-200 bg-rose-50/70'
              : s.stateId === 'data_masking' || s.stateId === 'local_masking'
                ? 'border-orange-200 bg-orange-50/70'
                : 'border-emerald-200 bg-emerald-50/60'
          }`}
        >
          <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">Data After Processing</div>
          <pre className="max-h-44 overflow-auto whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-slate-900">
            {fmtJson(s.afterData)}
          </pre>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
        <Info size={15} className="mt-0.5 shrink-0 text-blue-600" />
        <div>
          <strong className="text-slate-900">Why this step is necessary:</strong> {s.why}
        </div>
      </div>
    </motion.div>
  );
}

export function ComparisonSummaryCard({ highlight }) {
  return (
    <div className={`rounded-xl border bg-white shadow-sm ${highlight ? 'border-emerald-300 ring-2 ring-emerald-100' : 'border-slate-200'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">Architecture Comparison: Without X-Road vs. With X-Road</h3>
          <p className="text-xs text-slate-500">
            Qualitative architectural comparison for cross-OpCo Telkom Group data exchange
          </p>
        </div>
        {highlight && (
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
            Simulation Summary Ready
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-600">
              <th className="px-4 py-2.5 font-bold">Aspect</th>
              <th className="px-4 py-2.5 font-bold text-amber-800">Without X-Road</th>
              <th className="px-4 py-2.5 font-bold text-blue-800">With X-Road (Telkom Group)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {COMPARISON_ROWS.map(([aspect, withoutTxt, withTxt]) => (
              <tr key={aspect} className="hover:bg-slate-50/70">
                <td className="px-4 py-2 font-bold text-slate-800">{aspect}</td>
                <td className="px-4 py-2 text-slate-600">{withoutTxt}</td>
                <td className="px-4 py-2 font-medium text-slate-900">{withTxt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProcessSidebar({
  viewMode,
  stage,
  stages,
  playing,
  consumer,
  provider,
  service,
  aclAllowed,
  payloads,
  onOpenModal,
}) {
  const last = stages.length - 1;
  const s = stage >= 0 ? stages[stage] : null;
  const done = stage === last;
  const status = !s ? 'Idle' : s.denied ? 'Denied' : done ? 'Completed' : playing ? 'In Progress' : 'Paused';

  const statusCls = {
    Idle: 'bg-slate-100 text-slate-600',
    Completed: 'bg-emerald-100 text-emerald-700',
    Denied: 'bg-rose-100 text-rose-700',
    'In Progress': 'bg-blue-100 text-blue-700',
    Paused: 'bg-amber-100 text-amber-700',
  }[status];

  return (
    <div className="space-y-3">
      {/* Scenario & Status */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Transaction State</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusCls}`}>{status}</span>
        </div>

        <dl className="divide-y divide-slate-100 text-xs">
          <div className="flex justify-between gap-2 py-1.5">
            <dt className="text-slate-500">Consumer</dt>
            <dd className="font-bold text-blue-700">{consumer.name}</dd>
          </div>
          <div className="flex justify-between gap-2 py-1.5">
            <dt className="text-slate-500">Provider</dt>
            <dd className="font-bold text-emerald-700">{provider.name}</dd>
          </div>
          <div className="flex justify-between gap-2 py-1.5">
            <dt className="text-slate-500">Service</dt>
            <dd className="font-mono font-bold text-slate-800">{service.code}</dd>
          </div>
          <div className="flex justify-between gap-2 py-1.5">
            <dt className="text-slate-500">Purpose</dt>
            <dd className="font-medium text-slate-800">{service.purpose}</dd>
          </div>
          {viewMode === 'with' && (
            <div className="flex justify-between gap-2 py-1.5">
              <dt className="text-slate-500">Governance ACL</dt>
              <dd className={`font-bold ${aclAllowed ? 'text-emerald-700' : 'text-rose-700'}`}>
                {aclAllowed ? 'ALLOWED' : 'DENIED'}
              </dd>
            </div>
          )}
        </dl>

        {/* Step timeline list */}
        <div className="mt-3 max-h-56 space-y-1 overflow-y-auto pr-1">
          {stages.map((st, idx) => {
            const isCur = idx === stage;
            const isPast = idx < stage;
            return (
              <div
                key={st.stateId}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                  isCur
                    ? st.denied
                      ? 'bg-rose-50 font-bold text-rose-800 ring-1 ring-rose-300'
                      : 'bg-blue-50 font-bold text-blue-800 ring-1 ring-blue-300'
                    : isPast
                      ? 'text-slate-700'
                      : 'text-slate-400'
                }`}
              >
                {st.denied ? (
                  <XCircle size={13} className="shrink-0 text-rose-600" />
                ) : isPast || (isCur && st.final) ? (
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />
                ) : (
                  <span className={`h-2 w-2 shrink-0 rounded-full ${isCur ? 'bg-blue-600' : 'bg-slate-300'}`} />
                )}
                <span className="truncate">{st.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Requested Talent Attributes */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Requested Talent Attributes ({service.code})
        </div>
        <ul className="space-y-1 text-xs text-slate-700">
          {service.requestedFields.map((f) => (
            <li key={f} className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* Without X-Road Illustrative Challenges */}
      {viewMode === 'without' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 shadow-sm">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-900">
            <AlertTriangle size={14} /> Illustrative Challenges (Without X-Road)
          </div>
          <p className="mb-2 text-[11px] text-amber-800">
            Illustrative architectural challenges in conventional point-to-point integration (not claims that every direct integration lacks encryption or controls):
          </p>
          <ol className="space-y-1.5 text-xs text-slate-700">
            {CONVENTIONAL_CHALLENGES.map((ch) => (
              <li key={ch.id} className="rounded-lg bg-white/80 p-2">
                <div className="font-bold text-slate-900">
                  {ch.id}. {ch.title}
                </div>
                <div className="text-[11px] text-slate-600">{ch.detail}</div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* With X-Road Quick Summary / Final Payload */}
      {done && !s?.denied && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 shadow-sm">
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
            Authorized Talent Response ({consumer.name} Received)
          </div>
          <pre className="max-h-52 overflow-auto rounded-lg bg-white p-2.5 font-mono text-[11px] text-slate-800">
            {JSON.stringify(payloads.finalResponse, null, 2)}
          </pre>
          <button
            type="button"
            onClick={() => onOpenModal('transform')}
            className="mt-2.5 w-full rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700"
          >
            Compare Original vs. Masked Data
          </button>
        </div>
      )}

      {s?.denied && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 shadow-sm">
          <div className="mb-1 text-xs font-extrabold uppercase tracking-wider text-rose-800">Transaction Blocked by ACL</div>
          <p className="text-xs text-rose-900">
            The HoldCo Governance Portal ACL policy is currently set to <strong>DENIED</strong>. Toggle it back to ALLOWED in{' '}
            <strong>VIEW GOVERNANCE POLICY</strong> (or the header bar) to run the full exchange.
          </p>
        </div>
      )}

      {/* Config Summary Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
          Exchange Configuration
        </div>
        <dl className="divide-y divide-slate-100 px-4 py-1 text-xs">
          {payloads.configRows.map(([k, v]) => (
            <div key={k} className="py-1.5">
              <dt className="text-[10px] font-semibold uppercase text-slate-400">{k}</dt>
              <dd className="font-mono text-[11px] text-slate-800">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
