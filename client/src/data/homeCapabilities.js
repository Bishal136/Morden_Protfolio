/**
 * Penpot-matched Homepage capability structure, discipline strip,
 * and engineering principles (Row 1 / Home — Desktop 1440px & Mobile 390px).
 */

export const DISCIPLINE_ACCENTS = {
  '01': {
    badge: 'bg-[#0071E3]/[0.10] text-[#0066CC] border-[#0071E3]/15',
    bar: 'from-[#0071E3] via-[#38BDF8] to-[#0071E3]/40',
  },
  '02': {
    badge: 'bg-[#EA580C]/[0.10] text-[#C2410C] border-[#EA580C]/15',
    bar: 'from-[#EA580C] via-[#FB923C] to-[#EA580C]/40',
  },
  '03': {
    badge: 'bg-[#059669]/[0.10] text-[#047857] border-[#059669]/15',
    bar: 'from-[#059669] via-[#34D399] to-[#059669]/40',
  },
  '04': {
    badge: 'bg-[#5856D6]/[0.10] text-[#4338CA] border-[#5856D6]/15',
    bar: 'from-[#5856D6] via-[#818CF8] to-[#5856D6]/40',
  },
};

export const PILLAR_ACCENTS = {
  '01': {
    badge: 'text-[#0066CC] bg-[#0071E3]/[0.10] border-[#0071E3]/15',
    bar: 'from-[#0071E3] to-[#38BDF8]',
  },
  '02': {
    badge: 'text-[#047857] bg-[#059669]/[0.10] border-[#059669]/15',
    bar: 'from-[#059669] to-[#34D399]',
  },
  '03': {
    badge: 'text-[#4338CA] bg-[#5856D6]/[0.10] border-[#5856D6]/15',
    bar: 'from-[#5856D6] to-[#818CF8]',
  },
};

export const HERO_DEFAULT_COPY = {
  desktopEyebrow: 'B.Sc. in Computer Science and Engineering (CSE) · Dhaka, Bangladesh',
  mobileEyebrow: 'B.Sc. Engg. in CSE · Dhaka, Bangladesh',
  desktopHeadline: 'Full-stack & app developer building MERN, Java, and C systems.',
  mobileHeadline: 'Full-stack & app developer building MERN, Java & C systems.',
  desktopBioLead: "I'm Rabbi Hasan Bishal",
  desktopBioBody:
    ' — a MERN Stack, Java Full-Stack, and Mobile App Developer shipping production web platforms, cross-platform apps, memory-safe C utilities, and practical LLM deployment workflows.',
  mobileBioLead: "I'm Bishal Biswas",
  mobileBioBody:
    ' — a MERN Stack, Java Full-Stack, and Mobile App Developer shipping production web apps, mobile apps, C utilities, and LLM deployment workflows.',
  portraitName: 'Bishal Biswas',
  portraitStack: 'MERN · JAVA · APP · C',
};

export const CORE_DISCIPLINES = [
  {
    num: '01',
    title: 'MERN Stack Developer',
    mobileTitle: 'MERN Stack',
    description: 'React 19, Redux Toolkit, Node.js, Express & MongoDB',
    mobileDescription: 'React 19, Node, Mongo',
  },
  {
    num: '02',
    title: 'Java Full-Stack',
    mobileTitle: 'Java Full-Stack',
    description: 'Java, Spring Boot, JPA/Hibernate, REST APIs & MySQL',
    mobileDescription: 'Java, Spring Boot, SQL',
  },
  {
    num: '03',
    title: 'App Developer',
    mobileTitle: 'App Developer',
    description: 'React Native, Android/iOS UI, Offline State & REST Sync',
    mobileDescription: 'React Native & Mobile',
  },
  {
    num: '04',
    title: 'Systems (C) & LLM Ops',
    mobileTitle: 'Systems & LLM',
    description: 'POSIX C, Valgrind Audits, LLM Integration & Linux VPS',
    mobileDescription: 'POSIX C & Linux VPS',
  },
];

