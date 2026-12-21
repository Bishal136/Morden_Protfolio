/**
 * Canonical dictionary for case-insensitive tech stack tag normalization and deduplication.
 */
export const CANONICAL_TAG_MAP = {
  'tailwind': 'Tailwind CSS',
  'tailwind css': 'Tailwind CSS',
  'tailwindcss': 'Tailwind CSS',
  'react': 'React.js',
  'react js': 'React.js',
  'react.js': 'React.js',
  'react.js 19': 'React.js',
  'reactjs': 'React.js',
  'react native': 'React Native',
  'react-native': 'React Native',
  'node': 'Node.js',
  'node js': 'Node.js',
  'node.js': 'Node.js',
  'nodejs': 'Node.js',
  'express': 'Express.js',
  'express js': 'Express.js',
  'express.js': 'Express.js',
  'expressjs': 'Express.js',
  'mongodb': 'MongoDB',
  'mongo': 'MongoDB',
  'redux': 'Redux Toolkit',
  'redux toolkit': 'Redux Toolkit',
  'javascript': 'JavaScript',
  'js': 'JavaScript',
  'javascript (es6+)': 'JavaScript',
  'javascript es6+': 'JavaScript',
  'c': 'C',
  'c language': 'C',
  'c programming': 'C',
  'c/c++': 'C',
  'java': 'Java',
  'spring': 'Spring Boot',
  'spring boot': 'Spring Boot',
  'mysql': 'MySQL',
  'postgresql': 'PostgreSQL',
  'postgres': 'PostgreSQL',
  'vue': 'Vue.js',
  'vue.js': 'Vue.js',
  'vuejs': 'Vue.js',
  'chart.js': 'Chart.js',
  'chartjs': 'Chart.js',
  'stripe': 'Stripe',
  'stripe api': 'Stripe',
  'redis': 'Redis',
  'caching': 'Caching',
  'caching & odm': 'Caching',
  'jwt': 'JWT & Auth',
  'jwt & auth': 'JWT & Auth',
  'jwt & oauth2': 'JWT & Auth',
  'llm': 'LLM Integration',
  'llm integration': 'LLM Integration',
  'llm ops': 'LLM Integration',
  'docker': 'Docker',
  'docker & linux': 'Docker',
  'docker / vps': 'Docker',
  'dnd kit': 'DnD Kit',
  'valgrind': 'Valgrind',
  'makefile': 'Makefile',
  'posix api': 'POSIX API',
  'gdb': 'GDB',
  'git': 'Git & GitHub',
  'github': 'Git & GitHub',
  'git & github': 'Git & GitHub',
  'typescript': 'TypeScript',
  'ts': 'TypeScript',
};

/**
 * Normalize an individual tag string into its canonical casing.
 */
export const normalizeTag = (tag) => {
  if (!tag || typeof tag !== 'string') return '';
  const trimmed = tag.trim().replace(/[.]+$/, '');
  const lower = trimmed.toLowerCase();
  return CANONICAL_TAG_MAP[lower] || trimmed;
};

/**
 * Deduplicate and normalize an array of tags case-insensitively.
 */
export const normalizeTags = (tags) => {
  if (!Array.isArray(tags)) return [];
  const seen = new Set();
  const normalizedList = [];

  for (const tag of tags) {
    const canonical = normalizeTag(tag);
    if (!canonical) continue;
    const lower = canonical.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      normalizedList.push(canonical);
    }
  }

  return normalizedList;
};

export default {
  CANONICAL_TAG_MAP,
  normalizeTag,
  normalizeTags,
};
