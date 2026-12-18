import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Network,
  BadgeCheck,
  Search,
  Clock,
  Database,
  Lock,
  Check,
  EyeOff,
  SlidersHorizontal,
  ShieldAlert,
} from 'lucide-react';
import { COLORS, HOLDCO, OPCOS, OPCO_BY_ID } from './data';

const OPCO_LAYOUTS = {
  telkomsel: {
    x: 24,
    y: 296,
    w: 410,
    h: 192,
    order: ['is', 'dml', 'ss'],
    ssPort: { x: 418, y: 404 },
    busJunction: { x: 418, y: 404 },
  },
  telkominfra: {
    x: 886,
    y: 296,
    w: 410,
    h: 192,
    order: ['ss', 'dml', 'is'],
    ssPort: { x: 902, y: 404 },
    busJunction: { x: 902, y: 404 },
  },
  mitratel: {
    x: 455,
    y: 548,
    w: 410,
    h: 192,
    order: ['ss', 'dml', 'is'],
    ssPort: { x: 528, y: 618 },
    busJunction: { x: 528, y: 404 },
  },
};

function buildOpcoGeo(opco) {
  const lay = OPCO_LAYOUTS[opco.id];
  const nodeW = 114;
  const nodeH = 78;
  const gap = 18;
  const startX = lay.x + 16;
  const nodeY = lay.y + 70;

  const slots = lay.order.map((kind, idx) => {
    const nx = startX + idx * (nodeW + gap);
    const meta =
      kind === 'ss'
        ? { lines: ['Security Server', opco.ssId], icon: ShieldCheck, group: 'core' }
        : kind === 'dml'
          ? { lines: ['Data Masking', 'Layer (Proposed)'], icon: EyeOff, group: 'masking' }
          : { lines: ['Core System / IS', opco.subsystem], icon: Database, group: 'core-is' };
    return {
      id: `${opco.id}-${kind}`,
      kind,
      x: nx,
      y: nodeY,
      w: nodeW,
      h: nodeH,
      cx: nx + nodeW / 2,
      cy: nodeY + nodeH / 2,
      ...meta,
    };
  });

  const byKind = Object.fromEntries(slots.map((s) => [s.kind, s]));
  return { opco, lay, slots, byKind };
}

const GEOS = Object.fromEntries(OPCOS.map((o) => [o.id, buildOpcoGeo(o)]));

function groupPalette(group) {
  switch (group) {
    case 'core':
      return { color: COLORS.core, bg: '#eff6ff', stroke: '#93c5fd' };
    case 'trust':
      return { color: COLORS.trust, bg: '#f1f5f9', stroke: '#94a3b8' };
    case 'masking':
      return { color: COLORS.masking, bg: '#fff7ed', stroke: '#fdba74' };
    case 'governance':
      return { color: COLORS.governance, bg: '#f5f3ff', stroke: '#c4b5fd' };
    default:
      return { color: '#334155', bg: '#ffffff', stroke: '#cbd5e1' };
  }
}

function getMtlsPath(consumerId, providerId) {
  const c = OPCO_LAYOUTS[consumerId];
  const p = OPCO_LAYOUTS[providerId];
  const pts = [c.ssPort];
  if (c.busJunction.x !== c.ssPort.x || c.busJunction.y !== c.ssPort.y) pts.push(c.busJunction);
  if (p.busJunction.x !== c.busJunction.x || p.busJunction.y !== c.busJunction.y) pts.push(p.busJunction);
  if (p.ssPort.x !== p.busJunction.x || p.ssPort.y !== p.busJunction.y) pts.push(p.ssPort);
  return pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ');
}

function getInternalLink(opcoId, fromKind, toKind) {
  const g = GEOS[opcoId].byKind;
  const a = g[fromKind];
  const b = g[toKind];
  return a.cx < b.cx ? `M${a.x + a.w},${a.cy} H${b.x}` : `M${a.x},${a.cy} H${b.x + b.w}`;
}

