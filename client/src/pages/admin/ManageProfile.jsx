import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Save,
  CheckCircle,
  AlertCircle,
  Mail,
  FileText,
  Link2,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  X,
} from 'lucide-react';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import {
  GithubIcon,
  LinkedinIcon,
  FacebookIcon,
  CustomLinkIcon,
} from '../../components/common/SocialIcons';
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from '../../features/profile/profileApiSlice';
import {
  CUSTOM_LINK_ICON_OPTIONS,
  formatChannelHost,
  normalizeExternalUrl,
  resolveProfileLinks,
} from '../../config/siteConfig';
import { Skeleton } from '../../components/common/Skeleton';

const CORE_LINK_FIELDS = [
  {
    key: 'email',
    name: 'social_email',
    label: 'Primary Email',
    placeholder: 'bishalbiswas2027@gmail.com',
    placement: 'Home Hero · Contact',
    icon: <Mail size={14} className="text-sky-400" />,
    isEmail: true,
  },
  {
    key: 'github',
    name: 'social_github',
    label: 'GitHub Profile',
    placeholder: 'https://github.com/Bishal136',
    placement: 'Home · Footer · Contact',
    icon: <GithubIcon size={14} className="text-slate-200" />,
  },
  {
    key: 'linkedin',
    name: 'social_linkedin',
    label: 'LinkedIn Profile',
    placeholder: 'https://www.linkedin.com/in/...',
    placement: 'Home · Footer · Contact',
    icon: <LinkedinIcon size={14} className="text-blue-400" />,
  },
  {
    key: 'facebook',
    name: 'social_facebook',
    label: 'Facebook Profile',
    placeholder: 'https://www.facebook.com/profile.php?id=...',
    placement: 'Home · Footer · Contact',
    icon: <FacebookIcon size={14} className="text-sky-300" />,
  },
];

