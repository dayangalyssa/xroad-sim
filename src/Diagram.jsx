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
} from 'lucide-react';
import {
  COLORS,
  MEMBERS,
  MEMBER_GEOS,
  CONTROL_NODES,
  TRUST_NODES,
  buildMtlsPath,
  buildInternalLinkPath,
} from './data';

const ICONS = {
  ShieldCheck,
  Network,
  BadgeCheck,
  Search,
  Clock,
  Database,
  EyeOff,
  SlidersHorizontal,
};

function getConfigPath(memberId) {
  switch (memberId) {
    case 'telkom':
      return 'M490,132 V168 H348 V385';
    case 'telkominfra':
      return 'M490,132 V168 H533 V252';
    case 'mitratel':
      return 'M490,132 V168 H989 V252';
    case 'telkomsel':
      return 'M490,132 V168 H442 V594 H476';
    case 'infranexia':
      return 'M490,132 V168 H896 V594 H932';
    default:
      return '';
  }
}

function getMaskingPath(memberId) {
  switch (memberId) {
    case 'telkom':
      return 'M870,132 V175 H218 V385';
    case 'telkominfra':
      return 'M870,132 V175 H669 V252';
    case 'mitratel':
      return 'M870,132 V175 H1125 V252';
    case 'telkomsel':
      return 'M870,132 V175 H898 V474 H669 V556';
    case 'infranexia':
      return 'M870,132 V175 H904 V474 H1125 V556';
    default:
      return '';
  }
}

function getTrustPath(memberId, trustType) {
  const tx = trustType === 'ca' ? 567 : 680;
  switch (memberId) {
    case 'telkom':
      return `M348,461 V674 H${tx} V734`;
    case 'telkominfra':
      return `M533,328 V423 H448 V674 H${tx} V734`;
    case 'telkomsel':
      return `M533,632 V674 H${tx} V734`;
    case 'mitratel':
      return `M989,328 V423 H902 V674 H${tx} V734`;
    case 'infranexia':
      return `M989,632 V674 H${tx} V734`;
    default:
      return '';
  }
}

function groupColor(group) {
  if (group === 'core') return COLORS.core;
  if (group === 'trust') return COLORS.trust;
  if (group === 'layer') return COLORS.layer;
  return COLORS.member;
}

function groupIdleBg(group) {
  if (group === 'core') return '#eff6ff';
  if (group === 'trust') return '#f5f3ff';
  if (group === 'layer') return '#fff7ed';
  return '#ffffff';
}

function groupIdleStroke(group) {
  if (group === 'core') return '#93c5fd';
  if (group === 'trust') return '#c4b5fd';
  if (group === 'layer') return '#fdba74';
  return '#cbd5e1';
}

function NodeBox({ n, mode, accent, compact = false }) {
  const Icon = ICONS[n.icon] ?? ShieldCheck;
  const base = groupColor(n.group);
  const on = mode === 'active';
  const sec = mode === 'secondary';
  const color = on && n.group === 'member' ? accent : sec ? base : base;
  const cx = n.x + n.w / 2;

  return (
    <g style={{ filter: on ? `drop-shadow(0 0 9px ${accent}66)` : 'none', transition: 'filter .3s' }}>
      {on && (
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
          animate={{ opacity: [0.65, 0], scale: [1, 1.1] }}
          transition={{ duration: 1.35, repeat: Infinity }}
        />
      )}
      <rect
        x={n.x}
        y={n.y}
        width={n.w}
        height={n.h}
        rx={10}
        fill={on ? `${accent}16` : sec ? `${base}14` : groupIdleBg(n.group)}
        stroke={on ? accent : sec ? base : groupIdleStroke(n.group)}
        strokeWidth={on ? 2.5 : sec ? 2 : 1.5}
        strokeDasharray={sec ? '5 3' : undefined}
      />
      <Icon
        x={cx - (compact ? 7 : 8)}
        y={n.y + (compact ? 6 : 8)}
        width={compact ? 14 : 17}
        height={compact ? 14 : 17}
        color={on ? accent : sec ? base : base}
        strokeWidth={2}
      />
      <text x={cx} y={n.y + (compact ? 32 : 41)} textAnchor="middle" fontSize={compact ? 9.5 : 12} fill="#475569">
        {n.lines[0]}
      </text>
      <text x={cx} y={n.y + (compact ? 45 : 56)} textAnchor="middle" fontSize={compact ? 9.5 : 12.5} fontWeight="700" fill="#0f172a">
        {n.lines[1]}
      </text>
    </g>
  );
}

