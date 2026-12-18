import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  ShieldCheck,
  EyeOff,
  SlidersHorizontal,
  BadgeCheck,
  Lock,
  FileCode2,
  CheckCircle2,
  AlertCircle,
  Play,
  Info,
} from 'lucide-react';
import {
  REGISTERED_MEMBERS,
  SERVICES,
  TALENT_RECORD_RAW,
  TALENT_RECORD_MASKED,
  SECURITY_MECHANISMS,
  OPCO_BY_ID,
} from './data';

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RE = /(&lt;\?[\s\S]*?\?&gt;)|(&lt;\/?)([\w:.-]+)|([\w:.-]+)(=)("[^"]*")|(\/?&gt;)/g;
const highlightXml = (line) =>
  esc(line).replace(RE, (m, decl, lt, tag, attr, eq, val, gt) => {
    if (decl) return `<span class="text-slate-400">${decl}</span>`;
    if (tag) return `<span class="text-slate-400">${lt}</span><span class="font-semibold text-blue-700">${tag}</span>`;
    if (attr) return `<span class="text-purple-700">${attr}</span><span class="text-slate-400">${eq}</span><span class="text-emerald-700">${val}</span>`;
    if (gt) return `<span class="text-slate-400">${gt}</span>`;
    return m;
  });