function getAuxPath(key, consumerId, providerId) {
  const targetId = key.includes('-c') ? consumerId : providerId;
  const g = GEOS[targetId];
  const ss = g.byKind.ss;
  const dml = g.byKind.dml;

  if (key.startsWith('cfg-')) {
    if (targetId === 'telkomsel') return 'M431,152 V180 H444 V388 H418';
    if (targetId === 'telkominfra') return 'M431,152 V180 H876 V388 H902';
    return `M431,152 V180 H444 V524 H${ss.cx} V${ss.y}`;
  }
  if (key.startsWith('gov-')) {
    if (key === 'gov-c') {
      if (targetId === 'telkomsel') return 'M808,152 V174 H450 V388 H418';
      if (targetId === 'telkominfra') return 'M808,152 V174 H870 V388 H902';
      return `M808,152 V174 H870 V518 H${ss.cx} V${ss.y}`;
    }
    if (targetId === 'telkomsel') return `M808,152 V174 H450 V504 H${dml.cx} V${dml.y + dml.h}`;
    if (targetId === 'telkominfra') return `M808,152 V174 H870 V504 H${dml.cx} V${dml.y + dml.h}`;
    return `M808,152 V174 H870 V518 H${dml.cx} V${dml.y}`;
  }
  if (key.startsWith('trust-')) {
    const tx = key.endsWith('-ca') ? 534 : 660;
    if (targetId === 'telkomsel') return `M418,396 H448 V304 H${tx} V282`;
    if (targetId === 'telkominfra') return `M902,396 H872 V304 H${tx} V282`;
    return `M${ss.cx},${ss.y} V512 H448 V304 H${tx} V282`;
  }
  return '';
}

function NodeBox({ n, mode, accent, onClick, compact = false }) {
  const Icon = n.icon;
  const pal = groupPalette(n.group);
  const on = mode === 'active';
  const sec = mode === 'secondary';
  const activeCol = n.group === 'core-is' ? accent : on ? accent : pal.color;

  return (
    <g
      onClick={() => onClick?.(n.id)}
      style={{
        cursor: 'pointer',
        filter: on ? `drop-shadow(0 0 8px ${activeCol}66)` : 'none',
      }}
    >
      {on && (
        <motion.rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={n.h}
          rx={10}
          fill="none"
          stroke={activeCol}
          strokeWidth={2}
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ opacity: [0.65, 0], scale: [1, 1.09] }}
          transition={{ duration: 1.35, repeat: Infinity }}
        />
      )}
      <rect
        x={n.x}
        y={n.y}
        width={n.w}
        height={n.h}
        rx={10}
        fill={on ? `${activeCol}16` : sec ? `${pal.color}16` : pal.bg}
        stroke={on ? activeCol : sec ? pal.color : pal.stroke}
        strokeWidth={on ? 2.5 : sec ? 2 : 1.5}
        strokeDasharray={sec ? '5 3' : undefined}
      />
      <Icon
        x={n.cx - (compact ? 7 : 8)}
        y={n.y + (compact ? 6 : 9)}
        width={compact ? 14 : 17}
        height={compact ? 14 : 17}
        color={on ? activeCol : pal.color}
        strokeWidth={2}
      />
      <text x={n.cx} y={n.y + (compact ? 31 : 40)} textAnchor="middle" fontSize={compact ? 9.5 : 11.5} fontWeight="700" fill="#0f172a">
        {n.lines[0]}
      </text>
      <text x={n.cx} y={n.y + (compact ? 43 : 54)} textAnchor="middle" fontSize={compact ? 8.5 : 10.5} fill="#475569">
        {n.lines[1]}
      </text>
      {!compact && (
        <text x={n.cx} y={n.y + 69} textAnchor="middle" fontSize="8" fill="#94a3b8">
          Click to inspect
        </text>
      )}
    </g>
  );
}