function MemberContainer({ member, role, activeNodes, accent, onSelectRole }) {
  const geo = MEMBER_GEOS[member.id];
  const { x, y, w, h } = member.layout;
  const isHoldco = member.roleType === 'HoldCo';
  const isConsumer = role === 'consumer';
  const isProvider = role === 'provider';

  const border = isConsumer
    ? COLORS.request
    : isProvider
      ? COLORS.response
      : isHoldco
        ? '#0f766e'
        : '#94a3b8';

  const fill = isConsumer
    ? '#eff6ff88'
    : isProvider
      ? '#f5f3ff88'
      : isHoldco
        ? '#f0fdfa99'
        : '#f8fafc';

  const roleBadge = isConsumer
    ? { text: 'ACTIVE CONSUMER', bg: COLORS.request, fg: '#ffffff' }
    : isProvider
      ? { text: 'ACTIVE PROVIDER', bg: COLORS.response, fg: '#ffffff' }
      : { text: 'Provider & Consumer', bg: '#e2e8f0', fg: '#334155' };

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={14}
        fill={fill}
        stroke={border}
        strokeWidth={isConsumer || isProvider ? 2.2 : 1.5}
        strokeDasharray={!isConsumer && !isProvider ? '7 5' : undefined}
      />

      <text x={x + 14} y={y + 24} fontSize="15" fontWeight="800" fill={isHoldco ? '#0f766e' : '#0f172a'}>
        {member.name}
      </text>
      <text x={x + 14} y={y + 40} fontSize="11.5" fill="#64748b">
        {member.sub} · {member.ssCode}
      </text>

      {/* Capability / active role pill */}
      <g
        transform={`translate(${x + w - 134}, ${y + 11})`}
        onClick={() => onSelectRole?.(member.id)}
        style={{ cursor: onSelectRole ? 'pointer' : 'default' }}
      >
        <rect width="122" height="22" rx="11" fill={roleBadge.bg} />
        <text x="61" y="14.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={roleBadge.fg}>
          {roleBadge.text}
        </text>
      </g>

      {/* Secondary capability tag when acting as Consumer or Provider */}
      {(isConsumer || isProvider) && (
        <text x={x + w - 14} y={y + 44} textAnchor="end" fontSize="9" fontWeight="600" fill="#64748b">
          Also capable: {isConsumer ? 'Provider' : 'Consumer'}
        </text>
      )}

      {/* Internal member links (SS <-> DML <-> Core IS) */}
      {geo.internalLinks.map((lnk) => (
        <path
          key={lnk.id}
          d={lnk.d}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.8"
          markerStart="url(#arr)"
          markerEnd="url(#arr)"
        />
      ))}

      {/* Internal nodes */}
      {geo.slots.map((slot) => (
        <NodeBox
          key={slot.id}
          n={slot}
          accent={accent}
          mode={activeNodes.has(slot.id) ? 'active' : 'idle'}
        />
      ))}
    </g>
  );
}

function StepCallout({ s, stage, accent }) {
  const x = 24;
  const y = 514;
  const w = 396;
  const h = 34 + s.acts.length * 19 + 12;
  const col = s.final ? COLORS.success : accent;

  return (
    <motion.g key={stage} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#ffffff" stroke={col} strokeWidth={1.8} />
      <text x={x + 14} y={y + 22} fontSize="12" fontWeight="800" fill={col}>
        {s.card.title}
      </text>
      {s.acts.map((a, i) => (
        <motion.text
          key={a}
          x={x + 14}
          y={y + 44 + i * 19}
          fontSize="11"
          fill="#334155"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.18 * i + 0.1 }}
        >
          ✓ {a}
        </motion.text>
      ))}
    </motion.g>
  );
}

