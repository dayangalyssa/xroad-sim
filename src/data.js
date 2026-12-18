export const COLORS = {
  request: '#2563eb',
  response: '#7c3aed',
  core: '#1d4ed8', // Blue for X-Road Core
  trust: '#475569', // Grey for Trust Services
  masking: '#ea580c', // Orange for Data Masking Layer
  governance: '#7c3aed', // Purple for Proposed Governance Layer
  holdco: '#0f766e',
  consumer: '#2563eb',
  provider: '#059669',
  danger: '#dc2626',
  slate: '#334155',
};

export const HOLDCO = {
  id: 'telkom',
  name: 'Telkom Indonesia',
  roleType: 'HoldCo',
  memberClass: 'COM',
  memberCode: 'TLKM-HOLDCO',
  xRoadInstance: 'TELKOM-GROUP',
  sub: 'Head Company · Governance & X-Road Operator',
};

export const OPCOS = [
  {
    id: 'telkomsel',
    name: 'Telkomsel',
    shortName: 'Telkomsel',
    roleType: 'OpCo',
    sub: 'OpCo 1 · Mobile & Digital',
    xRoadInstance: 'TELKOM-GROUP',
    memberClass: 'COM',
    memberCode: 'OPCO-TSEL',
    subsystem: 'TalentMobilityPortal',
    ssId: 'SS2',
    ssLabel: 'Security Server (SS2)',
    certSerial: '0x4A:91:E2:TSEL-2026',
    apiEndpoint: 'https://api.telkomsel.local/hr/v1',
    legacyAuth: 'OAuth2 + Internal API Key',
  },
  {
    id: 'telkominfra',
    name: 'TelkomInfra',
    shortName: 'TelkomInfra',
    roleType: 'OpCo',
    sub: 'OpCo 2 · Infrastructure',
    xRoadInstance: 'TELKOM-GROUP',
    memberClass: 'COM',
    memberCode: 'OPCO-TIF',
    subsystem: 'HRCoreSystem',
    ssId: 'SS3',
    ssLabel: 'Security Server (SS3)',
    certSerial: '0x7C:38:B4:TIF-2026',
    apiEndpoint: 'https://hr-gw.telkominfra.local/talent',
    legacyAuth: 'Mutual API Token + IP Whitelist',
  },
  {
    id: 'mitratel',
    name: 'Mitratel',
    shortName: 'Mitratel',
    roleType: 'OpCo',
    sub: 'OpCo 3 · Tower & Infra',
    xRoadInstance: 'TELKOM-GROUP',
    memberClass: 'COM',
    memberCode: 'OPCO-MTEL',
    subsystem: 'PeopleAnalyticsIS',
    ssId: 'SS4',
    ssLabel: 'Security Server (SS4)',
    certSerial: '0x9F:12:D8:MTEL-2026',
    apiEndpoint: 'https://gateway.mitratel.local/v2/people',
    legacyAuth: 'Basic Auth over VPN + Custom Header',
  },
];

export const OPCO_BY_ID = Object.fromEntries(OPCOS.map((o) => [o.id, o]));

export const REGISTERED_MEMBERS = [
  {
    name: HOLDCO.name,
    type: 'HoldCo (Operator)',
    memberClass: HOLDCO.memberClass,
    memberCode: HOLDCO.memberCode,
    roles: 'Governance & Central Services',
    status: 'ACTIVE',
  },
  ...OPCOS.map((o) => ({
    name: o.name,
    type: 'OpCo Member',
    memberClass: o.memberClass,
    memberCode: o.memberCode,
    roles: 'Provider & Consumer',
    status: 'ACTIVE',
  })),
];

export const SERVICES = [
  {
    code: 'searchEligibleTalent',
    label: 'searchEligibleTalent',
    domain: 'Human Resources / Talent',
    purpose: 'Internal Talent Mobility',
    description: 'Search eligible cross-OpCo talent profiles with pseudonymized IDs and masked PII.',
    requestedFields: [
      'Employee ID / pseudonymous identifier',
      'Skills and competencies',
      'Educational background',
      'Employment history & career path',
      'Relevant certifications & eligibility status',
    ],
  },
  {
    code: 'getEducationHistory',
    label: 'getEducationHistory',
    domain: 'Human Resources / Credentials',
    purpose: 'Internal Talent Mobility',
    description: 'Retrieve verified academic degrees and certifications for shortlisted internal candidates.',
    requestedFields: ['Pseudonymous Employee ID', 'Degree & University', 'Certifications', 'Eligibility Status'],
  },
  {
    code: 'getCareerPath',
    label: 'getCareerPath',
    domain: 'Human Resources / Career',
    purpose: 'Workforce Planning',
    description: 'Retrieve role progression and technical competency track without personal contact details.',
    requestedFields: ['Pseudonymous Employee ID', 'Role Progression', 'Core Skills', 'Eligibility Status'],
  },
];

export const SERVICE_BY_CODE = Object.fromEntries(SERVICES.map((s) => [s.code, s]));

export const TALENT_RECORD_RAW = {
  employee_id: 'TSEL-2024-001',
  name: 'Andi Pratama',
  email: 'andi.pratama@example.com',
  education: 'Master of Computer Science',
  university: 'Universitas Indonesia',
  career_history: ['Data Analyst', 'Senior Data Analyst', 'AI Specialist'],
  skills: ['Python', 'Machine Learning', 'Data Engineering'],
};