function Packet({ s, anchors }) {
  const visible = !!s;
  const t = anchors[s?.at ?? 'c-is'] ?? anchors['c-is'];
  const isRes = s?.type === 'response';
  const isErr = s?.type === 'error';
  const col = isErr ? COLORS.danger : isRes ? COLORS.response : COLORS.request;

  return (
    <motion.g
      initial={false}
      style={{ pointerEvents: 'none' }}
      animate={{ x: t.x, y: t.y, opacity: visible ? 1 : 0 }}
      transition={{ x: { duration: 1.15, ease: 'easeInOut' }, y: { duration: 1.15, ease: 'easeInOut' }, opacity: { duration: 0.25 } }}
    >
      <rect x={-38} y={-16} width={76} height={32} rx={8} fill={col} stroke="#ffffff" strokeWidth={2} />
      <text x={0} y={-1} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
        {s?.packetTag ?? 'SOAP'}
      </text>
      <text x={0} y={10} textAnchor="middle" fontSize="7.5" fill="#f1f5f9">
        {s?.packetDesc ? s.packetDesc.slice(0, 14) : isRes ? 'RESPONSE' : 'REQUEST'}
      </text>
      {s?.tunnel && (
        <g>
          <circle cx={34} cy={-14} r={8} fill="#ffffff" stroke={col} />
          <Lock x={29} y={-19} width={10} height={10} color={col} strokeWidth={2.5} />
        </g>
      )}
      {s?.final && !s?.denied && (
        <g>
          <circle cx={34} cy={-14} r={8} fill={COLORS.success} />
          <Check x={29} y={-19} width={10} height={10} color="#ffffff" strokeWidth={3} />
        </g>
      )}
      {s?.denied && (
        <g>
          <circle cx={34} cy={-14} r={8} fill={COLORS.danger} />
          <ShieldAlert x={29} y={-19} width={10} height={10} color="#ffffff" strokeWidth={2.5} />
        </g>
      )}
    </motion.g>
  );
}

