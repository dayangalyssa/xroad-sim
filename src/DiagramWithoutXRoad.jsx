import { motion } from 'framer-motion';
import { Database, KeyRound, Globe, Building2, AlertTriangle, Check, ArrowLeftRight } from 'lucide-react';
import { COLORS, HOLDCO, OPCOS, OPCO_BY_ID } from './data';

const OPCO_LAYOUTS = {
  telkomsel: {
    x: 36,
    y: 170,
    w: 380,
    h: 214,
    order: ['is', 'auth', 'api'],
  },
  telkominfra: {
    x: 864,
    y: 170,
    w: 380,
    h: 214,
    order: ['api', 'auth', 'is'],
  },
  mitratel: {
    x: 450,
    y: 470,
    w: 380,
    h: 214,
    order: ['api', 'auth', 'is'],
  },
};

function buildOpcoGeo(opco) {
  const lay = OPCO_LAYOUTS[opco.id];
  const nodeW = 104;
  const nodeH = 92;
  const gap = 18;
  const startX = lay.x + 16;
  const nodeY = lay.y + 82;

  const nodes = lay.order.map((kind, idx) => {
    const nx = startX + idx * (nodeW + gap);
    const meta =
      kind === 'is'
        ? { label1: 'Core DB / IS', label2: opco.subsystem, icon: Database, color: '#334155' }
        : kind === 'auth'
          ? { label1: 'Local Auth & ACL', label2: opco.legacyAuth.split(' + ')[0], icon: KeyRound, color: '#b45309' }
          : { label1: 'Custom API', label2: 'Direct Endpoint', icon: Globe, color: '#0369a1' };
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

  const byKind = Object.fromEntries(nodes.map((n) => [n.kind, n]));
  return { opco, lay, nodes, byKind };
}

const GEOS = Object.fromEntries(OPCOS.map((o) => [o.id, buildOpcoGeo(o)]));

function getP2PLine(aId, bId) {
  const ga = GEOS[aId].byKind.api;
  const gb = GEOS[bId].byKind.api;
  if (aId !== 'mitratel' && bId !== 'mitratel') {
    const left = ga.cx < gb.cx ? ga : gb;
    const right = ga.cx < gb.cx ? gb : ga;
    return `M${left.x + left.w},${left.cy} H${right.x}`;
  }
  const top = ga.cy < gb.cy ? ga : gb;
  const bot = ga.cy < gb.cy ? gb : ga;
  return `M${top.cx},${top.y + top.h} L${bot.cx},${bot.y}`;
}

function getInternalLink(opcoId, fromKind, toKind) {
  const g = GEOS[opcoId].byKind;
  const a = g[fromKind];
  const b = g[toKind];
  return a.cx < b.cx ? `M${a.x + a.w},${a.cy} H${b.x}` : `M${a.x},${a.cy} H${b.x + b.w}`;
}

function NodeCard({ n, active, accent, onClick }) {
  const Icon = n.icon;
  return (
    <g
      onClick={() => onClick?.(n.id)}
      style={{ cursor: 'pointer', filter: active ? `drop-shadow(0 0 8px ${accent}66)` : 'none' }}
    >
      {active && (
        <motion.rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={n.h}
          rx={10}
          fill="none"
          stroke={accent}
          strokeWidth={2}
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ opacity: [0.65, 0], scale: [1, 1.09] }}
          transition={{ duration: 1.3, repeat: Infinity }}
        />
      )}
      <rect
        x={n.x}
        y={n.y}
        width={n.w}
        height={n.h}
        rx={10}
        fill={active ? `${accent}16` : '#ffffff'}
        stroke={active ? accent : '#cbd5e1'}
        strokeWidth={active ? 2.5 : 1.5}
      />
      <Icon x={n.cx - 9} y={n.y + 12} width={18} height={18} color={active ? accent : n.color} strokeWidth={2} />
      <text x={n.cx} y={n.y + 48} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
        {n.label1}
      </text>
      <text x={n.cx} y={n.y + 66} textAnchor="middle" fontSize="10.5" fill="#64748b">
        {n.label2}
      </text>
      <text x={n.cx} y={n.y + 82} textAnchor="middle" fontSize="9" fill="#94a3b8">
        Click to inspect
      </text>
    </g>
  );
}

