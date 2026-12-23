/**
 * Penpot Row 2 (Projects & Project Details) structured copy and metadata helpers.
 * Visual presentation uses the Homepage Apple-glossy design tokens.
 */

export const PROJECTS_PAGE_COPY = {
  eyebrow: 'PORTFOLIO & CASE STUDIES',
  desktopSubtitle:
    'Production full-stack web apps, SaaS dashboards, IoT cut-off telemetry, and low-level C systems.',
  mobileSubtitle:
    'Full-stack web apps, SaaS platforms, IoT telemetry, and C systems.',
  searchPlaceholder: 'Search by title, feature, or tech...',
  priorityTags: [
    'React.js',
    'Node.js',
    'Express.js',
    'MongoDB',
    'Redux Toolkit',
    'Tailwind CSS',
    'C',
  ],
};

export const PROJECT_CATEGORY_PRESETS = [
  'Full-Stack Web',
  'SaaS Platform',
  'Mobile Application',
  'Enterprise Backend',
  'Systems Engineering',
  'AI / LLM Platform',
  'IoT & Web Systems',
  'Frontend Engineering',
];

export const TECH_STACK_PRESET_GROUPS = [
  {
    group: 'Frontend & Mobile',
    tags: [
      'React.js',
      'React Native',
      'Redux Toolkit',
      'Tailwind CSS',
      'TypeScript',
      'JavaScript',
      'Vue.js',
    ],
  },
  {
    group: 'Backend & APIs',
    tags: ['Node.js', 'Express.js', 'Java', 'Spring Boot', 'JWT & Auth', 'Stripe'],
  },
  {
    group: 'Databases & Cache',
    tags: ['MongoDB', 'MySQL', 'PostgreSQL', 'Redis', 'Caching'],
  },
  {
    group: 'Systems, AI & Ops',
    tags: ['C', 'POSIX API', 'Valgrind', 'LLM Integration', 'Docker', 'Git & GitHub'],
  },
];

export const PROJECT_DETAILS_COPY = {
  breadcrumbRoot: 'Projects',
  caseStudyLabel: 'CASE STUDY',
  specsTitle: 'Project Overview',
  overviewEyebrow: 'OVERVIEW',
  overviewTitle: 'About the Project',
  metadataEyebrow: 'PROJECT METADATA',
  highlightsEyebrow: 'KEY HIGHLIGHTS',
  highlightsTitle: 'Engineered Capabilities',
  challengesTitle: 'TECHNICAL CHALLENGES SOLVED',
  stackEyebrow: 'TECH STACK',
  liveStatusLabel: 'Live',
  liveDemoCta: 'Live Demo',
  githubRepoCta: 'GitHub Repo',
};

const MODULE_ROLE_MAP = {
  'react.js': 'FRONTEND',
  'react native': 'MOBILE UI',
  'redux toolkit': 'STATE / CACHE',
  'tailwind css': 'DESIGN SYSTEM',
  javascript: 'CORE LANGUAGE',
  typescript: 'TYPE SAFETY',
  'node.js': 'RUNTIME',
  'express.js': 'REST API',
  java: 'JVM CORE',
  'spring boot': 'MICROSERVICES',
  'jwt & auth': 'SECURITY / RBAC',
  stripe: 'PAYMENTS',
  mongodb: 'DATABASE',
  mysql: 'RELATIONAL DB',
  postgresql: 'ACID SQL',
  caching: 'QUERY CACHE',
  redis: 'IN-MEMORY',
  c: 'SYSTEMS CORE',
  'posix api': 'POSIX I/O',
  valgrind: 'MEMORY AUDIT',
  makefile: 'BUILD TOOL',
  'git & github': 'CI / WORKFLOW',
  'llm integration': 'AI PIPELINE',
  docker: 'DEPLOYMENT',
};

export function getModuleRole(techName) {
  const key = (techName || '').trim().toLowerCase();
  return MODULE_ROLE_MAP[key] || 'MODULE';
}

export function getProjectDomainLabel(project) {
  if (project?.liveSiteUrl) {
    return project.liveSiteUrl
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./i, '')
      .replace(/\/.*$/, '');
  }
  return '';
}

const CATEGORY_RULES = [
  { match: ['c', 'posix api', 'valgrind'], label: 'Systems Engineering' },
  { match: ['java', 'spring boot'], label: 'Enterprise Backend' },
  { match: ['react.js', 'node.js', 'mongodb'], label: 'Full-Stack Web' },
  { match: ['react.js', 'express.js'], label: 'Full-Stack Web' },
  { match: ['node.js', 'express.js'], label: 'Backend Architecture' },
  { match: ['react native'], label: 'Mobile Application' },
  { match: ['react.js', 'tailwind css'], label: 'Frontend Engineering' },
];