export const TALENT_RECORD_MASKED = {
  employee_id: 'EMP-001',
  name: '[MASKED]',
  email: '[MASKED]',
  education: 'Master of Computer Science',
  university: 'Universitas Indonesia',
  career_history: ['Data Analyst', 'Senior Data Analyst', 'AI Specialist'],
  skills: ['Python', 'Machine Learning', 'Data Engineering'],
};

export function buildFinalResponsePayload(providerName, serviceCode) {
  return {
    request_id: 'TALENT-REQ-001',
    provider: providerName,
    service: serviceCode,
    results: [
      {
        employee_id: 'EMP-001',
        name: '[MASKED]',
        education: 'Master of Computer Science',
        career_path: ['Data Analyst', 'Senior Data Analyst', 'AI Specialist'],
        skills: ['Python', 'Machine Learning', 'Data Engineering'],
        eligibility: 'Potential Candidate',
      },
    ],
    status: 'SUCCESS',
  };
}

export const CONVENTIONAL_CHALLENGES = [
  {
    id: 1,
    title: 'Point-to-point integration dependencies',
    detail: 'Each OpCo pair builds and maintains dedicated bilateral API connectors.',
  },
  {
    id: 2,
    title: 'Different authentication and authorization mechanisms',
    detail: 'OAuth2, custom tokens, IP allowlists, and VPN credentials vary per system.',
  },
  {
    id: 3,
    title: 'Different API standards and data formats',
    detail: 'Request/response schemas and versioning differ across each OpCo API.',
  },
  {
    id: 4,
    title: 'Inconsistent access policies',
    detail: 'Purpose limitations and HR permissions are configured separately in each target system.',
  },
  {
    id: 5,
    title: 'Different data masking implementations',
    detail: 'PII redaction depends on whether and how each local endpoint implements filtering.',
  },
  {
    id: 6,
    title: 'Limited centralized transaction visibility',
    detail: 'HoldCo lacks a unified view of cross-OpCo exchange policies and audit trails.',
  },
  {
    id: 7,
    title: 'More complex integration management as members grow',
    detail: 'Adding new OpCos or services multiplies bilateral configuration and credential overhead.',
  },
];

export const COMPARISON_ROWS = [
  ['Integration', 'Point-to-point', 'X-Road-based'],
  ['Identity', 'Organization-specific', 'Certificate-based trust'],
  ['Secure communication', 'Depends on implementation', 'mTLS between Security Servers'],
  ['Service metadata', 'Independently managed', 'Centralized X-Road configuration'],
  ['Governance', 'Independently managed', 'Proposed HoldCo governance layer'],
  ['Data masking', 'Independently implemented', 'Proposed shared policy approach'],
  ['Logging', 'Organization-specific', 'Security Server transaction logging'],
];

export const SECURITY_MECHANISMS = [
  {
    name: 'Certificate-Based Authentication',
    layer: 'X-Road Core + Trust Services (CA)',
    scope: 'Identity of Security Server & Member',
    summary: 'Proves that a Security Server genuinely represents a registered Telkom Group organization via CA-issued certificates.',
  },
  {
    name: 'Certificate Status Validation',
    layer: 'Trust Services (OCSP Responder)',
    scope: 'Certificate Validity',
    summary: 'Checks whether a certificate is currently GOOD, REVOKED, or UNKNOWN (typically via cached/stapled OCSP data, not necessarily per-request live queries).',
  },
  {
    name: 'Mutual TLS (mTLS)',
    layer: 'Security Server ↔ Security Server',
    scope: 'Data in Transit',
    summary: 'Encrypts the communication channel while packets travel between Security Servers. It protects the session, not permanent storage of the payload.',
  },
  {
    name: 'Digital Signatures & Timestamping',
    layer: 'Security Server + TSA',
    scope: 'Message Integrity & Non-Repudiation',
    summary: 'Signs SOAP messages at the Security Server and batches hashes with TSA timestamps so exchanges can be verified later.',
  },
  {
    name: 'Service-Level Authorization (ACL)',
    layer: 'Security Server + Proposed HoldCo Governance Layer',
    scope: 'Who Can Call What & Purpose',
    summary: 'Enforces whether Consumer (e.g., Telkomsel) is permitted to invoke searchEligibleTalent on Provider (e.g., TelkomInfra) for Internal Talent Mobility.',
  },
  {
    name: 'Data Masking & Pseudonymization',
    layer: 'Proposed Telkom Group Data Masking Layer',
    scope: 'Payload Content Protection',
    summary: 'Replaces or redacts sensitive attributes (name, email -> [MASKED]; employee_id -> EMP-001) per policy. Masking is not encryption, and pseudonymization is not anonymization.',
  },
  {
    name: 'Transaction Logging',
    layer: 'Security Server Message Log',
    scope: 'Audit Evidence',
    summary: 'Each Security Server records signed requests and responses locally for auditability and traceability.',
  },
];