export default function DiagramWithXRoad({ stage, stages, consumerId, providerId, onSelectComponent }) {
  const s = stage >= 0 ? stages[stage] : null;
  const isRes = s?.type === 'response';
  const isErr = s?.type === 'error';
  const accent = isErr ? COLORS.danger : isRes ? COLORS.response : COLORS.request;
  const showRoleHighlight = stage >= 0;

  const cg = GEOS[consumerId];
  const pg = GEOS[providerId];

  const resolveSym = (sym) => {
    if (sym === 'c-is') return cg.byKind.is.id;
    if (sym === 'c-dml') return cg.byKind.dml.id;
    if (sym === 'c-ss') return cg.byKind.ss.id;
    if (sym === 'p-is') return pg.byKind.is.id;
    if (sym === 'p-dml') return pg.byKind.dml.id;
    if (sym === 'p-ss') return pg.byKind.ss.id;
    return sym;
  };

  const activeSet = new Set((s?.active ?? []).map(resolveSym));
  const secSet = new Set((s?.secondary ?? []).map(resolveSym));
  const linkSet = new Set(s?.links ?? []);

  const anchors = {
    'c-is': { x: cg.byKind.is.cx, y: cg.byKind.is.cy },
    'c-dml': { x: cg.byKind.dml.cx, y: cg.byKind.dml.cy },
    'c-ss': { x: cg.byKind.ss.cx, y: cg.byKind.ss.cy },
    'p-ss': { x: pg.byKind.ss.cx, y: pg.byKind.ss.cy },
    'p-dml': { x: pg.byKind.dml.cx, y: pg.byKind.dml.cy },
    'p-is': { x: pg.byKind.is.cx, y: pg.byKind.is.cy },
  };

  const mtlsPath = getMtlsPath(consumerId, providerId);
  const bannerColor = s ? (s.denied ? COLORS.danger : s.final ? COLORS.success : accent) : '#cbd5e1';

  const trustNodes = [
    { id: 'ca', x: 486, y: 228, w: 96, h: 52, cx: 534, cy: 254, lines: ['CA', 'Trust Anchor'], icon: BadgeCheck, group: 'trust' },
    { id: 'ocsp', x: 612, y: 228, w: 96, h: 52, cx: 660, cy: 254, lines: ['OCSP', 'Cert Status'], icon: Search, group: 'trust' },
    { id: 'tsa', x: 738, y: 228, w: 96, h: 52, cx: 786, cy: 254, lines: ['TSA', 'Timestamping'], icon: Clock, group: 'trust' },
  ];

  const cPort = OPCO_LAYOUTS[consumerId].ssPort;
  const pPort = OPCO_LAYOUTS[providerId].ssPort;

  return (
    <div className="bg-white">
      <div className="border-b border-slate-100 bg-blue-50/60 px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">X-Road-Based Data Exchange — Telkom Group</h2>
            <p className="text-xs text-slate-600">
              &ldquo;Standardized, secure, and governed data exchange across HoldCo and OpCo members.&rdquo;
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-blue-800">Blue: X-Road Core</span>
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-slate-700">Grey: Trust Services</span>
            <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-purple-800">Purple: Proposed Governance</span>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-orange-800">Orange: Proposed Data Masking</span>
          </div>
        </div>
      </div>

      <svg viewBox="0 0 1320 760" className="h-auto max-h-[calc(100vh-240px)] w-full" role="img" aria-label="Telkom Group X-Road Architecture">
        <defs>
          <marker id="arr-x" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
          </marker>
        </defs>

        {/* Top-left Compact Legend */}
        <g transform="translate(24, 18)">
          <rect width="250" height="146" rx="12" fill="#ffffff" stroke="#e2e8f0" />
          <text x="14" y="22" fontSize="11" fontWeight="800" fill="#0f172a">
            Architecture Layers
          </text>
          {[
            ['X-Road Core (CS & SS)', '#eff6ff', '#93c5fd', false],
            ['Trust Services (CA / OCSP / TSA)', '#f1f5f9', '#94a3b8', false],
            ['Proposed: Governance Portal', '#f5f3ff', '#c4b5fd', false],
            ['Proposed: Data Masking Layer', '#fff7ed', '#fdba74', false],
            ['OpCo (Provider & Consumer)', '#f8fafc', '#94a3b8', true],
          ].map(([label, fill, stroke, dash], i) => (
            <g key={label}>
              <rect x="14" y={32 + i * 22} width="15" height="13" rx="3" fill={fill} stroke={stroke} strokeDasharray={dash ? '3 2' : undefined} />
              <text x="36" y={42.5 + i * 22} fontSize="10" fill="#334155">
                {label}
              </text>
            </g>
          ))}
        </g>

        {/* HoldCo: Telkom Indonesia Control Plane & Governance Layer */}
        <g>
          <rect x="296" y="18" width="690" height="148" rx="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="8 5" />
          <rect x="406" y="6" width="470" height="24" rx="12" fill="#0f766e" />
          <text x="641" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
            HoldCo: {HOLDCO.name} (Coordination, Governance &amp; Central Services)
          </text>

          {/* Central Server (Blue - X-Road Core) */}
          <g onClick={() => onSelectComponent?.('cs')} style={{ cursor: 'pointer' }}>
            <rect
              x="316"
              y="46"
              width="250"
              height="106"
              rx="12"
              fill={activeSet.has('cs') ? '#dbeafe' : secSet.has('cs') ? '#eff6ff' : '#eff6ff'}
              stroke={activeSet.has('cs') || secSet.has('cs') ? COLORS.core : '#93c5fd'}
              strokeWidth={activeSet.has('cs') ? 2.5 : secSet.has('cs') ? 2 : 1.5}
              strokeDasharray={secSet.has('cs') ? '5 3' : undefined}
            />
            <Network x="330" y="57" width={18} height={18} color={COLORS.core} />
            <text x="355" y="70" fontSize="12" fontWeight="800" fill="#1e3a8a">
              Central Server / Services
            </text>
            <text x="330" y="86" fontSize="9.5" fill="#475569">
              X-Road Core · Configuration &amp; Directory
            </text>
            <rect x="330" y="96" width="106" height="24" rx="6" fill="#ffffff" stroke="#bfdbfe" />
            <text x="383" y="111.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">
              Member Registry
            </text>
            <rect x="444" y="96" width="106" height="24" rx="6" fill="#ffffff" stroke="#bfdbfe" />
            <text x="497" y="111.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">
              Service Registry
            </text>
            <text x="441" y="140" textAnchor="middle" fontSize="8.5" fill="#64748b">
              Click to inspect Central Server
            </text>
          </g>

          {/* Governance Portal (Purple - Proposed Telkom Group Layer) */}
          <g onClick={() => onSelectComponent?.('gp')} style={{ cursor: 'pointer' }}>
            <rect
              x="646"
              y="46"
              width="320"
              height="106"
              rx="12"
              fill={activeSet.has('gp') ? '#ede9fe' : secSet.has('gp') ? '#f5f3ff' : '#f5f3ff'}
              stroke={s?.denied ? COLORS.danger : activeSet.has('gp') || secSet.has('gp') ? COLORS.governance : '#c4b5fd'}
              strokeWidth={activeSet.has('gp') ? 2.5 : secSet.has('gp') ? 2 : 1.5}
            />
            <SlidersHorizontal x="660" y="57" width={18} height={18} color={COLORS.governance} />
            <text x="684" y="70" fontSize="12" fontWeight="800" fill="#4c1d95">
              Governance Portal
            </text>
            <rect x="802" y="54" width="154" height="18" rx="9" fill="#7c3aed" />
            <text x="879" y="66" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">
              Proposed Layer (Not Native)
            </text>
            <text x="660" y="86" fontSize="9.5" fill="#5b21b6">
              ACL · Purpose · Classification · Masking Policy · Audit
            </text>
            <rect x="660" y="96" width="140" height="24" rx="6" fill="#ffffff" stroke="#ddd6fe" />
            <text x="730" y="111.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6d28d9">
              ACL &amp; Data Policies
            </text>
            <rect x="810" y="96" width="144" height="24" rx="6" fill="#ffffff" stroke="#ddd6fe" />
            <text x="882" y="111.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6d28d9">
              Masking &amp; Compliance
            </text>
            <text x="806" y="140" textAnchor="middle" fontSize="8.5" fill="#64748b">
              Click to inspect Governance Portal
            </text>
          </g>

          {/* Governance Portal <-> Central Server link */}
          <path d="M646,100 H566" fill="none" stroke="#7c3aed" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#arr-x)" />
          <text x="606" y="92" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6d28d9">
            Sync ACL
          </text>
          {linkSet.has('gp-cs') && <path d="M646,100 H566" fill="none" stroke={accent} strokeWidth="3" className="flow" />}
        </g>

        {/* Top-Right Status Banner */}
        <foreignObject x="1008" y="18" width="288" height="84">
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="flex h-full flex-col items-center justify-center rounded-xl border-2 bg-white px-3 text-center shadow-sm"
            style={{ borderColor: bannerColor }}
          >
            <div className="text-[10px] font-semibold tracking-wider text-slate-500">
              {s ? `PHASE ${s.phase}/7 · STEP ${stage + 1}/${stages.length}` : 'READY · X-ROAD ARCHITECTURE'}
            </div>
            <div className="text-[12px] font-bold leading-tight" style={{ color: s ? bannerColor : '#475569' }}>
              {s ? s.label : 'Click REQUEST TALENT DATA to begin'}
            </div>
          </div>
        </foreignObject>

        {/* Active Scenario Badge */}
        <foreignObject x="1008" y="110" width="288" height="54">
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="flex h-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2 text-center"
          >
            <div className="text-[10px] font-semibold text-slate-500">Selected Cross-OpCo Scenario</div>
            <div className="text-[11px] font-bold text-slate-800">
              <span className="text-blue-700">{OPCO_BY_ID[consumerId].name}</span> →{' '}
              <span className="text-emerald-700">{OPCO_BY_ID[providerId].name}</span>
            </div>
          </div>
        </foreignObject>

        {/* Trust Services Box (Grey) */}
        <g>
          <rect x="468" y="196" width="384" height="94" rx="12" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="484" y="216" fontSize="11.5" fontWeight="800" fill="#334155">
            Trust Services
          </text>
          <text x="580" y="216" fontSize="9.5" fill="#64748b">
            CA · OCSP · TSA (Identity &amp; Validity — never carries SOAP payload)
          </text>
          {trustNodes.map((n) => (
            <NodeBox
              key={n.id}
              n={n}
              compact
              accent={accent}
              mode={activeSet.has(n.id) ? 'active' : secSet.has(n.id) ? 'secondary' : 'idle'}
              onClick={onSelectComponent}
            />
          ))}
        </g>

        {/* Base X-Road mTLS Exchange Bus */}
        <line x1="418" y1="404" x2="902" y2="404" stroke="#94a3b8" strokeWidth="2.6" />
        <path d="M528,618 V404" fill="none" stroke="#94a3b8" strokeWidth="2.4" markerStart="url(#arr-x)" />
        <path d="M418,404 H428" fill="none" stroke="#94a3b8" strokeWidth="2.4" markerStart="url(#arr-x)" />
        <path d="M902,404 H892" fill="none" stroke="#94a3b8" strokeWidth="2.4" markerStart="url(#arr-x)" />

        {/* Subtle idle bus label */}
        {!s?.tunnel && (
          <g transform="translate(546, 390)">
            <rect width="228" height="26" rx="13" fill="#eff6ff" stroke="#93c5fd" />
            <text x="114" y="16.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e40af">
              X-Road mTLS Security Server Bus
            </text>
          </g>
        )}

        {/* Active Auxiliary Paths (Central Server Config, Governance Policy, Trust Services) */}
        {(s?.aux ?? []).map((auxKey) => {
          const d = getAuxPath(auxKey, consumerId, providerId);
          if (!d) return null;
          const col = auxKey.startsWith('gov-')
            ? s?.denied
              ? COLORS.danger
              : COLORS.governance
            : auxKey.startsWith('trust-')
              ? COLORS.trust
              : COLORS.core;
          return <path key={auxKey} d={d} fill="none" stroke={col} strokeWidth="2.2" className="flow" />;
        })}

        {/* Active Internal Links inside Consumer & Provider */}
        {linkSet.has('c-is-dml') && (
          <path d={getInternalLink(consumerId, 'is', 'dml')} fill="none" stroke={accent} strokeWidth="3.2" className={isRes ? 'flow-rev' : 'flow'} />
        )}
        {linkSet.has('c-dml-ss') && (
          <path d={getInternalLink(consumerId, 'dml', 'ss')} fill="none" stroke={accent} strokeWidth="3.2" className={isRes ? 'flow-rev' : 'flow'} />
        )}
        {linkSet.has('p-ss-dml') && (
          <path d={getInternalLink(providerId, 'ss', 'dml')} fill="none" stroke={accent} strokeWidth="3.2" className={isRes ? 'flow-rev' : 'flow'} />
        )}
        {linkSet.has('p-dml-is') && (
          <path d={getInternalLink(providerId, 'dml', 'is')} fill="none" stroke={accent} strokeWidth="3.2" className={isRes ? 'flow-rev' : 'flow'} />
        )}

        {/* Active mTLS Path & Visual Channel Locking */}
        {linkSet.has('mtls') && (
          <g>
            <path d={mtlsPath} fill="none" stroke={accent} strokeOpacity="0.22" strokeWidth="12" />
            <path d={mtlsPath} fill="none" stroke={accent} strokeWidth="4" className={isRes ? 'flow-rev' : 'flow'} />
          </g>
        )}

        {/* 3 OpCo Containers */}
        {OPCOS.map((opco) => {
          const geo = GEOS[opco.id];
          const { lay, slots } = geo;
          const isConsumer = opco.id === consumerId;
          const isProvider = opco.id === providerId;
          const border =
            showRoleHighlight && isConsumer
              ? COLORS.consumer
              : showRoleHighlight && isProvider
                ? COLORS.provider
                : '#94a3b8';

          const badgeText =
            showRoleHighlight && isConsumer
              ? 'ACTIVE CONSUMER'
              : showRoleHighlight && isProvider
                ? 'ACTIVE PROVIDER'
                : 'Provider & Consumer';

          const badgeBg =
            showRoleHighlight && isConsumer
              ? COLORS.consumer
              : showRoleHighlight && isProvider
                ? COLORS.provider
                : '#e2e8f0';

          const badgeFg = showRoleHighlight && (isConsumer || isProvider) ? '#ffffff' : '#334155';

          return (
            <g key={opco.id}>
              <rect
                x={lay.x}
                y={lay.y}
                width={lay.w}
                height={lay.h}
                rx={14}
                fill={showRoleHighlight && isConsumer ? '#eff6ff66' : showRoleHighlight && isProvider ? '#ecfdf566' : '#f8fafc'}
                stroke={border}
                strokeWidth={showRoleHighlight && (isConsumer || isProvider) ? 2.2 : 1.5}
                strokeDasharray={!showRoleHighlight || (!isConsumer && !isProvider) ? '7 4' : undefined}
              />

              <text x={lay.x + 16} y={lay.y + 25} fontSize="15" fontWeight="800" fill="#0f172a">
                {opco.name}
              </text>
              <text x={lay.x + 16} y={lay.y + 41} fontSize="10.5" fill="#64748b">
                {opco.sub} · {opco.memberClass}/{opco.memberCode}
              </text>
              <text x={lay.x + 16} y={lay.y + 55} fontSize="10" fontFamily="monospace" fill="#475569">
                {opco.xRoadInstance}/{opco.subsystem}
              </text>

              <g transform={`translate(${lay.x + lay.w - 134}, ${lay.y + 12})`}>
                <rect width="120" height="22" rx="11" fill={badgeBg} />
                <text x="60" y="14.5" textAnchor="middle" fontSize="9" fontWeight="700" fill={badgeFg}>
                  {badgeText}
                </text>
              </g>

              {/* Internal bidirectional links (IS <-> DML <-> SS) */}
              <path d={getInternalLink(opco.id, lay.order[0], lay.order[1])} fill="none" stroke="#94a3b8" strokeWidth="1.8" markerStart="url(#arr-x)" markerEnd="url(#arr-x)" />
              <path d={getInternalLink(opco.id, lay.order[1], lay.order[2])} fill="none" stroke="#94a3b8" strokeWidth="1.8" markerStart="url(#arr-x)" markerEnd="url(#arr-x)" />

              {slots.map((slot) => (
                <NodeBox
                  key={slot.id}
                  n={slot}
                  accent={accent}
                  mode={activeSet.has(slot.id) ? 'active' : secSet.has(slot.id) ? 'secondary' : 'idle'}
                  onClick={onSelectComponent}
                />
              ))}
            </g>
          );
        })}

        {/* Locked Tunnel Badges & Endpoint Locks when mTLS is active */}
        <AnimatePresence>
          {s?.tunnel && (
            <motion.g key="mtls-locks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Lock icons at both Security Server endpoints */}
              {[cPort, pPort].map((pt, idx) => (
                <g key={idx} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle r="13" fill="#ffffff" stroke={accent} strokeWidth="2" />
                  <Lock x="-7" y="-7" width="14" height="14" color={accent} strokeWidth={2.4} />
                </g>
              ))}

              {/* TLS Protected Channel Banner */}
              <rect x="498" y="346" width="324" height="44" rx="14" fill="#ffffff" stroke={accent} strokeWidth="1.8" />
              <Lock x="512" y="358" width="18" height="18" color={accent} />
              <text x="660" y="364" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={accent}>
                {s.handshake ? 'mTLS HANDSHAKE SUCCESSFUL' : 'TLS Protected Channel (LOCKED)'}
              </text>
              <text x="660" y="380" textAnchor="middle" fontSize="9.5" fill="#475569">
                Mutual auth ({OPCO_BY_ID[consumerId].ssId} ⇄ {OPCO_BY_ID[providerId].ssId}) · Protects data in transit
              </text>
            </motion.g>
          )}
        </AnimatePresence>

        {/* Moving Packet */}
        <Packet s={s} anchors={anchors} />

        {/* Simulation Mode Watermark */}
        <text x="220" y="726" textAnchor="middle" fontSize="10.5" fontWeight="700" letterSpacing="1" fill="#b45309">
          SIMULATION MODE — DEMONSTRATION ONLY
        </text>
        <text x="220" y="742" textAnchor="middle" fontSize="9.5" fill="#64748b">
          Mock talent data · Click any component to inspect data flow
        </text>
      </svg>
    </div>
  );
}