function Packet({ s, anchors }) {
  const type = s?.type ?? 'request';
  const t = anchors[s?.at ?? 'c-is'] ?? anchors['c-is'];
  const visible = !!s;
  const d = visible ? 1.3 : 0;
  const processing = !!s?.card && !s?.final;
  const col = type === 'request' ? COLORS.request : COLORS.response;

  return (
    <motion.g
      initial={false}
      style={{ pointerEvents: 'none' }}
      animate={{ x: t.x, y: t.y, opacity: visible ? 1 : 0 }}
      transition={{ x: { duration: d, ease: 'easeInOut' }, y: { duration: d, ease: 'easeInOut' }, opacity: { duration: 0.25 } }}
    >
      <motion.g
        key={type}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        {processing && (
          <motion.circle
            r={24}
            fill="none"
            stroke={col}
            strokeWidth={2}
            strokeDasharray="6 6"
            style={{ originX: 0.5, originY: 0.5 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
        )}
        <rect x={-17} y={-13} width={34} height={26} rx={4} fill={col} stroke="#fff" strokeWidth={2} />
        <path d="M7,-13 L17,-3 L7,-3 Z" fill="#fff" opacity=".6" />
        <text x={-2} y={5} textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">
          {type === 'request' ? 'REQ' : 'RES'}
        </text>
        {s?.tunnel && (
          <g>
            <circle cx={16} cy={-13} r={8} fill="#fff" stroke={col} />
            <Lock x={11} y={-18} width={10} height={10} color={col} strokeWidth={2.5} />
          </g>
        )}
        {s?.final && (
          <g>
            <circle cx={16} cy={-13} r={8} fill={COLORS.success} />
            <Check x={11} y={-18} width={10} height={10} color="#fff" strokeWidth={3} />
          </g>
        )}
      </motion.g>
    </motion.g>
  );
}

export default function Diagram({ stage, stages, consumerId, providerId, onMemberClick }) {
  const s = stage >= 0 ? stages[stage] : null;
  const isRes = s?.type === 'response';
  const accent = isRes ? COLORS.response : COLORS.request;
  const bannerColor = s ? (s.final ? COLORS.success : accent) : '#cbd5e1';

  const cg = MEMBER_GEOS[consumerId];
  const pg = MEMBER_GEOS[providerId];

  const resolveSymbolicNode = (sym) => {
    if (sym === 'c-is') return cg.byKind.is.id;
    if (sym === 'c-dml') return cg.byKind.dml.id;
    if (sym === 'c-ss') return cg.byKind.ss.id;
    if (sym === 'p-is') return pg.byKind.is.id;
    if (sym === 'p-dml') return pg.byKind.dml.id;
    if (sym === 'p-ss') return pg.byKind.ss.id;
    return sym;
  };

  const activeNodes = new Set((s?.active ?? []).map(resolveSymbolicNode));
  const secNodes = new Set((s?.secondary ?? []).map(resolveSymbolicNode));

  const anchors = {
    'c-is': { x: cg.byKind.is.cx, y: cg.byKind.is.cy },
    'c-dml': { x: cg.byKind.dml.cx, y: cg.byKind.dml.cy },
    'c-ss': { x: cg.byKind.ss.cx, y: cg.byKind.ss.cy },
    'p-ss': { x: pg.byKind.ss.cx, y: pg.byKind.ss.cy },
    'p-dml': { x: pg.byKind.dml.cx, y: pg.byKind.dml.cy },
    'p-is': { x: pg.byKind.is.cx, y: pg.byKind.is.cy },
  };

  const activeLinkPaths = [];
  for (const l of s?.links ?? []) {
    if (l === 'c-is-dml') activeLinkPaths.push({ id: l, d: buildInternalLinkPath(consumerId, 'is', 'dml') });
    if (l === 'c-dml-ss') activeLinkPaths.push({ id: l, d: buildInternalLinkPath(consumerId, 'dml', 'ss') });
    if (l === 'p-ss-dml') activeLinkPaths.push({ id: l, d: buildInternalLinkPath(providerId, 'ss', 'dml') });
    if (l === 'p-dml-is') activeLinkPaths.push({ id: l, d: buildInternalLinkPath(providerId, 'dml', 'is') });
    if (l === 'mtls') activeLinkPaths.push({ id: l, d: buildMtlsPath(consumerId, providerId) });
  }

  const activeAuxPaths = [];
  for (const a of s?.aux ?? []) {
    if (a === 'cfg-c') activeAuxPaths.push({ id: a, d: getConfigPath(consumerId), col: COLORS.core });
    if (a === 'cfg-p') activeAuxPaths.push({ id: a, d: getConfigPath(providerId), col: COLORS.core });
    if (a === 'mask-policy') activeAuxPaths.push({ id: a, d: getMaskingPath(providerId), col: COLORS.layer });
    if (a === 'trust-ca') activeAuxPaths.push({ id: a, d: getTrustPath(providerId, 'ca'), col: COLORS.trust });
    if (a === 'trust-ocsp') activeAuxPaths.push({ id: a, d: getTrustPath(providerId, 'ocsp'), col: COLORS.trust });
  }

  return (
    <div className="flex justify-center bg-white">
      <svg
        viewBox="0 0 1360 820"
        className="h-auto max-h-[calc(100vh-210px)] w-full"
        role="img"
        aria-label="Telkom Group X-Road architecture diagram"
      >
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
          </marker>
          <marker id="arr-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={COLORS.layer} />
          </marker>
        </defs>

        {/* Legend (top-left) */}
        <g transform="translate(24, 18)">
          <rect width="308" height="128" rx="12" fill="#ffffff" stroke="#e2e8f0" />
          <text x="14" y="22" fontSize="11" fontWeight="800" fill="#0f172a">
            Telkom Group X-Road Legend
          </text>
          {[
            ['X-Road Standard Component', '#eff6ff', '#93c5fd', false],
            ['Additional Layer (Masking / Gov)', '#fff7ed', '#fdba74', false],
            ['Trust Services (CA / OCSP / TSA)', '#f5f3ff', '#c4b5fd', false],
            ['Member (All = Provider & Consumer)', '#f8fafc', '#94a3b8', true],
          ].map(([label, fill, st, dashed], i) => (
            <g key={label}>
              <rect
                x="14"
                y={33 + i * 22}
                width="16"
                height="13"
                rx="3"
                fill={fill}
                stroke={st}
                strokeDasharray={dashed ? '3 2' : undefined}
              />
              <text x="38" y={43 + i * 22} fontSize="10.5" fill="#334155">
                {label}
              </text>
            </g>
          ))}
        </g>

        {/* Control Plane Container (top-center) */}
        <g>
          <rect x="360" y="18" width="640" height="132" rx="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="8 5" />
          <rect x="448" y="6" width="464" height="24" rx="12" fill="#334155" />
          <text x="680" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
            Control Plane (Operated by Telkom Indonesia / HoldCo)
          </text>

          {/* Governance Portal -> Central Server link */}
          <path d="M765,99 H595" fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#arr)" />
          <text x="680" y="90" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
            Member Registry + ACL
          </text>

          {CONTROL_NODES.map((n) => (
            <NodeBox
              key={n.id}
              n={n}
              accent={accent}
              mode={activeNodes.has(n.id) ? 'active' : secNodes.has(n.id) ? 'secondary' : 'idle'}
            />
          ))}
        </g>

        {/* Status Banner (top-right) */}
        <foreignObject x="1028" y="18" width="308" height="82">
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="flex h-full flex-col items-center justify-center rounded-xl border-2 bg-white px-3 text-center shadow-sm"
            style={{ borderColor: bannerColor }}
          >
            <div className="text-[10px] font-semibold tracking-wider text-slate-500">
              {s ? `PHASE ${s.phase} / 7 · STEP ${stage + 1} / ${stages.length}` : 'READY · ALL MEMBERS BIDIRECTIONAL'}
            </div>
            <div className="text-[12.5px] font-bold leading-tight" style={{ color: s ? bannerColor : '#475569' }}>
              {s ? s.label : 'Pick Consumer & Provider, then REQUEST DATA'}
            </div>
          </div>
        </foreignObject>

        {/* Active Consumer -> Provider indicator pill */}
        <foreignObject x="1028" y="108" width="308" height="40">
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="flex h-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold text-slate-700"
          >
            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-700">{MEMBER_GEOS[consumerId].member.shortName}</span>
            <span className="text-slate-400">⇄</span>
            <span className="rounded bg-purple-100 px-1.5 py-0.5 text-purple-700">{MEMBER_GEOS[providerId].member.shortName}</span>
          </div>
        </foreignObject>

        {/* Subtle static Control Plane & Trust hints */}
        <path d="M490,132 V168 H348 V385" fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 4" />
        <path d="M490,168 H989 V252" fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 4" />
        <path d="M533,168 V252" fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x="415" y="162" fontSize="9.5" fill="#64748b">Global Configuration (Central Server)</text>

        <path d="M870,132 V175 H218 V385" fill="none" stroke="#fed7aa" strokeWidth="1.3" strokeDasharray="4 4" />
        <path d="M870,175 H1125 V252" fill="none" stroke="#fed7aa" strokeWidth="1.3" strokeDasharray="4 4" />
        <text x="955" y="169" fontSize="9.5" fill={COLORS.layer}>Masking Policy (Governance Portal)</text>

        {/* Shared mTLS Data Exchange Bus */}
        <line x1="404" y1="423" x2="989" y2="423" stroke="#94a3b8" strokeWidth="2.8" />
        {MEMBERS.map((m) => {
          const g = MEMBER_GEOS[m.id];
          return (
            <path
              key={`${m.id}-drop`}
              d={g.dropPath}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2.2"
              markerStart="url(#arr)"
            />
          );
        })}

        {/* Bus label */}
        <g transform="translate(538, 408)">
          <rect width="446" height="28" rx="14" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.2" />
          <text x="223" y="18" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e40af">
            Terenkripsi + Ditandatangani (mTLS) · Any-to-Any Member Bus
          </text>
        </g>

        {/* Trust Services (bottom-center) */}
        <g>
          <rect x="498" y="692" width="364" height="108" rx="14" fill="#f5f3ff" stroke="#c4b5fd" strokeWidth="1.5" />
          <text x="514" y="715" fontSize="13" fontWeight="800" fill="#5b21b6">
            Trust Services
          </text>
          <text x="615" y="715" fontSize="10.5" fill="#64748b">
            CA · OCSP · Time-stamping (Identity Validation)
          </text>
          {TRUST_NODES.map((n) => (
            <NodeBox
              key={n.id}
              n={n}
              accent={accent}
              compact
              mode={activeNodes.has(n.id) ? 'active' : secNodes.has(n.id) ? 'secondary' : 'idle'}
            />
          ))}
        </g>

        {/* Subtle static Trust lines */}
        <path d="M533,632 V674 H567 V692" fill="none" stroke="#ddd6fe" strokeWidth="1.3" strokeDasharray="4 4" />
        <path d="M989,632 V674 H680 V692" fill="none" stroke="#ddd6fe" strokeWidth="1.3" strokeDasharray="4 4" />

        {/* 5 Member Containers (1 HoldCo + 4 OpCos) */}
        {MEMBERS.map((m) => (
          <MemberContainer
            key={m.id}
            member={m}
            role={m.id === consumerId ? 'consumer' : m.id === providerId ? 'provider' : null}
            activeNodes={activeNodes}
            accent={accent}
            onSelectRole={onMemberClick}
          />
        ))}

        {/* Active animated links */}
        {activeLinkPaths.map((l) => (
          <g key={l.id}>
            <path d={l.d} fill="none" stroke={accent} strokeOpacity=".22" strokeWidth="9" />
            <path
              d={l.d}
              fill="none"
              stroke={accent}
              strokeWidth="3.2"
              className={isRes ? 'flow-rev' : 'flow'}
            />
          </g>
        ))}

        {/* Active auxiliary lines (Config / Masking Policy / Trust) */}
        {activeAuxPaths.map((a) => (
          <path
            key={a.id}
            d={a.d}
            fill="none"
            stroke={a.col}
            strokeWidth="2.2"
            className="flow"
          />
        ))}

        {/* mTLS Tunnel indicator badge */}
        <AnimatePresence>
          {s?.tunnel && (
            <motion.g key="tunnel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <rect
                x="566"
                y="364"
                width="390"
                height="32"
                rx="16"
                fill={isRes ? '#f5f3ff' : '#eff6ff'}
                stroke={accent}
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <Lock x="578" y="372" width="16" height="16" color={accent} />
              <Lock x="928" y="372" width="16" height="16" color={accent} />
              <text x="761" y="384" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={accent}>
                mTLS Mutual Authentication · {MEMBER_GEOS[consumerId].member.ssCode} ⇄ {MEMBER_GEOS[providerId].member.ssCode}
              </text>
            </motion.g>
          )}
        </AnimatePresence>

        {/* Active Step Callout Card (placed cleanly in bottom-left open space) */}
        {s?.card && <StepCallout s={s} stage={stage} accent={accent} />}

        {/* Moving Packet */}
        <Packet s={s} anchors={anchors} />

        <text x="218" y="808" textAnchor="middle" fontSize="10.5" fontWeight="700" letterSpacing="1" fill="#b45309">
          SIMULATION MODE · TELKOM GROUP X-ROAD
        </text>
      </svg>
    </div>
  );
}