export function buildPayloads(consumerId, providerId, serviceCode, aclAllowed) {
  const c = OPCO_BY_ID[consumerId];
  const p = OPCO_BY_ID[providerId];
  const svc = SERVICE_BY_CODE[serviceCode] ?? SERVICES[0];

  const requestXml = `<?xml version="1.0" encoding="UTF-8"?>
<SOAP-ENV:Envelope
    xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/"
    xmlns:id="http://x-road.eu/xsd/identifiers"
    xmlns:xrd="http://x-road.eu/xsd/xroad.xsd">

    <SOAP-ENV:Header>
        <xrd:client id:objectType="SUBSYSTEM">
            <id:xRoadInstance>${c.xRoadInstance}</id:xRoadInstance>
            <id:memberClass>${c.memberClass}</id:memberClass>
            <id:memberCode>${c.memberCode}</id:memberCode>
            <id:subsystemCode>${c.subsystem}</id:subsystemCode>
        </xrd:client>

        <xrd:service id:objectType="SERVICE">
            <id:xRoadInstance>${p.xRoadInstance}</id:xRoadInstance>
            <id:memberClass>${p.memberClass}</id:memberClass>
            <id:memberCode>${p.memberCode}</id:memberCode>
            <id:subsystemCode>${p.subsystem}</id:subsystemCode>
            <id:serviceCode>${svc.code}</id:serviceCode>
            <id:serviceVersion>v1</id:serviceVersion>
        </xrd:service>

        <xrd:id>TALENT-REQ-001</xrd:id>
        <xrd:protocolVersion>4.0</xrd:protocolVersion>
    </SOAP-ENV:Header>

    <SOAP-ENV:Body>
        <tkg:${svc.code} xmlns:tkg="http://xroad.telkom.co.id/hr">
            <tkg:purpose>${svc.purpose}</tkg:purpose>
            <tkg:eligibilityFilter>Potential Candidate</tkg:eligibilityFilter>
            <tkg:requestedAttributes>skills,education,career_path,certifications</tkg:requestedAttributes>
        </tkg:${svc.code}>
    </SOAP-ENV:Body>
</SOAP-ENV:Envelope>`;

  const responseXml = `<?xml version="1.0" encoding="UTF-8"?>
<SOAP-ENV:Envelope
    xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/"
    xmlns:tkg="http://xroad.telkom.co.id/hr">

    <SOAP-ENV:Body>
        <tkg:${svc.code}Response>
            <tkg:requestId>TALENT-REQ-001</tkg:requestId>
            <tkg:provider>${p.name}</tkg:provider>
            <tkg:maskingPolicyApplied>HOLDCO-HR-TALENT-MOBILITY-V1</tkg:maskingPolicyApplied>
            <tkg:candidate>
                <tkg:employee_id>${TALENT_RECORD_MASKED.employee_id}</tkg:employee_id>
                <tkg:name>${TALENT_RECORD_MASKED.name}</tkg:name>
                <tkg:email>${TALENT_RECORD_MASKED.email}</tkg:email>
                <tkg:education>${TALENT_RECORD_MASKED.education}</tkg:education>
                <tkg:university>${TALENT_RECORD_MASKED.university}</tkg:university>
                <tkg:eligibility>Potential Candidate</tkg:eligibility>
            </tkg:candidate>
        </tkg:${svc.code}Response>
    </SOAP-ENV:Body>
</SOAP-ENV:Envelope>`;

  const aclPolicy = {
    consumer: c.name,
    provider: p.name,
    service: svc.code,
    purpose: svc.purpose,
    access: aclAllowed ? 'ALLOWED' : 'DENIED',
  };

  const finalResponse = buildFinalResponsePayload(p.name, svc.code);

  const configRows = [
    ['Consumer OpCo', `${c.name} (${c.memberCode}/${c.subsystem})`],
    ['Provider OpCo', `${p.name} (${p.memberCode}/${p.subsystem})`],
    ['Requested Service', `${svc.code} (${svc.domain})`],
    ['Business Purpose', svc.purpose],
    ['Governance ACL', aclAllowed ? 'ALLOWED (Telkom Indonesia Policy)' : 'DENIED (Blocked at Governance Check)'],
    ['Data Masking', 'Proposed Layer · Mask name/email, pseudonymize employee_id'],
  ];

  return {
    requestXml,
    responseXml,
    aclPolicy,
    finalResponse,
    configRows,
  };
}