export function deriveProjectCategory(normalizedTags = [], project = {}) {
  if (project?.category && typeof project.category === 'string' && project.category.trim()) {
    return project.category.trim();
  }

  const lowerTags = normalizedTags.map((t) => t.toLowerCase());
  const rule = CATEGORY_RULES.find((entry) =>
    entry.match.every((req) => lowerTags.includes(req))
  );
  if (rule) return rule.label;

  const text = `${project?.title || ''} ${project?.role || ''}`.toLowerCase();
  if (text.includes('iot') || text.includes('sensor')) return 'IoT & Web Systems';
  if (text.includes('full-stack') || text.includes('mern')) return 'Full-Stack Web';
  return 'Software Engineering';
}

export function deriveArchitectureSummary(project, normalizedTags = []) {
  if (project?.architecture) return project.architecture;
  const lowerTags = normalizedTags.map((t) => t.toLowerCase());
  const hasMern =
    lowerTags.includes('react.js') &&
    lowerTags.includes('node.js') &&
    lowerTags.includes('mongodb');
  if (hasMern) {
    return lowerTags.includes('stripe')
      ? 'MERN + Stripe Webhooks'
      : 'MERN Stack Architecture';
  }
  if (normalizedTags.length > 0) {
    return normalizedTags.slice(0, 3).join(' · ');
  }
  return 'Modular Web Architecture';
}

const METADATA_TECH_GROUPS = [
  {
    label: 'Frontend',
    candidates: ['React.js', 'React Native', 'Vue.js', 'Tailwind CSS', 'TypeScript', 'JavaScript'],
    highlightTitle: 'Client Interface Architecture',
    highlightPrefix: 'Responsive, modular user interface built with',
  },
  {
    label: 'State & Cache',
    candidates: ['Redux Toolkit', 'Redis', 'Caching'],
    highlightTitle: 'Application State & Caching',
    highlightPrefix: 'Predictable client state and query synchronization powered by',
  },
  {
    label: 'Backend',
    candidates: ['Node.js', 'Express.js', 'Spring Boot', 'Java', 'C', 'POSIX API'],
    highlightTitle: 'Server & Application Logic',
    highlightPrefix: 'Modular backend routing and core runtime engineered with',
  },
  {
    label: 'Database',
    candidates: ['MongoDB', 'PostgreSQL', 'MySQL'],
    highlightTitle: 'Structured Data Persistence',
    highlightPrefix: 'Schema modeling and persistent storage backed by',
  },
  {
    label: 'Security & Ops',
    candidates: ['Stripe', 'JWT & Auth', 'LLM Integration', 'Docker', 'Git & GitHub'],
    resolveLabel: (matched) => {
      const hasStripe = matched.includes('Stripe');
      if (hasStripe && matched.length === 1) return 'Payments';
      if (hasStripe) return 'Payments & Ops';
      return 'Security & Ops';
    },
    highlightTitle: 'Integrations & Security',
    highlightPrefix: 'Production service integrations configured with',
  },
];

export function buildProjectMetadataRows(project, normalizedTags = []) {
  const rows = [
    { label: 'Category', value: deriveProjectCategory(normalizedTags, project) },
  ];

  for (const group of METADATA_TECH_GROUPS) {
    const matched = group.candidates.filter((item) => normalizedTags.includes(item));
    if (matched.length > 0) {
      const rowLabel = group.resolveLabel ? group.resolveLabel(matched) : group.label;
      rows.push({ label: rowLabel, value: matched.join(' · ') });
    }
  }

  if (rows.length < 4 && project?.role) {
    rows.push({ label: 'Role', value: project.role });
  }
  if (rows.length < 5 && project?.duration) {
    rows.push({ label: 'Timeline', value: project.duration });
  }

  return rows.slice(0, 5);
}

export function buildFallbackCapabilities(normalizedTags = []) {
  const capabilities = [];
  for (const group of METADATA_TECH_GROUPS) {
    const matched = group.candidates.filter((item) => normalizedTags.includes(item));
    if (matched.length > 0) {
      capabilities.push({
        title: group.highlightTitle,
        description: `${group.highlightPrefix} ${matched.join(', ')}.`,
      });
    }
  }
  return capabilities;
}