function ModalFrame({ title, subtitle, badge, onClose, children }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
              {badge && <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">{badge}</span>}
            </div>
            {subtitle && <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </motion.div>
    </div>
  );
}

function DataTransformationView({ providerName }) {
  const [maskedStep, setMaskedStep] = useState(3);

  const replayMasking = () => {
    setMaskedStep(0);
  };

  useEffect(() => {
    if (maskedStep >= 3) return;
    const t = setTimeout(() => setMaskedStep((s) => s + 1), 550);
    return () => clearTimeout(t);
  }, [maskedStep]);

  const rows = [
    { key: 'employee_id', raw: TALENT_RECORD_RAW.employee_id, masked: TALENT_RECORD_MASKED.employee_id, changed: true, tag: 'Pseudonymized', step: 1 },
    { key: 'name', raw: TALENT_RECORD_RAW.name, masked: TALENT_RECORD_MASKED.name, changed: true, tag: 'Masked', step: 2 },
    { key: 'email', raw: TALENT_RECORD_RAW.email, masked: TALENT_RECORD_MASKED.email, changed: true, tag: 'Masked', step: 3 },
    { key: 'education', raw: TALENT_RECORD_RAW.education, masked: TALENT_RECORD_MASKED.education, changed: false, tag: 'Retained', step: 0 },
    { key: 'university', raw: TALENT_RECORD_RAW.university, masked: TALENT_RECORD_MASKED.university, changed: false, tag: 'Retained', step: 0 },
    { key: 'career_history', raw: TALENT_RECORD_RAW.career_history.join(', '), masked: TALENT_RECORD_MASKED.career_history.join(', '), changed: false, tag: 'Retained', step: 0 },
    { key: 'skills', raw: TALENT_RECORD_RAW.skills.join(', '), masked: TALENT_RECORD_MASKED.skills.join(', '), changed: false, tag: 'Retained', step: 0 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3">
        <p className="text-xs leading-relaxed text-orange-950">
          <strong>Proposed Telkom Group Data Masking Layer (Not Native X-Road):</strong> Operated inside{' '}
          <strong>{providerName}</strong> between its Core System / IS and Security Server. The Data Masking Layer transforms sensitive employee attributes according to the applicable data-sharing policy while preserving information required for the approved business purpose.
        </p>
        <button
          type="button"
          onClick={replayMasking}
          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700"
        >
          <Play size={13} /> Replay Masking Animation
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Original Data (Provider Core IS)</span>
            <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">Contains Raw PII</span>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-white p-3 font-mono text-xs text-slate-800 shadow-inner">
            {JSON.stringify(TALENT_RECORD_RAW, null, 2)}
          </pre>
        </div>

        <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-900">Masked Data (After Masking Layer)</span>
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Policy Applied</span>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-white p-3 font-mono text-xs text-slate-800 shadow-inner">
            {JSON.stringify(
              {
                ...TALENT_RECORD_RAW,
                employee_id: maskedStep >= 1 ? TALENT_RECORD_MASKED.employee_id : TALENT_RECORD_RAW.employee_id,
                name: maskedStep >= 2 ? TALENT_RECORD_MASKED.name : TALENT_RECORD_RAW.name,
                email: maskedStep >= 3 ? TALENT_RECORD_MASKED.email : TALENT_RECORD_RAW.email,
              },
              null,
              2,
            )}
          </pre>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-xs">
          <thead className="bg-slate-100 text-left text-[11px] uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-3 py-2">Attribute</th>
              <th className="px-3 py-2">Before Masking</th>
              <th className="px-3 py-2">After Masking</th>
              <th className="px-3 py-2">Transformation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => {
              const applied = !r.changed || maskedStep >= r.step;
              return (
                <tr key={r.key} className={r.changed && applied ? 'bg-orange-50/50' : 'bg-white'}>
                  <td className="px-3 py-2 font-mono font-bold text-slate-800">{r.key}</td>
                  <td className="px-3 py-2 font-mono text-slate-600">{r.raw}</td>
                  <td className="px-3 py-2 font-mono font-semibold text-slate-900">
                    {applied ? r.masked : r.raw}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        r.changed ? 'bg-orange-100 text-orange-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {r.tag}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 text-xs md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="font-bold text-slate-900">Masking ≠ Encryption</div>
          <p className="mt-1 text-slate-600">
            Data masking alters or redacts field values in the payload itself, whereas mTLS encryption protects bytes only while in transit.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="font-bold text-slate-900">Pseudonymization ≠ Anonymization</div>
          <p className="mt-1 text-slate-600">
            <code className="font-mono">EMP-001</code> is a pseudonymous identifier that can still be mapped internally by authorized HR teams when mobility proceeds.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="font-bold text-slate-900">Policy-Driven Rules</div>
          <p className="mt-1 text-slate-600">
            Not all sensitive data is always masked; exact rules depend on authorization, approved purpose, and privacy requirements.
          </p>
        </div>
      </div>
    </div>
  );
}

function GovernancePortalView({ consumerId, providerId, serviceCode, aclAllowed, onToggleAcl, payloads }) {
  const c = OPCO_BY_ID[consumerId];
  const p = OPCO_BY_ID[providerId];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-xs leading-relaxed text-purple-950">
        <strong>Proposed Telkom Indonesia Governance Portal (Not Native X-Road):</strong> Managed by HoldCo (Telkom Indonesia) to configure member onboarding, service catalogs, purpose-based ACLs, data classification, masking policies, and audit rules. X-Road Central Server distributes member/configuration metadata, while this layer governs HR business-purpose policies.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* A. Member Registry */}
        <div className="rounded-xl border border-slate-200 p-3.5">
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">A. Member Registry</div>
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left text-[10px] uppercase text-slate-500">
              <tr>
                <th className="px-2 py-1.5">Organization</th>
                <th className="px-2 py-1.5">Code</th>
                <th className="px-2 py-1.5">Capability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {REGISTERED_MEMBERS.map((m) => (
                <tr key={m.memberCode} className={m.name === c.name || m.name === p.name ? 'bg-purple-50/50' : ''}>
                  <td className="px-2 py-1.5 font-semibold text-slate-800">{m.name}</td>
                  <td className="px-2 py-1.5 font-mono text-[11px] text-slate-600">{m.memberCode}</td>
                  <td className="px-2 py-1.5 text-slate-600">{m.roles}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* B. Service Registry */}
        <div className="rounded-xl border border-slate-200 p-3.5">
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">B. Service Registry</div>
          <div className="space-y-2">
            {SERVICES.map((svc) => {
              const selected = svc.code === serviceCode;
              return (
                <div
                  key={svc.code}
                  className={`rounded-lg border p-2.5 text-xs ${
                    selected ? 'border-purple-400 bg-purple-50/60' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900">{svc.code}</span>
                    {selected && (
                      <span className="rounded bg-purple-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Selected ({p.name})
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-slate-600">{svc.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* C. Access Control List (ACL) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-800">C. Access Control List (ACL) Policy</div>
            <div className="text-xs text-slate-600">
              Evaluates Consumer registration, Service existence, ACL permission, and approved business purpose.
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleAcl}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-sm ${
              aclAllowed ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {aclAllowed ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            ACL Policy: {aclAllowed ? 'ALLOWED (Click to Test Deny)' : 'DENIED (Click to Allow)'}
          </button>
        </div>

        <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-800">
          {JSON.stringify(payloads.aclPolicy, null, 2)}
        </pre>

        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-4">
          {[
            ['Consumer Registered', `${c.name} (${c.memberCode})`, true],
            ['Service Exists', `${serviceCode} on ${p.name}`, true],
            ['ACL Permission', aclAllowed ? 'Granted' : 'Revoked / Missing', aclAllowed],
            ['Purpose Permitted', aclAllowed ? 'Internal Talent Mobility' : 'Denied by Policy', aclAllowed],
          ].map(([k, v, ok]) => (
            <div key={k} className={`rounded-lg border p-2 ${ok ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'}`}>
              <div className="text-[10px] font-bold uppercase text-slate-500">{k}</div>
              <div className={`mt-0.5 font-semibold ${ok ? 'text-emerald-800' : 'text-rose-800'}`}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CertValidationView({ consumerId, providerId }) {
  const c = OPCO_BY_ID[consumerId];
  const p = OPCO_BY_ID[providerId];
  const [step, setStep] = useState(5);

  useEffect(() => {
    if (step >= 5) return;
    const t = setTimeout(() => setStep((s) => s + 1), 650);
    return () => clearTimeout(t);
  }, [step]);

  const handshakeSteps = [
    `1. ${c.ssId} (${c.name}) presents Security Server certificate (${c.certSerial})`,
    `2. ${p.ssId} (${p.name}) validates ${c.ssId} certificate chain & OCSP status`,
    `3. ${p.ssId} (${p.name}) presents Security Server certificate (${p.certSerial})`,
    `4. ${c.ssId} (${c.name}) validates ${p.ssId} certificate chain & OCSP status`,
    '5. Secure connection established — mTLS HANDSHAKE SUCCESSFUL',
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {/* Step A */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 text-xs">
          <div className="mb-2 flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-blue-900">
            <ShieldCheck size={15} /> Step A — Consumer Identity
          </div>
          <dl className="space-y-1.5">
            {[
              ['X-Road Instance', c.xRoadInstance],
              ['Member Class', c.memberClass],
              ['Member Code', c.memberCode],
              ['Subsystem Code', c.subsystem],
              ['Security Server', `${c.ssId} (${c.certSerial})`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2 border-b border-blue-100 pb-1">
                <dt className="text-slate-600">{k}</dt>
                <dd className="font-mono font-bold text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Step B */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <div className="mb-2 flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-slate-800">
            <BadgeCheck size={15} /> Step B — Certificate Validation &amp; Metadata
          </div>
          <div className="space-y-2">
            <div className="rounded-lg border border-slate-200 bg-white p-2">
              <div className="font-bold text-slate-900">Certificate Authority (CA)</div>
              <p className="text-slate-600">Establishes cryptographic trust anchor for Telkom Group member certificates.</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">OCSP Responder</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">STATUS: GOOD</span>
              </div>
              <p className="mt-0.5 text-slate-600">Reports whether a certificate is valid, revoked, or unknown (usually cached/stapled periodically, not necessarily an online query per request).</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2">
              <div className="font-bold text-slate-900">Central Server</div>
              <p className="text-slate-600">Provides Global Configuration and member/service directory metadata (never transports SOAP payloads).</p>
            </div>
          </div>
        </div>
      </div>

      {/* Step C */}
      <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-purple-950">
            <Lock size={15} /> Step C — Mutual TLS ({c.ssId} ⇄ {p.ssId})
          </div>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-700"
          >
            <Play size={13} /> Animate Handshake
          </button>
        </div>

        <div className="space-y-2">
          {handshakeSteps.map((label, idx) => {
            const done = step >= idx + 1;
            const isFinal = idx === 4;
            return (
              <motion.div
                key={label}
                animate={{ opacity: done ? 1 : 0.35, x: done ? 0 : -4 }}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold ${
                  isFinal && done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : done
                      ? 'border-purple-200 bg-white text-slate-800'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <span>{label}</span>
                {done && <CheckCircle2 size={15} className={isFinal ? 'text-emerald-600' : 'text-purple-600'} />}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-[11px] text-slate-600">
          <Info size={14} className="mt-0.5 shrink-0 text-slate-400" />
          <span>
            Certificate-based authentication, certificate status validation (OCSP), and service-level authorization (ACL) are distinct processes. CA and OCSP never transport the business SOAP payload.
          </span>
        </div>
      </div>
    </div>
  );
}

export default function InspectorModal({
  modal,
  onClose,
  consumerId,
  providerId,
  serviceCode,
  aclAllowed,
  onToggleAcl,
  payloads,
  componentDetails,
}) {
  if (!modal) return null;

  const c = OPCO_BY_ID[consumerId];
  const p = OPCO_BY_ID[providerId];

  if (modal === 'request' || modal === 'response') {
    const isReq = modal === 'request';
    const xml = isReq ? payloads.requestXml : payloads.responseXml;
    return (
      <ModalFrame
        title={isReq ? 'Inspect Request Payload (SOAP / XML)' : 'Inspect Response Payload (SOAP / XML + JSON)'}
        subtitle={`${c.name} → ${p.name} · Service: ${serviceCode}`}
        badge={isReq ? 'Illustrative Request' : 'Masked Response'}
        onClose={onClose}
      >
        <div className="space-y-4">
          {!isReq && (
            <div>
              <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">Consumer Application JSON Output</div>
              <pre className="overflow-x-auto rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-mono text-xs text-slate-800">
                {JSON.stringify(payloads.finalResponse, null, 2)}
              </pre>
            </div>
          )}
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <FileCode2 size={14} /> X-Road SOAP/XML Envelope
            </div>
            <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-5">
              {xml.split('\n').map((line, i) => (
                <div key={i} className="flex whitespace-pre">
                  <span className="mr-3 w-6 shrink-0 select-none text-right text-slate-300">{i + 1}</span>
                  <span dangerouslySetInnerHTML={{ __html: highlightXml(line) || ' ' }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modal === 'transform') {
    return (
      <ModalFrame
        title="Data Masking Layer — Data Transformation Inspector"
        subtitle={`Comparing original Core DB talent record vs. masked output leaving ${p.name}`}
        badge="Proposed Telkom Group Layer"
        onClose={onClose}
      >
        <DataTransformationView providerName={p.name} />
      </ModalFrame>
    );
  }

  if (modal === 'governance') {
    return (
      <ModalFrame
        title="HoldCo Governance Portal (Telkom Indonesia)"
        subtitle="Member Registry, Service Registry & Purpose-Based ACL Policy Management"
        badge="Proposed Governance Layer"
        onClose={onClose}
      >
        <GovernancePortalView
          consumerId={consumerId}
          providerId={providerId}
          serviceCode={serviceCode}
          aclAllowed={aclAllowed}
          onToggleAcl={onToggleAcl}
          payloads={payloads}
        />
      </ModalFrame>
    );
  }

  if (modal === 'certs') {
    return (
      <ModalFrame
        title="Identity, Certificate Validation & mTLS Handshake"
        subtitle="How X-Road separates cryptographic identity trust from service authorization"
        badge={`${c.ssId} ⇄ ${p.ssId}`}
        onClose={onClose}
      >
        <CertValidationView consumerId={consumerId} providerId={providerId} />
      </ModalFrame>
    );
  }

  if (modal === 'security') {
    return (
      <ModalFrame
        title="Security Architecture Breakdown"
        subtitle="Each protection mechanism serves a distinct layer and purpose"
        badge="Defense in Depth"
        onClose={onClose}
      >
        <div className="grid gap-3 md:grid-cols-2">
          {SECURITY_MECHANISMS.map((m) => (
            <div key={m.name} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900">{m.name}</span>
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">{m.scope}</span>
              </div>
              <div className="mt-1 text-[11px] font-semibold text-blue-700">{m.layer}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{m.summary}</p>
            </div>
          ))}
        </div>
      </ModalFrame>
    );
  }

  if (modal === 'component' && componentDetails) {
    const fmt = (val) => (typeof val === 'string' ? val : JSON.stringify(val, null, 2));
    return (
      <ModalFrame
        title={componentDetails.name}
        subtitle={componentDetails.role}
        badge={componentDetails.layer}
        onClose={onClose}
      >
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-1.5 font-extrabold uppercase tracking-wider text-slate-500">Data Entering Component</div>
              <pre className="whitespace-pre-wrap font-mono text-slate-800">{fmt(componentDetails.entering)}</pre>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5">
              <div className="mb-1.5 font-extrabold uppercase tracking-wider text-blue-800">Data Leaving Component</div>
              <pre className="whitespace-pre-wrap font-mono text-slate-900">{fmt(componentDetails.leaving)}</pre>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="mb-1 font-extrabold uppercase tracking-wider text-slate-500">Operation Performed</div>
            <p className="text-sm text-slate-700">{componentDetails.operation}</p>
          </div>
        </div>
      </ModalFrame>
    );
  }

  return null;
}