export function buildWithXRoadFlow(consumerId, providerId, serviceCode, aclAllowed) {
  const c = OPCO_BY_ID[consumerId];
  const p = OPCO_BY_ID[providerId];
  const svc = SERVICE_BY_CODE[serviceCode] ?? SERVICES[0];

  const baseStages = [
    {
      stateId: 'request_created',
      phase: 1,
      label: '1. Consumer IS Creates Talent Request',
      componentId: 'c-is',
      componentName: `${c.name} Core System / IS (${c.subsystem})`,
      operation: 'Construct X-Road SOAP/XML talent mobility request',
      type: 'request',
      at: 'c-is',
      active: ['c-is'],
      links: [],
      aux: [],
      secondary: [],
      packetTag: 'SOAP REQ',
      packetDesc: 'Plain SOAP request (unsigned)',
      beforeData: {
        action: 'HR Talent Search Triggered',
        requester: c.name,
        target_provider: p.name,
        purpose: svc.purpose,
      },
      afterData: {
        request_id: 'TALENT-REQ-001',
        xrd_client: `${c.xRoadInstance}/${c.memberClass}/${c.memberCode}/${c.subsystem}`,
        xrd_service: `${p.xRoadInstance}/${p.memberClass}/${p.memberCode}/${p.subsystem}/${svc.code}`,
        purpose: svc.purpose,
      },
      why: 'Standardizes cross-OpCo requests into a uniform X-Road message structure with explicit client and service identifiers.',
      dwell: 3400,
    },
    {
      stateId: 'consumer_security_processing',
      phase: 2,
      label: '2. Consumer Security Server Processing',
      componentId: 'c-ss',
      componentName: `${c.name} ${c.ssLabel}`,
      operation: 'Sign SOAP request & record message log (passes local DML egress)',
      type: 'request',
      at: 'c-ss',
      active: ['c-is', 'c-dml', 'c-ss'],
      links: ['c-is-dml', 'c-dml-ss'],
      aux: [],
      secondary: [],
      packetTag: 'SIGNED',
      packetDesc: 'Signed SOAP + Message Log',
      beforeData: {
        message: `Unsigned ${svc.code} SOAP request`,
        signature: 'None',
        logged: false,
      },
      afterData: {
        message: `Signed ${svc.code} SOAP request`,
        signature: `Signed by ${c.ssId} (${c.memberCode})`,
        logged: true,
        local_dml_note: 'Outbound request passed through local boundary',
      },
      why: 'Cryptographically binds the request to Telkomsel’s organization key and logs evidence before transmission.',
      dwell: 3400,
    },
    {
      stateId: 'identity_validation',
      phase: 2,
      label: '3. Identity & Certificate Validation',
      componentId: 'trust',
      componentName: `Trust Services (CA, OCSP) & Central Server`,
      operation: 'Verify member identity, CA trust chain & OCSP certificate status',
      type: 'request',
      at: 'c-ss',
      active: ['c-ss'],
      secondary: ['cs', 'ca', 'ocsp'],
      links: [],
      aux: ['cfg-c', 'trust-c-ca', 'trust-c-ocsp'],
      packetTag: 'ID OK',
      packetDesc: 'Cert Status: GOOD',
      beforeData: {
        member: `${c.xRoadInstance}/${c.memberClass}/${c.memberCode}`,
        cert_serial: c.certSerial,
        trust_verified: 'Pending',
      },
      afterData: {
        ca_trust_chain: 'VALID (Telkom Group CA)',
        ocsp_status: 'GOOD (cached/stapled validity info)',
        central_server_directory: 'Member & Security Server registered',
      },
      why: 'Distinguishes certificate identity trust (CA/OCSP) from service authorization. CA/OCSP never transport the SOAP payload.',
      dwell: 3800,
    },
    {
      stateId: 'governance_check',
      phase: 3,
      label: aclAllowed ? '4. HoldCo Governance & ACL Check (Allowed)' : '4. HoldCo Governance & ACL Check (DENIED)',
      componentId: 'gp',
      componentName: 'Telkom Indonesia Governance Portal (Proposed Layer)',
      operation: aclAllowed
        ? 'Evaluate Member Registry, Service Registry & Purpose-based ACL'
        : 'Access Denied — Consumer lacks permission for requested purpose/service',
      type: aclAllowed ? 'request' : 'error',
      denied: !aclAllowed,
      at: 'c-ss',
      active: ['gp', 'cs'],
      secondary: ['c-ss'],
      links: ['gp-cs'],
      aux: ['gov-c'],
      packetTag: aclAllowed ? 'ACL OK' : 'DENIED',
      packetDesc: aclAllowed ? 'ACL: ALLOWED' : 'ACL: DENIED',
      beforeData: {
        consumer: c.name,
        provider: p.name,
        service: svc.code,
        purpose: svc.purpose,
        policy_evaluation: 'Pending',
      },
      afterData: {
        member_registered: true,
        service_registered: true,
        access: aclAllowed ? 'ALLOWED' : 'DENIED',
        enforcing_layer: 'Proposed Telkom Indonesia Governance Portal',
      },
      why: 'Shows how HoldCo’s proposed Governance Portal manages member registries, service catalogs, and purpose-aware ACL policies.',
      dwell: 3800,
    },
  ];

  if (!aclAllowed) {
    baseStages.push({
      stateId: 'denied',
      phase: 3,
      label: 'TRANSACTION STOPPED — ACCESS DENIED',
      componentId: 'gp',
      componentName: 'Telkom Indonesia Governance Portal + Consumer SS',
      operation: 'Transaction blocked by Governance ACL policy',
      type: 'error',
      denied: true,
      final: true,
      at: 'c-ss',
      active: ['gp', 'c-ss'],
      secondary: [],
      links: [],
      aux: ['gov-c'],
      packetTag: 'BLOCKED',
      packetDesc: 'HTTP 403 / X-Road AccessDenied',
      beforeData: {
        consumer: c.name,
        provider: p.name,
        service: svc.code,
      },
      afterData: {
        status: 'ACCESS_DENIED',
        reason: `Policy denies ${c.name} calling ${svc.code} on ${p.name} for "${svc.purpose}"`,
        payload_delivered: null,
      },
      why: 'Prevents unauthorized cross-OpCo HR data access before any mTLS data transfer or Core DB query occurs.',
      dwell: 3600,
    });
    return baseStages;
  }

  return [
    ...baseStages,
    {
      stateId: 'mtls_handshake',
      phase: 4,
      label: '5. Mutual TLS (mTLS) Handshake',
      componentId: 'mtls',
      componentName: `${c.ssId} (${c.name}) ⇄ ${p.ssId} (${p.name})`,
      operation: 'Mutual certificate exchange & TLS channel lock',
      type: 'request',
      at: 'c-ss',
      active: ['c-ss', 'p-ss'],
      secondary: ['ca', 'ocsp'],
      links: ['mtls'],
      aux: [],
      tunnel: true,
      handshake: true,
      packetTag: 'mTLS',
      packetDesc: 'mTLS HANDSHAKE SUCCESSFUL',
      beforeData: {
        channel_state: 'Unestablished TCP connection',
        ss2_cert: c.certSerial,
        ss3_cert: p.certSerial,
      },
      afterData: {
        channel_state: 'TLS Protected Channel (LOCKED)',
        mutual_auth: `${c.ssId} & ${p.ssId} mutually authenticated`,
        status: 'mTLS HANDSHAKE SUCCESSFUL',
      },
      why: 'Both Security Servers prove their identities to each other and lock the transport channel with encryption.',
      dwell: 3800,
    },
    {
      stateId: 'secure_transmission',
      phase: 4,
      label: '6. Encrypted Transmission Over mTLS',
      componentId: 'mtls',
      componentName: `TLS Protected Channel (${c.ssId} → ${p.ssId})`,
      operation: 'Transmit signed SOAP request inside locked mTLS tunnel',
      type: 'request',
      at: 'p-ss',
      active: ['c-ss', 'p-ss'],
      secondary: [],
      links: ['mtls'],
      aux: [],
      tunnel: true,
      packetTag: 'TLS REQ',
      packetDesc: 'Encrypted in transit (mTLS)',
      beforeData: {
        payload: `Signed SOAP request (${svc.code})`,
        transport: 'Leaving Consumer SS',
      },
      afterData: {
        payload: 'Encrypted inside TLS session',
        transport: `Delivered to ${p.ssId}`,
        note: 'TLS protects transit only, not permanent payload storage',
      },
      why: 'Protects request metadata and parameters from eavesdropping or tampering between OpCo networks.',
      dwell: 3200,
    },
    {
      stateId: 'provider_verification',
      phase: 5,
      label: '7. Provider SS Verification & Forwarding',
      componentId: 'p-ss',
      componentName: `${p.name} ${p.ssLabel}`,
      operation: 'Verify Consumer signature, certificate & ACL; forward to Core IS',
      type: 'request',
      at: 'p-ss',
      active: ['p-ss'],
      secondary: ['ca', 'ocsp', 'cs'],
      links: ['p-ss-dml', 'p-dml-is'],
      aux: ['trust-p-ca', 'trust-p-ocsp', 'cfg-p'],
      packetTag: 'VERIFIED',
      packetDesc: 'Signature & ACL Verified',
      beforeData: {
        incoming_tls_frame: `Signed request from ${c.memberCode}`,
        verified_by_provider: false,
      },
      afterData: {
        signature_valid: true,
        ocsp_valid: true,
        acl_authorized: true,
        forwarded_to: `${p.subsystem} (via DML boundary)`,
      },
      why: 'Provider independently verifies the request before allowing its internal HR system to execute the query.',
      dwell: 3600,
    },
    {
      stateId: 'provider_processing',
      phase: 5,
      label: '8. Provider Core IS Queries Talent DB',
      componentId: 'p-is',
      componentName: `${p.name} Core System / IS (${p.subsystem})`,
      operation: `Execute ${svc.code} & retrieve raw internal talent record`,
      type: 'response',
      at: 'p-is',
      active: ['p-is'],
      secondary: [],
      links: [],
      aux: [],
      packetTag: 'RAW PII',
      packetDesc: 'Unmasked internal record',
      beforeData: {
        query: svc.code,
        filter: 'eligibility = Potential Candidate',
      },
      afterData: TALENT_RECORD_RAW,
      why: 'Core HR databases store full employee attributes, including sensitive PII (name, email, internal employee ID).',
      dwell: 3800,
    },
    {
      stateId: 'data_masking',
      phase: 6,
      label: '9. Data Masking Layer Transforms Payload',
      componentId: 'p-dml',
      componentName: `${p.name} Data Masking Layer (Proposed Layer)`,
      operation: 'Apply HoldCo masking policy: mask PII & pseudonymize employee_id',
      type: 'response',
      at: 'p-dml',
      active: ['p-is', 'p-dml'],
      secondary: ['gp'],
      links: ['p-dml-is'],
      aux: ['gov-p-mask'],
      packetTag: 'MASKED',
      packetDesc: 'PII Masked + Pseudonymized',
      beforeData: TALENT_RECORD_RAW,
      afterData: TALENT_RECORD_MASKED,
      why: 'Minimizes exposed PII (masking is not encryption; pseudonymization is not anonymization) while keeping skills & career history intact for mobility.',
      dwell: 4400,
    },
    {
      stateId: 'response_signing',
      phase: 6,
      label: '10. Provider SS Signs Masked Response',
      componentId: 'p-ss',
      componentName: `${p.name} ${p.ssLabel}`,
      operation: 'Sign masked response, log transaction & prepare mTLS return',
      type: 'response',
      at: 'p-ss',
      active: ['p-dml', 'p-ss'],
      secondary: ['tsa'],
      links: ['p-ss-dml'],
      aux: [],
      packetTag: 'SIG RES',
      packetDesc: 'Masked & Signed Response',
      beforeData: TALENT_RECORD_MASKED,
      afterData: {
        ...buildFinalResponsePayload(p.name, svc.code),
        provider_signature: `Signed by ${p.ssId}`,
        logged: true,
      },
      why: 'Guarantees that the masked response genuinely originated from Provider and creates an audit log entry.',
      dwell: 3400,
    },
    {
      stateId: 'response_transmission',
      phase: 7,
      label: '11. Protected Response Return (mTLS)',
      componentId: 'mtls',
      componentName: `TLS Protected Channel (${p.ssId} → ${c.ssId})`,
      operation: 'Send signed, masked response back through locked mTLS tunnel',
      type: 'response',
      at: 'c-ss',
      active: ['p-ss', 'c-ss'],
      secondary: [],
      links: ['mtls'],
      aux: [],
      tunnel: true,
      packetTag: 'TLS RES',
      packetDesc: 'Encrypted in transit (mTLS)',
      beforeData: {
        response_payload: 'Signed & masked talent record',
        channel: 'Provider SS egress',
      },
      afterData: {
        response_payload: 'Protected by mTLS in transit',
        channel: `Arrived at ${c.ssId}`,
      },
      why: 'Protects the returning masked talent data against interception across inter-OpCo networks.',
      dwell: 3200,
    },
    {
      stateId: 'consumer_verification',
      phase: 7,
      label: '12. Consumer SS Verification & Delivery',
      componentId: 'c-ss',
      componentName: `${c.name} ${c.ssLabel} → ${c.subsystem}`,
      operation: 'Verify Provider signature, log response & deliver approved talent data',
      type: 'response',
      at: 'c-is',
      active: ['c-ss', 'c-dml', 'c-is'],
      secondary: [],
      links: ['c-dml-ss', 'c-is-dml'],
      aux: [],
      packetTag: 'APPROVED',
      packetDesc: 'Verified & Delivered',
      beforeData: {
        signed_mTLS_response: `From ${p.ssId}`,
        signature_checked: false,
      },
      afterData: {
        signature_checked: true,
        consumer_logged: true,
        delivered_payload: buildFinalResponsePayload(p.name, svc.code),
      },
      why: 'Confirms authenticity and integrity at the Consumer edge before updating the requesting HR portal.',
      dwell: 3400,
    },
    {
      stateId: 'completed',
      phase: 7,
      label: 'TALENT DATA EXCHANGE COMPLETED',
      componentId: 'c-is',
      componentName: `${c.name} Core System / IS (${c.subsystem})`,
      operation: 'Authorized, masked talent records displayed to HR mobility team',
      type: 'response',
      at: 'c-is',
      final: true,
      active: ['c-is'],
      secondary: [],
      links: [],
      aux: [],
      packetTag: 'SUCCESS',
      packetDesc: 'Approved Masked Data',
      beforeData: TALENT_RECORD_RAW,
      afterData: buildFinalResponsePayload(p.name, svc.code),
      why: 'Demonstrates end-to-end standardized, verified, governed, and data-minimized cross-OpCo talent sharing.',
      dwell: 3600,
    },
  ];
}

