export const normalizeExternalUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

export const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/uploads/')) {
    const apiBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
    if (/^https?:\/\//i.test(apiBase)) {
      try {
        const origin = new URL(apiBase).origin;
        return `${origin}${trimmed}`;
      } catch {
        return trimmed;
      }
    }
  }
  return trimmed;
};

export const formatChannelHost = (url) => {
  if (!url || typeof url !== 'string') return '';
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
};

export const CUSTOM_LINK_ICON_OPTIONS = [
  { value: 'globe', label: 'Website / Globe' },
  { value: 'video', label: 'YouTube / Video' },
  { value: 'code', label: 'Coding / Dev' },
  { value: 'social', label: 'X / Social' },
  { value: 'message', label: 'Community / Chat' },
  { value: 'link', label: 'External Link' },
];

export const siteConfig = {
  name: 'Bishal Biswas',
  title: 'Full-Stack MERN & Systems (C) Developer',
  tagline: 'Architecting resilient full-stack web platforms and high-performance system applications.',
  email: 'bishalbiswas2027@gmail.com',
  location: 'Open to Remote / Global Work (UTC+6)',
  socialLinks: {
    github: 'https://github.com/Bishal136',
    linkedin: 'https://www.linkedin.com/in/rabbi-hasan-bishal-05590439b',
    facebook: 'https://www.facebook.com/profile.php?id=61593909396439',
    email: 'bishalbiswas2027@gmail.com',
  },
  resumeUrl: 'https://example.com/resume.pdf',
  version: '2.0',
};

/**
 * Resolves public contact, social, resume, and custom links cleanly from Admin Profile
 * with siteConfig fallbacks only while initial profile data is still loading.
 */
export const resolveProfileLinks = (profile) => {
  const hasProfile = Boolean(profile);
  const social = profile?.socialLinks || {};

  const rawEmail = hasProfile
    ? social.email !== undefined
      ? social.email
      : siteConfig.socialLinks.email || siteConfig.email
    : siteConfig.socialLinks.email || siteConfig.email;

  const rawGithub = hasProfile
    ? social.github !== undefined
      ? social.github
      : siteConfig.socialLinks.github
    : siteConfig.socialLinks.github;

  const rawLinkedin = hasProfile
    ? social.linkedin !== undefined
      ? social.linkedin
      : siteConfig.socialLinks.linkedin
    : siteConfig.socialLinks.linkedin;

  const rawFacebook = hasProfile
    ? social.facebook !== undefined
      ? social.facebook
      : siteConfig.socialLinks.facebook
    : siteConfig.socialLinks.facebook;

  const rawResumeUrl = hasProfile
    ? profile.resumeUrl !== undefined
      ? profile.resumeUrl
      : siteConfig.resumeUrl
    : siteConfig.resumeUrl;

  const customLinks = Array.isArray(profile?.customLinks)
    ? profile.customLinks
        .filter((item) => item && item.isVisible !== false && item.label && item.url)
        .map((item, idx) => ({
          id: item._id || `${item.label}-${idx}`,
          label: item.label.trim(),
          url: normalizeExternalUrl(item.url),
          icon: item.icon || 'globe',
        }))
        .filter((item) => Boolean(item.url))
    : [];

  return {
    email: (rawEmail || '').trim(),
    github: normalizeExternalUrl(rawGithub),
    linkedin: normalizeExternalUrl(rawLinkedin),
    facebook: normalizeExternalUrl(rawFacebook),
    resumeUrl: normalizeExternalUrl(rawResumeUrl),
    customLinks,
  };
};

export default siteConfig;
