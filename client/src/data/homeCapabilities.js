/**
 * Hardcoded Homepage capability panels (20 core skills), quick-jump
 * disciplines, and shared editorial copy fallbacks.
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

export const CORE_DISCIPLINES = [
  {
    num: '01',
    targetPanel: '#panel-frontend',
    title: 'MERN Stack Developer',
    mobileTitle: 'MERN Stack',
    description: 'React 19, Redux Toolkit, Node.js, Express & MongoDB',
    mobileDescription: 'React 19, Node, Mongo',
  },
  {
    num: '02',
    targetPanel: '#panel-backend',
    title: 'Java Full-Stack',
    mobileTitle: 'Java Full-Stack',
    description: 'Java, Spring Boot, JPA/Hibernate, REST APIs & MySQL',
    mobileDescription: 'Java, Spring Boot, SQL',
  },
  {
    num: '03',
    targetPanel: '#panel-frontend',
    title: 'App Developer',
    mobileTitle: 'App Developer',
    description: 'React Native, Android/iOS UI, Offline State & REST Sync',
    mobileDescription: 'React Native & Mobile',
  },
  {
    num: '04',
    targetPanel: '#panel-systems',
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
    countLabel: '06',
    skills: [
      {
        name: 'React.js 19',
        mobileName: 'React.js 19',
        subtitle: 'Hooks & Router',
        icon: 'react',
        filterTag: 'React.js',
      },
      {
        name: 'React Native',
        mobileName: 'React Native',
        subtitle: 'Android / iOS',
        icon: 'react native',
        filterTag: 'React Native',
      },
      {
        name: 'Redux Toolkit',
        mobileName: 'Redux Toolkit',
        subtitle: 'RTK Query Cache',
        icon: 'redux',
        filterTag: 'Redux Toolkit',
      },
      {
        name: 'Tailwind CSS',
        mobileName: 'Tailwind CSS',
        subtitle: 'UI Systems',
        icon: 'tailwind',
        filterTag: 'Tailwind CSS',
      },
      {
        name: 'JavaScript ES6+',
        mobileName: 'JavaScript',
        subtitle: 'Core Language',
        icon: 'javascript',
        filterTag: 'JavaScript',
      },
      {
        name: 'TypeScript',
        mobileName: 'TypeScript',
        subtitle: 'Type Safety',
        icon: 'typescript',
        filterTag: 'TypeScript',
      },
    ],
  },
  {
    key: 'backend',
    iconKey: 'backend',
    title: 'MERN & Java Full-Stack Backend',
    mobileTitle: 'MERN & Java Backend',
    subtitle: 'Hardened REST APIs, Spring Boot microservices & auth pipelines',
    countLabel: '06',
    skills: [
      {
        name: 'Node.js',
        mobileName: 'Node.js',
        subtitle: 'Async Runtime',
        icon: 'node',
        filterTag: 'Node.js',
      },
      {
        name: 'Express.js',
        mobileName: 'Express.js',
        subtitle: 'REST Middleware',
        icon: 'express',
        filterTag: 'Express.js',
      },
      {
        name: 'Java',
        mobileName: 'Java',
        subtitle: 'OOP & Concurrency',
        icon: 'java',
        filterTag: 'Java',
      },
      {
        name: 'Spring Boot',
        mobileName: 'Spring Boot',
        subtitle: 'JPA & Services',
        icon: 'spring',
        filterTag: 'Spring Boot',
      },
      {
        name: 'JWT & OAuth2',
        mobileName: 'JWT & Auth',
        subtitle: 'RBAC Security',
        icon: 'jwt',
        filterTag: 'JWT & Auth',
      },
      {
        name: 'Stripe API',
        mobileName: 'Stripe API',
        subtitle: 'Webhooks & Pay',
        icon: 'stripe',
        filterTag: 'Stripe',
      },
    ],
  },
  {
    key: 'database',
    iconKey: 'database',
    title: 'Databases & Data Modeling',
    mobileTitle: 'Databases & Data',
    subtitle: 'Document indexing, relational integrity & caching layers',
    countLabel: '04',
    skills: [
      {
        name: 'MongoDB',
        mobileName: 'MongoDB',
        subtitle: 'Mongoose & Index',
        icon: 'mongodb',
        filterTag: 'MongoDB',
      },
      {
        name: 'MySQL',
        mobileName: 'MySQL',
        subtitle: 'Relational SQL',
        icon: 'mysql',
        filterTag: 'MySQL',
      },
      {
        name: 'PostgreSQL',
        mobileName: 'PostgreSQL',
        subtitle: 'ACID & Joins',
        icon: 'postgres',
        filterTag: 'PostgreSQL',
      },
      {
        name: 'Caching & ODM',
        mobileName: 'Caching',
        subtitle: 'RTK & Query Opt.',
        icon: 'caching',
        filterTag: 'Caching',
      },
    ],
  },
  {
    key: 'systems',
    iconKey: 'systems',
    title: 'Systems (C), LLM & Deployment',
    mobileTitle: 'Systems (C), LLM & Ops',
    subtitle: 'Memory-safe C utilities, AI pipelines & Linux VPS',
    countLabel: '04',
    skills: [
      {
        name: 'C Programming',
        mobileName: 'C Language',
        subtitle: 'POSIX & Valgrind',
        icon: 'c',
        filterTag: 'C',
      },
      {
        name: 'Git & GitHub',
        mobileName: 'Git & GitHub',
        subtitle: 'CI & Workflows',
        icon: 'git',
        filterTag: 'Git & GitHub',
      },
      {
        name: 'LLM Integration',
        mobileName: 'LLM Ops',
        subtitle: 'AI Pipelines',
        icon: 'llm',
        filterTag: 'LLM Integration',
      },
      {
        name: 'Docker & Linux',
        mobileName: 'Docker / VPS',
        subtitle: 'VPS Deployment',
        icon: 'docker',
        filterTag: 'Docker',
      },
    ],
  },
];