export function buildWithoutXRoadFlow(consumerId, providerId, serviceCode) {
  const c = OPCO_BY_ID[consumerId];
  const p = OPCO_BY_ID[providerId];
  const svc = SERVICE_BY_CODE[serviceCode] ?? SERVICES[0];

  return [
    {
      stateId: 'request_created',
      phase: 1,
      label: `1. ${c.name} Initiates Direct Request`,
      componentId: 'c-is',
      componentName: `${c.name} Core System / IS`,
      operation: 'Build custom REST/JSON payload for bilateral API endpoint',
      type: 'request',
      at: 'c-is',
      active: ['c-is', 'c-api'],
      links: ['c-internal'],
      packetTag: 'CUSTOM API',
      packetDesc: 'Custom REST Request',
      beforeData: {
        action: 'HR Talent Search',
        requester: c.name,
        target: p.name,
      },
      afterData: {
        endpoint: `${p.apiEndpoint}/${svc.code}`,
        auth_header: p.legacyAuth,
        schema: 'Custom bilateral JSON schema',
      },
      why: 'Without X-Road, the Consumer must adapt to each Provider’s bespoke endpoint path, schema, and auth format.',
      dwell: 3200,
    },
    {
      stateId: 'direct_api_transmission',
      phase: 2,
      label: '2. Direct Point-to-Point API Call',
      componentId: 'direct-link',
      componentName: `Direct Integration (${c.name} → ${p.name})`,
      operation: 'Send request across dedicated point-to-point API link',
      type: 'request',
      at: 'p-api',
      active: ['c-api', 'p-api'],
      links: ['direct-p2p'],
      packetTag: 'P2P API',
      packetDesc: 'Direct API Connection',
      beforeData: {
        transport: `${c.name} API Client`,
        standard: 'Point-to-point integration',
      },
      afterData: {
        transport: `Received at ${p.apiEndpoint}`,
        central_visibility: 'None (HoldCo has no shared registry/log)',
      },
      why: 'Security, TLS configuration, and schema contracts depend entirely on how this specific pair of OpCos built the link.',
      dwell: 3200,
    },
    {
      stateId: 'local_auth_check',
      phase: 3,
      label: '3. Local Authentication Check',
      componentId: 'p-auth',
      componentName: `${p.name} Local Auth & Access Control`,
      operation: `Validate organization-specific credentials (${p.legacyAuth})`,
      type: 'request',
      at: 'p-auth',
      active: ['p-api', 'p-auth'],
      links: ['p-api-auth'],
      packetTag: 'LOCAL AUTH',
      packetDesc: p.legacyAuth,
      beforeData: {
        credential: p.legacyAuth,
        trust_model: 'Local secret / bilateral token',
      },
      afterData: {
        authenticated: true,
        mechanism: p.legacyAuth,
        ca_ocsp_standardization: 'Not standardized across OpCos',
      },
      why: 'Every OpCo manages its own credential rotation, tokens, and allowlists independently.',
      dwell: 3400,
    },
    {
      stateId: 'local_acl_check',
      phase: 4,
      label: '4. Local Permission Check',
      componentId: 'p-auth',
      componentName: `${p.name} Local Access Policy`,
      operation: 'Check local permission configuration for requesting OpCo',
      type: 'request',
      at: 'p-auth',
      active: ['p-auth'],
      links: [],
      packetTag: 'LOCAL ACL',
      packetDesc: 'Local Rule Evaluated',
      beforeData: {
        requester: c.name,
        service: svc.code,
        policy_source: `Local config inside ${p.name}`,
      },
      afterData: {
        access: 'ALLOWED (local rule)',
        governance_consistency: 'May differ from other OpCos or HoldCo guidelines',
      },
      why: 'Without a shared governance portal, purpose checks and HR permissions can diverge across subsidiaries.',
      dwell: 3400,
    },
    {
      stateId: 'provider_processing',
      phase: 5,
      label: '5. Provider Retrieves Talent Records',
      componentId: 'p-is',
      componentName: `${p.name} Core Database / IS`,
      operation: `Query employee talent records for ${svc.code}`,
      type: 'response',
      at: 'p-is',
      active: ['p-auth', 'p-is'],
      links: ['p-auth-is'],
      packetTag: 'RAW DATA',
      packetDesc: 'Full DB Record',
      beforeData: {
        query: svc.code,
        target_db: `${p.name} HR DB`,
      },
      afterData: TALENT_RECORD_RAW,
      why: 'Retrieves matching employee records from the Provider’s internal HR database.',
      dwell: 3400,
    },
    {
      stateId: 'local_masking',
      phase: 6,
      label: '6. Ad-Hoc Local Filtering / Masking',
      componentId: 'p-api',
      componentName: `${p.name} Custom API Endpoint`,
      operation: 'Apply local filtering/masking rules (if configured by Provider)',
      type: 'response',
      at: 'p-api',
      active: ['p-is', 'p-api'],
      links: ['p-auth-is', 'p-api-auth'],
      packetTag: 'LOCAL MASK',
      packetDesc: 'Org-Specific Filtering',
      beforeData: TALENT_RECORD_RAW,
      afterData: {
        ...TALENT_RECORD_MASKED,
        masking_note: `Depends on ${p.name} custom endpoint logic (no shared HoldCo policy)`,
      },
      why: 'Each OpCo implements data minimization differently; one API might mask fields while another might omit or expose them.',
      dwell: 3800,
    },
    {
      stateId: 'response_transmission',
      phase: 7,
      label: '7. Direct Response Sent to Consumer',
      componentId: 'direct-link',
      componentName: `Direct Integration (${p.name} → ${c.name})`,
      operation: 'Return response payload over point-to-point connection',
      type: 'response',
      at: 'c-api',
      active: ['p-api', 'c-api'],
      links: ['direct-p2p'],
      packetTag: 'P2P RES',
      packetDesc: 'Direct API Response',
      beforeData: {
        payload: 'Locally filtered talent JSON',
        origin: p.apiEndpoint,
      },
      afterData: {
        payload: buildFinalResponsePayload(p.name, svc.code),
        non_repudiation: 'Depends on bilateral implementation',
      },
      why: 'Response returns directly without standardized X-Road Security Server message signing or uniform logs.',
      dwell: 3200,
    },
    {
      stateId: 'completed',
      phase: 7,
      label: 'DIRECT EXCHANGE COMPLETED',
      componentId: 'c-is',
      componentName: `${c.name} Core System / IS`,
      operation: 'Requesting OpCo receives talent response via direct integration',
      type: 'response',
      at: 'c-is',
      final: true,
      active: ['c-api', 'c-is'],
      links: ['c-internal'],
      packetTag: 'DONE',
      packetDesc: 'Direct Exchange Complete',
      beforeData: TALENT_RECORD_RAW,
      afterData: buildFinalResponsePayload(p.name, svc.code),
      why: 'Shows that direct integration works for one pair, but creates fragmented security, governance, and scaling challenges across Telkom Group.',
      dwell: 3400,
    },
  ];
}