function Packet({ s, anchors }) {
  const visible = !!s;
  const t = anchors[s?.at ?? 'c-is'] ?? anchors['c-is'];
  const isRes = s?.type === 'response';
  const col = isRes ? COLORS.response : COLORS.request;

  return (
    <motion.g
      initial={false}
      style={{ pointerEvents: 'none' }}
      animate={{ x: t.x, y: t.y, opacity: visible ? 1 : 0 }}
      transition={{ x: { duration: 1.15, ease: 'easeInOut' }, y: { duration: 1.15, ease: 'easeInOut' }, opacity: { duration: 0.25 } }}
    >
      <rect x={-38} y={-16} width={76} height={32} rx={8} fill={col} stroke="#ffffff" strokeWidth={2} />
      <text x={0} y={-1} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
        {s?.packetTag ?? 'API'}
      </text>
      <text x={0} y={10} textAnchor="middle" fontSize="7.5" fill="#e2e8f0">
        {isRes ? 'RESPONSE' : 'REQUEST'}
      </text>
      {s?.final && (
        <g>
          <circle cx={34} cy={-14} r={8} fill={COLORS.success} />
          <Check x={29} y={-19} width={10} height={10} color="#fff" strokeWidth={3} />
        </g>
      )}
    </motion.g>
  );
}