export const CAPABILITY_PANELS = [
  {
    key: 'frontend',
    iconKey: 'frontend',
    title: 'Frontend & Mobile App Development',
    mobileTitle: 'Frontend & Mobile Apps',
    subtitle: 'Reactive web UI, mobile apps & design systems',
    matchCategories: ['frontend', 'mobile', 'ui', 'app'],
    skills: [
      {
        _id: 'penpot-react',
        name: 'React.js 19',
        mobileName: 'React.js 19',
        subtitle: 'Hooks & Router',
        icon: 'react',
        tier: 'Core',
        filterTag: 'React.js',
        aliases: ['react', 'react.js', 'react.js 19', 'reactjs'],
      },
      {
        _id: 'penpot-react-native',
        name: 'React Native',
        mobileName: 'React Native',
        subtitle: 'Android / iOS',
        icon: 'react native',
        tier: 'Core',
        filterTag: 'React Native',
        aliases: ['react native', 'react-native'],
      },
      {
        _id: 'penpot-redux',
        name: 'Redux Toolkit',
        mobileName: 'Redux Toolkit',
        subtitle: 'RTK Query Cache',
        icon: 'redux',
        tier: 'Core',
        filterTag: 'Redux Toolkit',
        aliases: ['redux', 'redux toolkit', 'rtk', 'rtk query'],
      },
      {
        _id: 'penpot-tailwind',
        name: 'Tailwind CSS',
        mobileName: 'Tailwind CSS',
        subtitle: 'UI Systems',
        icon: 'tailwind',
        tier: 'Core',
        filterTag: 'Tailwind CSS',
        aliases: ['tailwind', 'tailwind css', 'tailwindcss'],
      },
      {
        _id: 'penpot-javascript',
        name: 'JavaScript ES6+',
        mobileName: 'JavaScript',
        subtitle: 'Core Language',
        icon: 'javascript',
        tier: 'Core',
        filterTag: 'JavaScript',
        aliases: ['javascript', 'javascript es6+', 'js', 'es6'],
      },
      {
        _id: 'penpot-typescript',
        name: 'TypeScript',
        mobileName: 'TypeScript',
        subtitle: 'Type Safety',
        icon: 'typescript',
        tier: 'Prod',
        filterTag: 'TypeScript',
        aliases: ['typescript', 'ts'],
      },
    ],
  },
  {
    key: 'backend',
    iconKey: 'backend',
    title: 'MERN & Java Full-Stack Backend',
    mobileTitle: 'MERN & Java Backend',
    subtitle: 'Hardened REST APIs, Spring Boot microservices & auth pipelines',
    matchCategories: ['backend', 'api', 'server'],
    skills: [
      {
        _id: 'penpot-node',
        name: 'Node.js',
        mobileName: 'Node.js',
        subtitle: 'Async Runtime',
        icon: 'node',
        tier: 'Core',
        filterTag: 'Node.js',
        aliases: ['node', 'node.js', 'nodejs'],
      },
      {
        _id: 'penpot-express',
        name: 'Express.js',
        mobileName: 'Express.js',
        subtitle: 'REST Middleware',
        icon: 'express',
        tier: 'Core',
        filterTag: 'Express.js',
        aliases: ['express', 'express.js', 'expressjs'],
      },
      {
        _id: 'penpot-java',
        name: 'Java',
        mobileName: 'Java',
        subtitle: 'OOP & Concurrency',
        icon: 'java',
        tier: 'Core',
        filterTag: 'Java',
        aliases: ['java'],
      },
      {
        _id: 'penpot-spring',
        name: 'Spring Boot',
        mobileName: 'Spring Boot',
        subtitle: 'JPA & Services',
        icon: 'spring',
        tier: 'Core',
        filterTag: 'Spring Boot',
        aliases: ['spring', 'spring boot', 'springboot'],
      },
      {
        _id: 'penpot-jwt',
        name: 'JWT & OAuth2',
        mobileName: 'JWT & Auth',
        subtitle: 'RBAC Security',
        icon: 'jwt',
        tier: 'Prod',
        filterTag: 'JWT & Auth',
        aliases: ['jwt', 'jwt & oauth2', 'jwt & auth', 'oauth', 'oauth2'],
      },
      {
        _id: 'penpot-stripe',
        name: 'Stripe API',
        mobileName: 'Stripe API',
        subtitle: 'Webhooks & Pay',
        icon: 'stripe',
        tier: 'Prod',
        filterTag: 'Stripe',
        aliases: ['stripe', 'stripe api'],
      },
    ],
  },
  {
    key: 'database',
    iconKey: 'database',
    title: 'Databases & Data Modeling',
    mobileTitle: 'Databases & Data',
    subtitle: 'Document indexing, relational integrity & caching layers',
    matchCategories: ['database', 'data', 'sql', 'nosql'],
    skills: [
      {
        _id: 'penpot-mongodb',
        name: 'MongoDB',
        mobileName: 'MongoDB',
        subtitle: 'Mongoose & Index',
        icon: 'mongodb',
        tier: 'Core',
        filterTag: 'MongoDB',
        aliases: ['mongodb', 'mongo', 'mongoose'],
      },
      {
        _id: 'penpot-mysql',
        name: 'MySQL',
        mobileName: 'MySQL',
        subtitle: 'Relational SQL',
        icon: 'mysql',
        tier: 'Core',
        filterTag: 'MySQL',
        aliases: ['mysql'],
      },
      {
        _id: 'penpot-postgresql',
        name: 'PostgreSQL',
        mobileName: 'PostgreSQL',
        subtitle: 'ACID & Joins',
        icon: 'postgres',
        tier: 'Prod',
        filterTag: 'PostgreSQL',
        aliases: ['postgresql', 'postgres'],
      },
      {
        _id: 'penpot-caching',
        name: 'Caching & ODM',
        mobileName: 'Caching',
        subtitle: 'RTK & Query Opt.',
        icon: 'caching',
        tier: 'Prod',
        filterTag: 'Caching',
        aliases: ['caching', 'caching & odm', 'redis', 'odm'],
      },
    ],
  },
  {
    key: 'systems',
    iconKey: 'systems',
    title: 'Systems (C), LLM & Deployment',
    mobileTitle: 'Systems (C), LLM & Ops',
    subtitle: 'Memory-safe C utilities, AI pipelines & Linux VPS',
    matchCategories: ['system', 'devops', 'cloud', 'tool', 'llm'],
    skills: [
      {
        _id: 'penpot-c',
        name: 'C Programming',
        mobileName: 'C Language',
        subtitle: 'POSIX & Valgrind',
        icon: 'c',
        tier: 'Core',
        filterTag: 'C',
        aliases: ['c', 'c programming', 'c language'],
      },
      {
        _id: 'penpot-git',
        name: 'Git & GitHub',
        mobileName: 'Git & GitHub',
        subtitle: 'CI & Workflows',
        icon: 'git',
        tier: 'Core',
        filterTag: 'Git & GitHub',
        aliases: ['git', 'github', 'git & github'],
      },
      {
        _id: 'penpot-llm',
        name: 'LLM Integration',
        mobileName: 'LLM Ops',
        subtitle: 'AI Pipelines',
        icon: 'llm',
        tier: 'Prod',
        filterTag: 'LLM Integration',
        aliases: ['llm', 'llm integration', 'llm ops', 'ai pipelines'],
      },
      {
        _id: 'penpot-docker',
        name: 'Docker & Linux',
        mobileName: 'Docker / VPS',
        subtitle: 'VPS Deployment',
        icon: 'docker',
        tier: 'Prod',
        filterTag: 'Docker',
        aliases: ['docker', 'docker & linux', 'docker / vps', 'linux', 'vps'],
      },
    ],
  },
];