export function getComponentDetails(componentKey, { viewMode, currentStage, consumerId, providerId, serviceCode, aclAllowed }) {
  const c = OPCO_BY_ID[consumerId];
  const p = OPCO_BY_ID[providerId];
  const svc = SERVICE_BY_CODE[serviceCode] ?? SERVICES[0];

  const catalog = {
    cs: {
      name: 'Central Server / Central Services',
      layer: 'X-Road Core Infrastructure (Blue)',
      role: 'Maintains the Telkom Group Member Registry, Service Registry metadata, and Global Configuration distributed to Security Servers.',
      entering: 'Member registrations, Security Server addresses, and service metadata.',
      operation: 'Publishes signed Global Configuration and directory updates (never proxies business payloads).',
      leaving: 'Synchronized configuration & member directory to SS2, SS3, and SS4.',
    },
    gp: {
      name: 'Governance Portal (Telkom Indonesia)',
      layer: 'Proposed Telkom Group Governance Layer (Purple · Not Native X-Road)',
      role: 'Provides HoldCo-level oversight for member onboarding, service catalog, purpose-based ACLs, data classification, masking policies, and compliance.',
      entering: currentStage?.stateId === 'governance_check' ? currentStage.beforeData : { consumer: c.name, provider: p.name, service: svc.code, purpose: svc.purpose },
      operation: 'Evaluates HR data-sharing rules, purpose restrictions, and defines which fields require masking.',
      leaving: aclAllowed ? 'ACL Approval + Masking Policy (HOLDCO-HR-TALENT-MOBILITY-V1)' : 'ACL Denial (Blocked Transaction)',
    },
    ca: {
      name: 'Certificate Authority (CA)',
      layer: 'Trust Services (Grey)',
      role: 'Issues and anchors cryptographic trust certificates for Telkom Group member organizations and Security Servers.',
      entering: `Security Server certificate (${c.certSerial} / ${p.certSerial})`,
      operation: 'Validates cryptographic trust chain against Telkom Group root/intermediate CA.',
      leaving: 'Certificate chain trust verification result.',
    },
    ocsp: {
      name: 'OCSP Responder',
      layer: 'Trust Services (Grey)',
      role: 'Provides certificate revocation/validity status (GOOD, REVOKED, UNKNOWN) — typically fetched periodically and cached/stapled by Security Servers.',
      entering: `Certificate serial number (${c.certSerial})`,
      operation: 'Reports current certificate validity status without accessing any SOAP business payload.',
      leaving: 'OCSP status = GOOD.',
    },
    tsa: {
      name: 'Timestamping Authority (TSA)',
      layer: 'Trust Services (Grey)',
      role: 'Provides trusted cryptographic timestamps for batches of logged X-Road messages to support long-term auditability.',
      entering: 'Hashed Security Server message log batches (asynchronous).',
      operation: 'Applies signed timestamp token to message log digests.',
      leaving: 'Timestamped non-repudiation proof.',
    },
  };

  if (catalog[componentKey]) return catalog[componentKey];

  // OpCo internal components (e.g., "telkomsel-ss", "telkominfra-dml", "telkominfra-is", "telkominfra-api")
  const [opcoId, kind] = componentKey.split('-');
  const opco = OPCO_BY_ID[opcoId];
  if (!opco) return null;

  const isConsumer = opcoId === consumerId;
  const isProvider = opcoId === providerId;
  const roleTag = isConsumer ? 'Active Consumer' : isProvider ? 'Active Provider' : 'Standby Member (Provider & Consumer capable)';

  if (viewMode === 'without') {
    if (kind === 'api') {
      return {
        name: `${opco.name} Custom API Endpoint`,
        layer: `Conventional Bilateral Integration (${roleTag})`,
        role: `Exposes ${opco.apiEndpoint} using organization-specific schemas and local filtering.`,
        entering: isProvider ? `Direct API request from ${c.name}` : `Talent query from ${opco.name} IS`,
        operation: isProvider ? 'Parses custom API payload and applies local filtering if configured.' : 'Formats custom request for target OpCo endpoint.',
        leaving: isProvider ? 'Custom JSON response' : 'Direct HTTP/API call',
      };
    }
    if (kind === 'auth') {
      return {
        name: `${opco.name} Local Auth & Access Control`,
        layer: `Organization-Specific Security (${roleTag})`,
        role: `Enforces ${opco.legacyAuth} and local permission rules independently.`,
        entering: `Credentials: ${opco.legacyAuth}`,
        operation: 'Checks bilateral API credentials and local permission tables.',
        leaving: 'Local allow/deny decision to Core Database.',
      };
    }
    return {
      name: `${opco.name} Information System / Core DB`,
      layer: `OpCo Core System (${roleTag})`,
      role: `Stores internal HR / operational records (${opco.subsystem}).`,
      entering: isProvider ? `Verified local query for ${svc.code}` : 'HR mobility search trigger',
      operation: isProvider ? 'Queries internal HR records (contains unmasked employee PII).' : 'Processes returned talent records.',
      leaving: isProvider ? TALENT_RECORD_RAW : 'Rendered talent mobility candidates.',
    };
  }

  // With X-Road view
  if (kind === 'ss') {
    return {
      name: `${opco.name} ${opco.ssLabel}`,
      layer: `X-Road Core Component (Blue · ${roleTag})`,
      role: 'Standard X-Road gateway handling SOAP signing, mTLS transport encryption, certificate/OCSP checks, ACL enforcement, and message logging.',
      entering: isConsumer ? 'Internal SOAP request / returning mTLS response' : 'Incoming mTLS request / masked SOAP response',
      operation: 'Signs/verifies messages, establishes mTLS tunnel, checks Central Server & Trust Services, writes immutable log.',
      leaving: isConsumer ? 'Signed mTLS request / verified response to IS' : 'Verified request to DML/IS / signed mTLS response',
    };
  }
  if (kind === 'dml') {
    return {
      name: `${opco.name} Data Masking Layer`,
      layer: `Proposed Telkom Group Layer (Orange · Not Native X-Road · ${roleTag})`,
      role: `Enforces HoldCo Governance Portal masking policies inside ${opco.name}'s boundary before sensitive HR data reaches the Security Server.`,
      entering: isProvider ? TALENT_RECORD_RAW : 'Pass-through for authorized consumer traffic',
      operation: isProvider
        ? 'Masks name & email to [MASKED] and pseudonymizes employee_id (TSEL-2024-001 -> EMP-001) while keeping skills & career path.'
        : 'Transparent pass-through when acting as Consumer.',
      leaving: isProvider ? TALENT_RECORD_MASKED : 'Authorized payload forwarded cleanly',
    };
  }
  return {
    name: `${opco.name} Core System / Information System`,
    layer: `OpCo Core System (${roleTag})`,
    role: `Internal enterprise application (${opco.subsystem}) capable of both consuming and providing X-Road services.`,
    entering: isProvider ? `Verified ${svc.code} request` : currentStage?.stateId === 'completed' ? buildFinalResponsePayload(p.name, svc.code) : 'HR user query',
    operation: isProvider ? `Executes ${svc.code} and returns internal talent records.` : 'Constructs X-Road request / displays approved masked talent data.',
    leaving: isProvider ? TALENT_RECORD_RAW : 'SOAP request to Security Server',
  };
}