const LinksEditorForm = ({ initialProfile }) => {
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  const [formData, setFormData] = useState(() => ({
    resumeUrl: initialProfile?.resumeUrl ?? '',
    socialLinks: {
      github: initialProfile?.socialLinks?.github ?? '',
      linkedin: initialProfile?.socialLinks?.linkedin ?? '',
      facebook: initialProfile?.socialLinks?.facebook ?? '',
      email: initialProfile?.socialLinks?.email ?? '',
    },
    customLinks: Array.isArray(initialProfile?.customLinks)
      ? initialProfile.customLinks.map((item, idx) => ({
          tempId: item._id || `saved-${idx}`,
          label: item.label || '',
          url: item.url || '',
          icon: item.icon || 'globe',
          isVisible: item.isVisible !== false,
        }))
      : [],
  }));

  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleCoreSocialChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [key]: value,
      },
    }));
  };

  const handleAddCustomLink = () => {
    setFormData((prev) => ({
      ...prev,
      customLinks: [
        ...prev.customLinks,
        {
          tempId: `new-${Date.now()}-${prev.customLinks.length}`,
          label: '',
          url: '',
          icon: 'globe',
          isVisible: true,
        },
      ],
    }));
  };

  const handleCustomLinkChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      customLinks: prev.customLinks.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleRemoveCustomLink = (index) => {
    setFormData((prev) => ({
      ...prev,
      customLinks: prev.customLinks.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    // Validate incomplete custom rows cleanly
    const incompleteRow = formData.customLinks.find(
      (item) => (item.label.trim() && !item.url.trim()) || (!item.label.trim() && item.url.trim())
    );
    if (incompleteRow) {
      setFeedback({
        type: 'error',
        message: 'Every custom link needs both a Label and a URL (or remove the unfinished row).',
      });
      return;
    }

    const sanitizedPayload = {
      resumeUrl: formData.resumeUrl.trim() ? normalizeExternalUrl(formData.resumeUrl) : '',
      socialLinks: {
        email: formData.socialLinks.email.trim(),
        github: formData.socialLinks.github.trim()
          ? normalizeExternalUrl(formData.socialLinks.github)
          : '',
        linkedin: formData.socialLinks.linkedin.trim()
          ? normalizeExternalUrl(formData.socialLinks.linkedin)
          : '',
        facebook: formData.socialLinks.facebook.trim()
          ? normalizeExternalUrl(formData.socialLinks.facebook)
          : '',
      },
      customLinks: formData.customLinks
        .filter((item) => item.label.trim() && item.url.trim())
        .map((item) => ({
          label: item.label.trim(),
          url: normalizeExternalUrl(item.url),
          icon: item.icon || 'globe',
          isVisible: item.isVisible !== false,
        })),
    };

    try {
      await updateProfile(sanitizedPayload).unwrap();
      setFeedback({
        type: 'success',
        message: 'Links updated! Home Hero, Contact Channels, Navbar, and Footer are now synced.',
      });
      setTimeout(() => setFeedback({ type: '', message: '' }), 4500);
    } catch (err) {
      const detailedErrors = err?.data?.errors?.map((item) => item.message).join(', ');
      setFeedback({
        type: 'error',
        message: detailedErrors || err?.data?.message || 'Failed to save links.',
      });
    }
  };

  const livePreview = resolveProfileLinks({
    resumeUrl: formData.resumeUrl,
    socialLinks: formData.socialLinks,
    customLinks: formData.customLinks,
  });

  const activeChannelsCount =
    [
      livePreview.email,
      livePreview.github,
      livePreview.linkedin,
      livePreview.facebook,
      livePreview.resumeUrl,
    ].filter(Boolean).length + livePreview.customLinks.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Social, Contact &amp; Resume Links</h1>
          <p className="text-xs text-slate-400 mt-1">
            Add or update links dynamically across Home Hero, Contact Direct Channels, Navbar, and Footer.
            All Home text &amp; images stay hardcoded.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs font-mono font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          {activeChannelsCount} Active Links
        </span>
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div
          role="status"
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/80 border border-emerald-800 text-emerald-300'
              : 'bg-red-950/80 border border-red-800 text-red-300'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Core Public Links (matching Home Hero & Contact Channels) */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                Core Public Links
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Leave any optional link empty to hide it cleanly from your site.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CORE_LINK_FIELDS.map((field) => {
              const rawValue = formData.socialLinks[field.key];
              const testHref = field.isEmail
                ? rawValue.trim()
                  ? `mailto:${rawValue.trim()}`
                  : ''
                : normalizeExternalUrl(rawValue);

              return (
                <div
                  key={field.key}
                  className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={field.name}
                      className="text-xs font-semibold text-slate-200 flex items-center gap-2"
                    >
                      {field.icon}
                      <span>{field.label}</span>
                    </label>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                      {field.placement}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id={field.name}
                      type={field.isEmail ? 'email' : 'text'}
                      name={field.name}
                      placeholder={field.placeholder}
                      value={rawValue}
                      onChange={(e) => handleCoreSocialChange(field.key, e.target.value)}
                      className="flex-1 min-w-0 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                    />
                    {rawValue && (
                      <button
                        type="button"
                        onClick={() => handleCoreSocialChange(field.key, '')}
                        title={`Clear ${field.label}`}
                        aria-label={`Clear ${field.label}`}
                        className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-300 transition-colors shrink-0"
                      >
                        <X size={14} />
                      </button>
                    )}
                    {testHref && (
                      <a
                        href={testHref}
                        target={field.isEmail ? undefined : '_blank'}
                        rel={field.isEmail ? undefined : 'noopener noreferrer'}
                        title={`Test ${field.label}`}
                        aria-label={`Open ${field.label}`}
                        className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-sky-300 transition-colors shrink-0"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Resume / CV URL */}
          <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="resumeUrl"
                className="text-xs font-semibold text-slate-200 flex items-center gap-2"
              >
                <FileText size={14} className="text-emerald-400" />
                <span>Resume / CV Download URL</span>
              </label>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                Navbar · Hero Download CV · Footer · Contact
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="resumeUrl"
                type="text"
                name="resumeUrl"
                placeholder="https://drive.google.com/file/d/... or https://example.com/resume.pdf"
                value={formData.resumeUrl}
                onChange={(e) => setFormData((prev) => ({ ...prev, resumeUrl: e.target.value }))}
                className="flex-1 min-w-0 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
              />
              {formData.resumeUrl && (
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, resumeUrl: '' }))}
                  title="Clear Resume URL"
                  aria-label="Clear Resume URL"
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-300 transition-colors shrink-0"
                >
                  <X size={14} />
                </button>
              )}
              {normalizeExternalUrl(formData.resumeUrl) && (
                <a
                  href={normalizeExternalUrl(formData.resumeUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open Resume link"
                  aria-label="Open Resume link"
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-300 transition-colors shrink-0"
                >
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Card 2: Additional Custom Links (+ Add Custom Link) */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <Link2 size={15} className="text-sky-400" />
                <span>Custom Dynamic Links</span>
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Add any extra platforms (e.g. YouTube, X, LeetCode, Portfolio) to Home Hero, Footer, and Contact.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddCustomLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-xs font-semibold transition-colors self-start sm:self-auto"
            >
              <Plus size={14} />
              <span>Add Custom Link</span>
            </button>
          </div>

          {formData.customLinks.length === 0 ? (
            <div className="p-5 rounded-2xl bg-slate-950/40 border border-dashed border-slate-800 text-center text-xs text-slate-400">
              No custom links added yet. Click <span className="text-sky-300 font-semibold">+ Add Custom Link</span> to add another channel.
            </div>
          ) : (
            <div className="space-y-3">
              {formData.customLinks.map((item, idx) => (
                <div
                  key={item.tempId}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5"
                >
                  <div className="sm:col-span-3">
                    <label className="sr-only" htmlFor={`custom-label-${idx}`}>
                      Platform Label
                    </label>
                    <input
                      id={`custom-label-${idx}`}
                      type="text"
                      placeholder="Label (e.g. YouTube)"
                      value={item.label}
                      maxLength={40}
                      onChange={(e) => handleCustomLinkChange(idx, 'label', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="sr-only" htmlFor={`custom-icon-${idx}`}>
                      Icon Type
                    </label>
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200">
                      <span className="text-sky-400 shrink-0">
                        <CustomLinkIcon icon={item.icon} size={14} />
                      </span>
                      <select
                        id={`custom-icon-${idx}`}
                        value={item.icon}
                        onChange={(e) => handleCustomLinkChange(idx, 'icon', e.target.value)}
                        className="w-full bg-transparent text-xs text-slate-200 focus:outline-none"
                      >
                        {CUSTOM_LINK_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-slate-900">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <label className="sr-only" htmlFor={`custom-url-${idx}`}>
                      Destination URL
                    </label>
                    <input
                      id={`custom-url-${idx}`}
                      type="text"
                      placeholder="https://youtube.com/@bishal"
                      value={item.url}
                      onChange={(e) => handleCustomLinkChange(idx, 'url', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCustomLinkChange(idx, 'isVisible', !item.isVisible)}
                      title={item.isVisible ? 'Visible on public site' : 'Hidden from public site'}
                      aria-label={item.isVisible ? 'Hide link' : 'Show link'}
                      className={`p-2 rounded-xl border transition-colors ${
                        item.isVisible
                          ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                    >
                      {item.isVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveCustomLink(idx)}
                      title="Delete custom link"
                      aria-label="Delete custom link"
                      className="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-950/80 border border-rose-900/60 text-rose-300 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Preview Strip */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-2.5">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 block">
            Live Output Preview (Home Hero &amp; Contact)
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            {livePreview.github && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
                GitHub ↗ <span className="text-slate-500 font-mono">({formatChannelHost(livePreview.github)})</span>
              </span>
            )}
            {livePreview.linkedin && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
                LinkedIn ↗ <span className="text-slate-500 font-mono">({formatChannelHost(livePreview.linkedin)})</span>
              </span>
            )}
            {livePreview.facebook && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
                Facebook ↗ <span className="text-slate-500 font-mono">({formatChannelHost(livePreview.facebook)})</span>
              </span>
            )}
            {livePreview.customLinks.map((item) => (
              <span
                key={item.id}
                className="px-2.5 py-1 rounded-lg bg-sky-950/40 border border-sky-800/60 text-sky-200"
              >
                {item.label} ↗ <span className="text-sky-400/70 font-mono">({formatChannelHost(item.url)})</span>
              </span>
            ))}
            {livePreview.email && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono text-slate-300">
                {livePreview.email}
              </span>
            )}
            {livePreview.resumeUrl && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-emerald-300">
                Resume / CV Ready
              </span>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isUpdating}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02]"
          >
            <Save size={16} />
            <span>{isUpdating ? 'Saving Links...' : 'Save Links Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export const ManageProfile = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { data: profile, isLoading } = useGetProfileQuery(undefined, {
    skip: !isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <LinksEditorForm
      key={profile?.updatedAt || profile?._id || 'initial-links'}
      initialProfile={profile}
    />
  );
};

export default ManageProfile;
