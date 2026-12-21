import React from 'react';

/**
 * Category header icons matching Penpot 04 / Technical Skills Matrix
 */
export const getCategoryIcon = (category, size = 18) => {
  const key = (category || '').toLowerCase();

  if (key.includes('front') || key.includes('mobile')) {
    return (
      <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d="M9 1.5L1.5 5.25L9 9L16.5 5.25L9 1.5Z"
          stroke="#09090B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M1.5 12.75L9 16.5L16.5 12.75"
          stroke="#09090B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M1.5 9L9 12.75L16.5 9"
          stroke="#09090B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (key.includes('back')) {
    return (
      <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d="M3 12.75L7.5 8.25L3 3.75"
          stroke="#09090B"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 14.25H15"
          stroke="#09090B"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes('data')) {
    return (
      <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <ellipse cx="9" cy="3.75" rx="6.75" ry="2.25" stroke="#09090B" strokeWidth="1.8" />
        <path
          d="M2.25 3.75V14.25C2.25 15.4927 5.27208 16.5 9 16.5C12.7279 16.5 15.75 15.4927 15.75 14.25V3.75"
          stroke="#09090B"
          strokeWidth="1.8"
        />
        <path
          d="M2.25 9C2.25 10.2427 5.27208 11.25 9 11.25C12.7279 11.25 15.75 10.2427 15.75 9"
          stroke="#09090B"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  // Systems (C), LLM & Deployment CPU chip
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="3.75" y="3.75" width="10.5" height="10.5" rx="2" stroke="#09090B" strokeWidth="1.8" />
      <rect x="6.75" y="6.75" width="4.5" height="4.5" rx="1" stroke="#09090B" strokeWidth="1.6" />
      <path
        d="M6.75 1.5V3.75M11.25 1.5V3.75M6.75 14.25V16.5M11.25 14.25V16.5M1.5 6.75H3.75M1.5 11.25H3.75M14.25 6.75H16.5M14.25 11.25H16.5"
        stroke="#09090B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * Returns Penpot-matched keycap shell styling + inner SVG/monogram element
 */
export const getSkillKeycap = (iconName, size = 20) => {
  const iconLower = (iconName || '').toLowerCase();

  // React Native (deeper sky #0284c7)
  if (iconLower.includes('react native') || iconLower.includes('react-native')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="1.67" fill="#0284C7" />
          <g stroke="#0284C7" strokeWidth="1.4" fill="none">
            <ellipse cx="10" cy="10" rx="7.67" ry="3" />
            <ellipse cx="10" cy="10" rx="7.67" ry="3" transform="rotate(60 10 10)" />
            <ellipse cx="10" cy="10" rx="7.67" ry="3" transform="rotate(120 10 10)" />
          </g>
        </svg>
      ),
    };
  }

  // React.js 19 (#0ea5e9)
  if (iconLower.includes('react')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="1.75" fill="#0EA5E9" />
          <g stroke="#0EA5E9" strokeWidth="1.4" fill="none">
            <ellipse cx="10" cy="10" rx="7.92" ry="3.08" />
            <ellipse cx="10" cy="10" rx="7.92" ry="3.08" transform="rotate(60 10 10)" />
            <ellipse cx="10" cy="10" rx="7.92" ry="3.08" transform="rotate(120 10 10)" />
          </g>
        </svg>
      ),
    };
  }

  // Redux Toolkit (#764abc)
  if (iconLower.includes('redux')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7.08" stroke="#764ABC" strokeWidth="1.8" />
          <path d="M10 2.92A7.08 7.08 0 0 0 10 17.08" stroke="#764ABC" strokeWidth="1.8" />
          <circle cx="10" cy="10" r="2.17" fill="#764ABC" />
        </svg>
      ),
    };
  }

  // Tailwind CSS (#06b6d4)
  if (iconLower.includes('tailwind') || iconLower.includes('css')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 5C8 5 6.75 6 6.25 8C7 7 7.875 6.625 8.875 6.875C9.625 7.067 10.167 7.608 10.75 8.208C11.708 9.192 12.792 10.292 15 10.292C17 10.292 18.25 9.292 18.75 7.292C18 8.292 17.125 8.667 16.125 8.417C15.375 8.233 14.833 7.692 14.25 7.083C13.292 6.108 12.208 5 10 5ZM5 10C3 10 1.75 11 1.25 13C2 12 2.875 11.625 3.875 11.875C4.625 12.067 5.167 12.608 5.75 13.208C6.708 14.192 7.792 15.292 10 15.292C12 15.292 13.25 14.292 13.75 12.292C13 13.292 12.125 13.667 11.125 13.417C10.375 13.233 9.833 12.692 9.25 12.083C8.292 11.108 7.208 10 5 10Z"
            fill="#06B6D4"
          />
        </svg>
      ),
    };
  }

  // TypeScript (TS monogram keycap)
  if (iconLower.includes('typescript') || iconLower === 'ts') {
    return {
      boxClass: 'bg-[#DBEAFE] border-[#93C5FD]',
      content: (
        <span className="font-mono font-bold text-[10px] md:text-[12px] text-[#1D4ED8] leading-none">
          TS
        </span>
      ),
    };
  }

  // JavaScript ES6+ (JS monogram keycap)
  if (iconLower.includes('javascript') || iconLower === 'js') {
    return {
      boxClass: 'bg-[#FEF08A] border-[#FACC15]',
      content: (
        <span className="font-mono font-bold text-[10px] md:text-[12px] text-[#09090B] leading-none">
          JS
        </span>
      ),
    };
  }

  // Node.js (#dcfce7 fill + #16a34a stroke hexagon)
  if (iconLower.includes('node')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 1.667L17.217 5.833V14.167L10 18.333L2.783 14.167V5.833L10 1.667Z"
            fill="#DCFCE7"
            stroke="#16A34A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="2.5" fill="#16A34A" />
        </svg>
      ),
    };
  }

  // Express.js (ex monogram keycap)
  if (iconLower.includes('express')) {
    return {
      boxClass: 'bg-[#F4F4F5] border-[#D4D4D8]',
      content: (
        <span className="font-mono font-bold text-[10px] md:text-[12px] text-[#09090B] dark:text-slate-100 leading-none">
          ex
        </span>
      ),
    };
  }

  // Spring Boot (leaf icon)
  if (iconLower.includes('spring')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 18.333C14.583 18.333 17.5 14.833 17.5 10C17.5 5.417 14.167 2.5 10 2.5C5.833 2.5 2.5 6 2.5 10.417C2.5 14.583 5.667 18.333 10 18.333Z"
            fill="#DCFCE7"
            stroke="#16A34A"
            strokeWidth="1.7"
          />
          <path
            d="M6.667 12.5C8.75 12.5 12.083 10.833 13.75 7.083"
            stroke="#15803D"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ),
    };
  }

  // Java (cup + steam)
  if (iconLower.includes('java')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M14.167 6.667H15C16.841 6.667 18.333 8.159 18.333 10C18.333 11.841 16.841 13.333 15 13.333H14.167"
            stroke="#EA580C"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M2.5 6.667H14.167V14.167C14.167 16.008 12.674 17.5 10.833 17.5H5.833C3.992 17.5 2.5 16.008 2.5 14.167V6.667Z"
            fill="#FFEDD5"
            stroke="#EA580C"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M5 1.667V4.167M8.333 1.667V4.167M11.667 1.667V4.167"
            stroke="#EA580C"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      ),
    };
  }

  // JWT & OAuth2 (shield check)
  if (iconLower.includes('jwt') || iconLower.includes('oauth') || iconLower.includes('shield') || iconLower.includes('auth')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 18.333C10 18.333 16.667 15 16.667 10V4.167L10 1.667L3.333 4.167V10C3.333 15 10 18.333 10 18.333Z"
            fill="#F1F5F9"
            stroke="#334155"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 10L9.167 11.667L12.5 8.333"
            stroke="#0F172A"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    };
  }

  // Stripe API (S monogram keycap)
  if (iconLower.includes('stripe')) {
    return {
      boxClass: 'bg-[#EEF2FF] border-[#C7D2FE]',
      content: (
        <span className="font-mono font-bold text-[11px] md:text-[14px] text-[#4F46E5] leading-none">
          S
        </span>
      ),
    };
  }

  // MongoDB (dual-tone leaf)
  if (iconLower.includes('mongo')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 2.083C10 2.083 5.417 7.5 5.417 12.083C5.417 15 7.5 17.5 10 17.917C12.5 17.5 14.583 15 14.583 12.083C14.583 7.5 10 2.083 10 2.083Z"
            fill="#10B981"
          />
          <path
            d="M10 2.083V17.917C12.5 17.5 14.583 15 14.583 12.083C14.583 7.5 10 2.083 10 2.083Z"
            fill="#059669"
          />
        </svg>
      ),
    };
  }

  // PostgreSQL (#e0e7ff + #4338ca cylinder)
  if (iconLower.includes('postgres')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <ellipse cx="10" cy="5" rx="6.667" ry="2.5" fill="#E0E7FF" stroke="#4338CA" strokeWidth="1.7" />
          <path
            d="M3.333 5V15C3.333 16.383 6.317 17.5 10 17.5C13.683 17.5 16.667 16.383 16.667 15V5"
            stroke="#4338CA"
            strokeWidth="1.7"
          />
          <path
            d="M3.333 10C3.333 11.383 6.317 12.5 10 12.5C13.683 12.5 16.667 11.383 16.667 10"
            stroke="#4338CA"
            strokeWidth="1.7"
          />
        </svg>
      ),
    };
  }

  // MySQL / SQL (#e0f2fe + #0284c7 cylinder)
  if (iconLower.includes('mysql') || iconLower.includes('sql')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <ellipse cx="10" cy="5" rx="6.667" ry="2.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.7" />
          <path
            d="M3.333 5V15C3.333 16.383 6.317 17.5 10 17.5C13.683 17.5 16.667 16.383 16.667 15V5"
            stroke="#0284C7"
            strokeWidth="1.7"
          />
          <path
            d="M3.333 10C3.333 11.383 6.317 12.5 10 12.5C13.683 12.5 16.667 11.383 16.667 10"
            stroke="#0284C7"
            strokeWidth="1.7"
          />
        </svg>
      ),
    };
  }

  // Caching & ODM (#fee2e2 + #dc2626 stacked layers)
  if (iconLower.includes('caching') || iconLower.includes('odm') || iconLower.includes('redis')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 1.667L1.667 5.833L10 10L18.333 5.833L10 1.667Z"
            fill="#FEE2E2"
            stroke="#DC2626"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M1.667 14.167L10 18.333L18.333 14.167"
            stroke="#DC2626"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M1.667 10L10 14.167L18.333 10"
            stroke="#DC2626"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    };
  }

  // C Programming (C monogram keycap)
  if (iconLower === 'c' || iconLower.includes('c lang') || iconLower.includes('c prog') || iconLower.includes('cpp')) {
    return {
      boxClass: 'bg-[#EEF2FF] border-[#C7D2FE]',
      content: (
        <span className="font-mono font-bold text-[11px] md:text-[14px] text-[#3730A3] leading-none">
          C
        </span>
      ),
    };
  }

  // Git & GitHub (#ffedd5 + #ea580c branch icon)
  if (iconLower.includes('git')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="15" r="2.167" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.8" />
          <circle cx="5" cy="5" r="2.167" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.8" />
          <circle cx="15" cy="5" r="2.167" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.8" />
          <path
            d="M15 7.167V8.333C15 9.254 14.254 10 13.333 10H6.667C5.746 10 5 9.254 5 8.333V7.167M10 10V12.833"
            stroke="#EA580C"
            strokeWidth="1.8"
          />
        </svg>
      ),
    };
  }

  // LLM Integration / Ops (#ede9fe + #7c3aed triangle graph)
  if (iconLower.includes('llm') || iconLower.includes('ai')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M9 5.917L5.583 12.75M11 5.917L14.417 12.75M6.667 14.583H13.333"
            stroke="#7C3AED"
            strokeWidth="1.6"
          />
          <circle cx="10" cy="4.167" r="2" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.7" />
          <circle cx="4.583" cy="14.583" r="2" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.7" />
          <circle cx="15.417" cy="14.583" r="2" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.7" />
        </svg>
      ),
    };
  }

  // Docker & Linux / VPS (#e0f2fe + #0284c7 + #38bdf8)
  if (iconLower.includes('docker') || iconLower.includes('linux') || iconLower.includes('vps')) {
    return {
      boxClass: 'bg-white border-[#E4E4E7]',
      content: (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="2.5" y="8.333" width="15" height="6.667" rx="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.7" />
          <rect x="5" y="5" width="2.917" height="2.917" rx="0.6" fill="#0284C7" />
          <rect x="8.75" y="5" width="2.917" height="2.917" rx="0.6" fill="#0284C7" />
          <rect x="8.75" y="1.667" width="2.917" height="2.917" rx="0.6" fill="#38BDF8" />
        </svg>
      ),
    };
  }

  // Default code motif
  return {
    boxClass: 'bg-white border-[#E4E4E7]',
    content: (
      <span className="font-mono font-bold text-[10px] md:text-[11px] text-[#09090B] dark:text-slate-100 leading-none">
        &lt;/&gt;
      </span>
    ),
  };
};

/**
 * Technical SVG Icons helper preserved for ProjectDetails & ManageSkills
 */
export const getSkillIcon = (iconName, size = 18) => {
  return getSkillKeycap(iconName, size).content;
};

/**
 * Calculates human-readable proficiency tier from numeric proficiency or tier string.
 */
export const getProficiencyTier = (proficiency) => {
  if (typeof proficiency === 'string') {
    const lower = proficiency.toLowerCase();
    if (lower.includes('core')) return 'Core';
    if (lower.includes('prod')) return 'Prod';
    return 'Prod';
  }
  const score = Number(proficiency) || 75;
  if (score >= 85) return 'Core';
  return 'Prod';
};

export default getSkillIcon;