export const SKILLS_SECTION_COPY = {
  eyebrow: 'SKILLS & STACK',
  title: 'Technical Capabilities',
  desktopSubtitle:
    'Full-stack web, mobile apps, Java backend, and low-level C systems. Click any skill to filter related projects.',
  mobileSubtitle: 'Tap any capability to inspect matching projects.',
};

export const ENGINEERING_PILLARS = [
  {
    num: '01',
    title: 'Security by default',
    description:
      'JWT rotation, HTTP-only cookies, request validation, RBAC policies, and rate-limited APIs.',
  },
  {
    num: '02',
    title: 'Performance discipline',
    description:
      'Compound MongoDB indexes, RTK Query optimistic caching, and Valgrind-audited C memory code.',
  },
  {
    num: '03',
    title: 'End-to-end ownership',
    description:
      'Schema modeling, MERN/Java APIs, mobile apps, LLM integration, and Linux VPS deployment.',
  },
];

export const ABOUT_SECTION_COPY = {
  eyebrow: 'ABOUT',
  title: 'Engineering Approach',
  asideSubtitle: 'How I design, build, and ship production software across web, mobile, and systems.',
  desktopNarrative:
    'I build full-stack web platforms across MERN and Java/Spring Boot, develop cross-platform mobile apps, and write low-level systems code in C. Working close to memory models, database indexing, and asynchronous runtimes shapes how I engineer software—favoring clear abstractions, predictable APIs, and interfaces that stay fast under real load.',
  mobileNarrative:
    'I build web apps across MERN & Java/Spring Boot, develop mobile apps, and write memory-safe C systems—focusing on security, performance, and end-to-end delivery.',
  mobileQuote:
    '"Clean separation of concerns in the Express controllers, rock-solid token rotation, and elegant Redux state handling."',
  mobileQuoteAuthor: '— Alex Rivera, Senior Backend Engineer',
};