export default function DiagramWithoutXRoad({ stage, stages, consumerId, providerId, onSelectComponent }) {
  const s = stage >= 0 ? stages[stage] : null;
  const isRes = s?.type === 'response';
  const accent = isRes ? COLORS.response : COLORS.request;
  const activeSet = new Set(s?.active ?? []);
  const activeLinks = new Set(s?.links ?? []);
  const showRoleHighlight = stage >= 0;

  const cg = GEOS[consumerId];
  const pg = GEOS[providerId];

  const resolveActive = (id) => {
    const [opcoId, kind] = id.split('-');
    if (opcoId === consumerId && activeSet.has(`c-${kind}`)) return true;
    if (opcoId === providerId && activeSet.has(`p-${kind}`)) return true;
    return false;
  };

  const anchors = {
    'c-is': { x: cg.byKind.is.cx, y: cg.byKind.is.cy },
    'c-auth': { x: cg.byKind.auth.cx, y: cg.byKind.auth.cy },
    'c-api': { x: cg.byKind.api.cx, y: cg.byKind.api.cy },
    'p-api': { x: pg.byKind.api.cx, y: pg.byKind.api.cy },
    'p-auth': { x: pg.byKind.auth.cx, y: pg.byKind.auth.cy },
    'p-is': { x: pg.byKind.is.cx, y: pg.byKind.is.cy },
  };

  const allPairs = [
    ['telkomsel', 'telkominfra'],
    ['telkomsel', 'mitratel'],
    ['telkominfra', 'mitratel'],
  ];

  const directPath = getP2PLine(consumerId, providerId);
  const cInternal = getInternalLink(consumerId, 'is', 'api');
  const pApiAuth = getInternalLink(providerId, 'api', 'auth');
  const pAuthIs = getInternalLink(providerId, 'auth', 'is');

  const bannerColor = s ? (s.final ? COLORS.success : accent) : '#cbd5e1';

  return (
    <div className="bg-white">
      <div className="border-b border-slate-100 bg-amber-50/70 px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Conventional Data Exchange — Without X-Road</h2>
            <p className="text-xs text-slate-600">
              &ldquo;How data exchange works when each organization establishes its own direct integration.&rdquo;
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-800">
            <AlertTriangle size={13} /> Point-to-Point · No Shared X-Road Layer
          </span>
        </div>
      </div>

      <svg viewBox="0 0 1280 715" className="h-auto max-h-[calc(100vh-240px)] w-full" role="img" aria-label="Conventional data exchange without X-Road">
        <defs>
          <marker id="arr-p2p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
          </marker>
        </defs>

        {/* HoldCo box without X-Road infrastructure */}
        <g>
          <rect x="360" y="18" width="560" height="86" rx="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="6 4" />
          <Building2 x="380" y="34" width={20} height={20} color="#475569" />
          <text x="410" y="48" fontSize="13.5" fontWeight="800" fill="#0f172a">
            HoldCo: {HOLDCO.name} (Head Company)
          </text>
          <text x="410" y="66" fontSize="11" fill="#64748b">
            No shared X-Road Central Server, Security Servers, Trust Services, or Governance Control Plane.
          </text>
          <text x="410" y="84" fontSize="10.5" fontWeight="600" fill="#b45309">
            Limited centralized transaction visibility; bilateral integrations managed separately per OpCo.
          </text>
        </g>

        {/* Faint dashed bilateral lines from HoldCo to OpCos */}
        <path d="M360,62 H226 V170" fill="none" stroke="#e2e8f0" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d="M920,62 H1054 V170" fill="none" stroke="#e2e8f0" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d="M640,104 V470" fill="none" stroke="#e2e8f0" strokeWidth="1.4" strokeDasharray="4 4" />

        {/* Status Banner in middle gap */}
        <foreignObject x="455" y="160" width="370" height="72">
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="flex h-full flex-col items-center justify-center rounded-xl border-2 bg-white px-3 text-center shadow-sm"
            style={{ borderColor: bannerColor }}
          >
            <div className="text-[10px] font-semibold tracking-wider text-slate-500">
              {s ? `STEP ${stage + 1} / ${stages.length} · ${s.stateId.toUpperCase()}` : 'CONVENTIONAL VIEW · READY'}
            </div>
            <div className="text-[12.5px] font-bold leading-tight" style={{ color: s ? bannerColor : '#475569' }}>
              {s ? s.label : `${OPCO_BY_ID[consumerId].name} → Direct API → ${OPCO_BY_ID[providerId].name}`}
            </div>
          </div>
        </foreignObject>

        {/* Point-to-point mesh connections between all OpCos */}
        {allPairs.map(([a, b]) => {
          const isSelectedPair = (a === consumerId && b === providerId) || (a === providerId && b === consumerId);
          const d = getP2PLine(a, b);
          return (
            <g key={`${a}-${b}`}>
              <path
                d={d}
                fill="none"
                stroke={isSelectedPair ? '#64748b' : '#cbd5e1'}
                strokeWidth={isSelectedPair ? 2.4 : 1.5}
                strokeDasharray={isSelectedPair ? undefined : '6 5'}
                markerStart="url(#arr-p2p)"
                markerEnd="url(#arr-p2p)"
              />
            </g>
          );
        })}

        {/* Label for active bilateral connection */}
        <g transform="translate(508, 282)">
          <rect width="264" height="34" rx="17" fill="#fffbeb" stroke="#fcd34d" />
          <text x="132" y="15" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">
            Direct Point-to-Point API Integration
          </text>
          <text x="132" y="27" textAnchor="middle" fontSize="9" fill="#b45309">
            Custom auth, schema &amp; local masking
          </text>
        </g>

        {/* Active animated links */}
        {activeLinks.has('c-internal') && (
          <path d={cInternal} fill="none" stroke={accent} strokeWidth="3.2" className={isRes ? 'flow-rev' : 'flow'} />
        )}
        {activeLinks.has('direct-p2p') && (
          <>
            <path d={directPath} fill="none" stroke={accent} strokeOpacity="0.2" strokeWidth="9" />
            <path d={directPath} fill="none" stroke={accent} strokeWidth="3.5" className={isRes ? 'flow-rev' : 'flow'} />
          </>
        )}
        {activeLinks.has('p-api-auth') && (
          <path d={pApiAuth} fill="none" stroke={accent} strokeWidth="3.2" className={isRes ? 'flow-rev' : 'flow'} />
        )}
        {activeLinks.has('p-auth-is') && (
          <path d={pAuthIs} fill="none" stroke={accent} strokeWidth="3.2" className={isRes ? 'flow-rev' : 'flow'} />
        )}

        {/* 3 OpCo Containers */}
        {OPCOS.map((opco) => {
          const geo = GEOS[opco.id];
          const { lay, nodes } = geo;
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
              ? 'REQUESTING OPCO'
              : showRoleHighlight && isProvider
                ? 'DATA-OWNING OPCO'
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
              />
              <text x={lay.x + 16} y={lay.y + 26} fontSize="15" fontWeight="800" fill="#0f172a">
                {opco.name}
              </text>
              <text x={lay.x + 16} y={lay.y + 42} fontSize="11" fill="#64748b">
                {opco.sub} · Auth: {opco.legacyAuth}
              </text>
              <text x={lay.x + 16} y={lay.y + 57} fontSize="10.5" fontFamily="monospace" fill="#0369a1">
                {opco.apiEndpoint}
              </text>

              <g transform={`translate(${lay.x + lay.w - 134}, ${lay.y + 12})`}>
                <rect width="120" height="22" rx="11" fill={badgeBg} />
                <text x="60" y="14.5" textAnchor="middle" fontSize="9" fontWeight="700" fill={badgeFg}>
                  {badgeText}
                </text>
              </g>

              {/* Internal links */}
              <path d={getInternalLink(opco.id, lay.order[0], lay.order[1])} fill="none" stroke="#94a3b8" strokeWidth="1.6" markerStart="url(#arr-p2p)" markerEnd="url(#arr-p2p)" />
              <path d={getInternalLink(opco.id, lay.order[1], lay.order[2])} fill="none" stroke="#94a3b8" strokeWidth="1.6" markerStart="url(#arr-p2p)" markerEnd="url(#arr-p2p)" />

              {nodes.map((n) => (
                <NodeCard key={n.id} n={n} active={resolveActive(n.id)} accent={accent} onClick={onSelectComponent} />
              ))}
            </g>
          );
        })}

        {/* Moving Packet */}
        <Packet s={s} anchors={anchors} />

        {/* Simulation Mode Watermark */}
        <text x="640" y="706" textAnchor="middle" fontSize="10.5" fontWeight="700" letterSpacing="1" fill="#b45309">
          SIMULATION MODE — DEMONSTRATION ONLY · MOCK TALENT DATA
        </text>
      </svg>
    </div>
  );
}