/**
 * Merges live visible DB skills into the 4 Penpot canonical capability panels.
 * Base 20 skills retain Penpot-matched titles, subtitles, and tiers while
 * extra visible Admin-created skills append neatly to their matching panel.
 */
export function buildCapabilityPanels(dbSkills = []) {
  const visibleDbSkills = Array.isArray(dbSkills)
    ? dbSkills.filter((skill) => skill && skill.isVisible !== false)
    : [];

  const matchedDbIds = new Set();

  const panels = CAPABILITY_PANELS.map((panel) => {
    const resolvedSkills = panel.skills.map((preset) => {
      const dbMatch = visibleDbSkills.find((dbSkill) => {
        const dbName = (dbSkill.name || '').trim().toLowerCase();
        return (
          dbName === preset.name.toLowerCase() ||
          preset.aliases.some((alias) => alias === dbName)
        );
      });

      if (dbMatch) {
        matchedDbIds.add(dbMatch._id);
        return {
          ...preset,
          _id: dbMatch._id || preset._id,
          icon: dbMatch.icon || preset.icon,
          proficiency: dbMatch.proficiency,
        };
      }
      return preset;
    });

    return {
      ...panel,
      skills: resolvedSkills,
    };
  });

  // Append any additional Admin-created visible skills into their matching panel
  visibleDbSkills.forEach((dbSkill) => {
    if (matchedDbIds.has(dbSkill._id)) return;

    const categoryLower = (dbSkill.category || '').toLowerCase();
    const targetPanel =
      panels.find((panel) =>
        panel.matchCategories.some((keyword) => categoryLower.includes(keyword))
      ) || panels[3];

    targetPanel.skills.push({
      _id: dbSkill._id,
      name: dbSkill.name,
      mobileName: dbSkill.name,
      subtitle: dbSkill.category || 'Engineering',
      icon: dbSkill.icon || dbSkill.name,
      proficiency: dbSkill.proficiency ?? 80,
      filterTag: dbSkill.name,
      category: dbSkill.category,
    });
  });

  return panels.map((panel) => ({
    ...panel,
    countLabel: String(panel.skills.length).padStart(2, '0'),
  }));
}
