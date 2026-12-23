import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Save,
  Eye,
  Sliders,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  FileText,
  Wrench,
  BookOpen,
  Globe,
  RefreshCw,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import {
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
} from '../../features/projects/projectsApiSlice';
import { GithubIcon } from '../../components/common/SocialIcons';
import { Skeleton } from '../../components/common/Skeleton';
import MediaGallerySection from '../../components/admin/project-editor/MediaGallerySection';
import TechStackPicker from '../../components/admin/project-editor/TechStackPicker';
import CaseStudyPreview from '../../components/admin/project-editor/CaseStudyPreview';
import { normalizeExternalUrl } from '../../config/siteConfig';
import { normalizeTags } from '../../utils/tagNormalizer';
import {
  PROJECT_CATEGORY_PRESETS,
  deriveArchitectureSummary,
  deriveProjectCategory,
} from '../../data/projectPresentation';

const slugifyInput = (text) =>
  (text || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');

const buildInitialDraft = (project) => {
  if (!project) {
    return {
      title: '',
      slug: '',
      category: '',
      architecture: '',
      shortDescription: '',
      fullDescription: '',
      coverImageUrl: '',
      images: [],
      demoVideoUrl: '',
      videos: [],
      role: 'Full-Stack Developer',
      duration: '',
      liveSiteUrl: '',
      githubRepoUrl: '',
      techStack: [],
      features: [{ tempId: 'feat-init-0', title: '', description: '' }],
      challenges: [],
      isFeatured: false,
      isPublished: true,
    };
  }

  const coverImg = (project.coverImageUrl || '').trim();
  const rawImages = Array.isArray(project.images)
    ? project.images.map((img) => (typeof img === 'string' ? img.trim() : '')).filter(Boolean)
    : [];
  const resolvedCoverImg = coverImg || rawImages[0] || '';
  const additionalScreenshots = resolvedCoverImg
    ? rawImages.filter((img) => img !== resolvedCoverImg)
    : [];

  const demoVideo = (project.demoVideoUrl || '').trim();
  const rawVideos = Array.isArray(project.videos)
    ? project.videos.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean)
    : [];
  const resolvedDemoVideo = demoVideo || rawVideos[0] || '';
  const additionalVideos = resolvedDemoVideo
    ? rawVideos.filter((v) => v !== resolvedDemoVideo)
    : [];

  return {
    title: project.title || '',
    slug: project.slug || '',
    category: project.category || '',
    architecture: project.architecture || '',
    shortDescription: project.shortDescription || '',
    fullDescription: project.fullDescription || '',
    coverImageUrl: resolvedCoverImg,
    images: additionalScreenshots,
    demoVideoUrl: resolvedDemoVideo,
    videos: additionalVideos,
    role: project.role || 'Full-Stack Developer',
    duration: project.duration || '',
    liveSiteUrl: project.liveSiteUrl || '',
    githubRepoUrl: project.githubRepoUrl || '',
    techStack: normalizeTags(project.techStack || []),
    features:
      Array.isArray(project.features) && project.features.length > 0
        ? project.features.map((f, idx) => ({
            tempId: `feat-${idx}`,
            title: f.title || '',
            description: f.description || '',
          }))
        : [{ tempId: 'feat-init-0', title: '', description: '' }],
    challenges:
      Array.isArray(project.challenges) && project.challenges.length > 0
        ? project.challenges.map((c, idx) => ({
            tempId: `chal-${idx}`,
            title: c.title || '',
            solution: c.solution || '',
          }))
        : [],
    isFeatured: Boolean(project.isFeatured),
    isPublished: project.isPublished !== undefined ? Boolean(project.isPublished) : true,
  };
};

const ProjectEditorForm = ({ initialProject, isEditMode, initialBanner }) => {
  const navigate = useNavigate();
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const isSaving = isCreating || isUpdating;

  const [formData, setFormData] = useState(() => buildInitialDraft(initialProject));
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProject?.slug));
  const [activeMode, setActiveMode] = useState('editor'); // 'editor' | 'preview'
  const [feedback, setFeedback] = useState(
    () => initialBanner || { type: '', message: '', liveSlug: '' }
  );

  const normalizedTechStack = useMemo(
    () => normalizeTags(formData.techStack || []),
    [formData.techStack]
  );

  const derivedCategoryPlaceholder = useMemo(
    () => deriveProjectCategory(normalizedTechStack, { ...formData, category: '' }),
    [normalizedTechStack, formData]
  );

  const derivedArchPlaceholder = useMemo(
    () => deriveArchitectureSummary({ ...formData, architecture: '' }, normalizedTechStack),
    [normalizedTechStack, formData]
  );

  const resolvedSlugPreview =
    slugifyInput(formData.slug) || slugifyInput(formData.title) || 'your-project-slug';

  const handleTitleChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      title: value,
      slug: !slugTouched && !isEditMode ? slugifyInput(value) : prev.slug,
    }));
  };

  // Feature Handlers
  const handleAddFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [
        ...prev.features,
        { tempId: `feat-${Date.now()}-${prev.features.length}`, title: '', description: '' },
      ],
    }));
  };

  const handleFeatureChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleMoveFeature = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= formData.features.length) return;
    setFormData((prev) => {
      const next = [...prev.features];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, features: next };
    });
  };

  const handleRemoveFeature = (index) => {
    setFormData((prev) => {
      const filtered = prev.features.filter((_, idx) => idx !== index);
      return {
        ...prev,
        features:
          filtered.length > 0
            ? filtered
            : [{ tempId: `feat-empty-${Date.now()}`, title: '', description: '' }],
      };
    });
  };

  // Technical Challenge Handlers
  const handleAddChallenge = () => {
    setFormData((prev) => ({
      ...prev,
      challenges: [
        ...prev.challenges,
        { tempId: `chal-${Date.now()}-${prev.challenges.length}`, title: '', solution: '' },
      ],
    }));
  };

  const handleChallengeChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      challenges: prev.challenges.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleMoveChallenge = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= formData.challenges.length) return;
    setFormData((prev) => {
      const next = [...prev.challenges];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, challenges: next };
    });
  };

  const handleRemoveChallenge = (index) => {
    setFormData((prev) => ({
      ...prev,
      challenges: prev.challenges.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '', liveSlug: '' });

    const trimmedTitle = formData.title.trim();
    const trimmedShort = formData.shortDescription.trim();
    const trimmedFull = formData.fullDescription.trim();

    if (!trimmedTitle || !trimmedShort || !trimmedFull) {
      setFeedback({
        type: 'error',
        message: 'Project Title, Short Description, and Full Project Overview are required.',
        liveSlug: '',
      });
      setActiveMode('editor');
      return;
    }

    // Warn if user started typing a feature or challenge but left half empty
    const incompleteFeature = formData.features.find(
      (f) => (f.title.trim() && !f.description.trim()) || (!f.title.trim() && f.description.trim())
    );
    if (incompleteFeature) {
      setFeedback({
        type: 'error',
        message: 'Every Engineered Capability needs both a Title and a Description (or clear the unfinished row).',
        liveSlug: '',
      });
      setActiveMode('editor');
      return;
    }

    const incompleteChallenge = formData.challenges.find(
      (c) => (c.title.trim() && !c.solution.trim()) || (!c.title.trim() && c.solution.trim())
    );
    if (incompleteChallenge) {
      setFeedback({
        type: 'error',
        message: 'Every Technical Challenge needs both a Challenge Title and an Engineering Solution (or remove the row).',
        liveSlug: '',
      });
      setActiveMode('editor');
      return;
    }

    const sanitizedImages = (formData.images || [])
      .map((img) => (typeof img === 'string' ? img.trim() : ''))
      .filter(Boolean);
    const coverImageUrl = formData.coverImageUrl?.trim() || sanitizedImages[0] || '';
    const fullImages = Array.from(new Set([coverImageUrl, ...sanitizedImages].filter(Boolean)));

    const sanitizedVideos = (formData.videos || [])
      .map((vid) => (typeof vid === 'string' ? vid.trim() : ''))
      .filter(Boolean);
    const demoVideoUrl = formData.demoVideoUrl?.trim() || sanitizedVideos[0] || '';
    const fullVideos = Array.from(new Set([demoVideoUrl, ...sanitizedVideos].filter(Boolean)));

    const cleanedSlug = slugifyInput(formData.slug);
    const payload = {
      title: trimmedTitle,
      slug: cleanedSlug || undefined,
      category: formData.category.trim(),
      architecture: formData.architecture.trim(),
      shortDescription: trimmedShort,
      fullDescription: trimmedFull,
      coverImageUrl,
      images: fullImages,
      demoVideoUrl,
      videos: fullVideos,
      role: formData.role.trim() || 'Full-Stack Developer',
      duration: formData.duration.trim(),
      liveSiteUrl: formData.liveSiteUrl.trim()
        ? normalizeExternalUrl(formData.liveSiteUrl)
        : '',
      githubRepoUrl: formData.githubRepoUrl.trim()
        ? normalizeExternalUrl(formData.githubRepoUrl)
        : '',
      techStack: normalizedTechStack,
      features: formData.features
        .filter((f) => f.title.trim() && f.description.trim())
        .map((f) => ({
          title: f.title.trim(),
          description: f.description.trim(),
        })),
      challenges: formData.challenges
        .filter((c) => c.title.trim() && c.solution.trim())
        .map((c) => ({
          title: c.title.trim(),
          solution: c.solution.trim(),
        })),
      isFeatured: Boolean(formData.isFeatured),
      isPublished: Boolean(formData.isPublished),
    };

    try {
      if (isEditMode && initialProject?._id) {
        const res = await updateProject({ id: initialProject._id, ...payload }).unwrap();
        const savedSlug = res?.data?.slug || cleanedSlug || initialProject.slug;
        setFeedback({
          type: 'success',
          message: 'Project updated! Your Project Details page is now live with the latest changes.',
          liveSlug: savedSlug,
        });
      } else {
        const res = await createProject(payload).unwrap();
        const created = res?.data;
        if (created?._id) {
          navigate(`/admin/projects/${created._id}/edit`, {
            replace: true,
            state: {
              banner: {
                type: 'success',
                message: 'Project created successfully! Preview it live or keep refining.',
                liveSlug: created.slug,
              },
            },
          });
        } else {
          navigate('/admin/projects');
        }
      }
    } catch (err) {
      const detailedErrors = err?.data?.errors?.map((item) => item.message).join(', ');
      setFeedback({
        type: 'error',
        message: detailedErrors || err?.data?.message || 'Failed to save project. Check inputs.',
        liveSlug: '',
      });
      setActiveMode('editor');
    }
  };

  // Readiness Checklist matching ProjectDetails visual richness
  const totalScreens = Array.from(
    new Set([formData.coverImageUrl, ...(formData.images || [])].map((u) => (u || '').trim()).filter(Boolean))
  ).length;
  const totalVideos = Array.from(
    new Set([formData.demoVideoUrl, ...(formData.videos || [])].map((u) => (u || '').trim()).filter(Boolean))
  ).length;
  const validFeaturesCount = formData.features.filter(
    (f) => f.title.trim() && f.description.trim()
  ).length;
  const validChallengesCount = formData.challenges.filter(
    (c) => c.title.trim() && c.solution.trim()
  ).length;

  const readinessItems = [
    {
      label: 'Title & Core Descriptions',
      done: Boolean(
        formData.title.trim() && formData.shortDescription.trim() && formData.fullDescription.trim()
      ),
      required: true,
    },
    {
      label: 'Primary Cover Screenshot',
      done: Boolean(formData.coverImageUrl.trim()),
    },
    {
      label: 'Multi-Screen Gallery or Demo Video',
      done: totalScreens >= 2 || totalVideos >= 1,
    },
    {
      label: 'Tech Stack Chips (2+ tags)',
      done: normalizedTechStack.length >= 2,
    },
    {
      label: 'Engineered Capabilities',
      done: validFeaturesCount >= 1,
    },
    {
      label: 'Technical Challenges Solved',
      done: validChallengesCount >= 1,
    },
    {
      label: 'Live Demo or GitHub URL',
      done: Boolean(formData.liveSiteUrl.trim() || formData.githubRepoUrl.trim()),
    },
  ];
  const readinessScore = readinessItems.filter((item) => item.done).length;
  const readinessPercent = Math.round((readinessScore / readinessItems.length) * 100);

  const liveSiteHref = normalizeExternalUrl(formData.liveSiteUrl);
  const githubRepoHref = normalizeExternalUrl(formData.githubRepoUrl);

  const jumpToSection = (sectionId) => {
    setActiveMode('editor');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10">
      {/* Sticky Studio Top Bar */}
      <div className="sticky top-0 z-20 -mt-4 sm:-mt-6 lg:-mt-8 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3.5 bg-[#090A0F]/90 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/admin/projects"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition-colors shrink-0"
            >
              <ArrowLeft size={14} />
              <span>Projects</span>
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight truncate">
                  {isEditMode ? 'Edit Case Study' : 'Create New Project'}
                </h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                    formData.isPublished
                      ? 'bg-emerald-950/70 border-emerald-800 text-emerald-300'
                      : 'bg-amber-950/70 border-amber-800 text-amber-300'
                  }`}
                >
                  {formData.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 truncate">
                /projects/{resolvedSlugPreview}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher: Editor vs Live Preview */}
            <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveMode('editor')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeMode === 'editor'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sliders size={13} />
                <span>Editor</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('preview')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeMode === 'preview'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye size={13} />
                <span>Live Preview</span>
              </button>
            </div>

            {isEditMode && initialProject?.slug && (
              <Link
                to={`/projects/${feedback.liveSlug || initialProject.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-semibold transition-colors"
              >
                <span>View Live</span>
                <ExternalLink size={13} />
              </Link>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition-all"
            >
              <Save size={14} />
              <span>
                {isSaving
                  ? 'Saving...'
                  : isEditMode
                    ? 'Save Changes'
                    : formData.isPublished
                      ? 'Publish Project'
                      : 'Save Draft'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div
          role="status"
          className={`p-3.5 rounded-2xl text-xs font-semibold flex flex-wrap items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/80 border border-emerald-800 text-emerald-300'
              : 'bg-red-950/80 border border-red-800 text-red-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            <span>{feedback.message}</span>
          </div>
          {feedback.liveSlug && (
            <Link
              to={`/projects/${feedback.liveSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 text-[11px] font-semibold transition-colors"
            >
              <span>Open Live Case Study</span>
              <ExternalLink size={12} />
            </Link>
          )}
        </div>
      )}

      {/* Main Content Area: Live Preview OR 2-Column Studio Editor */}
      {activeMode === 'preview' ? (
        <CaseStudyPreview draft={formData} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Primary Editor Column */}
          <div className="xl:col-span-8 space-y-6">
            {/* SECTION 01: CORE IDENTITY & LINKS */}
            <section
              id="section-identity"
              className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 space-y-5 scroll-mt-24"
            >
              <div className="pb-3 border-b border-slate-800">
                <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
                  <FileText size={15} className="text-sky-400" />
                  <span>01 · Core Identity, Specs &amp; Links</span>
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Fills the Showcase Header, Project Card, Spec Rows (Role, Timeline, Architecture, Deployment), and CTA pills.
                </p>
              </div>

              {/* Title + Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="project-title"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Project Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="project-title"
                    type="text"
                    required
                    placeholder="e.g. Markitool SaaS Platform"
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="project-slug"
                      className="block text-xs font-semibold text-slate-300"
                    >
                      URL Slug (optional)
                    </label>
                    {formData.title.trim() && (
                      <button
                        type="button"
                        onClick={() => {
                          setSlugTouched(false);
                          setFormData((prev) => ({
                            ...prev,
                            slug: slugifyInput(prev.title),
                          }));
                        }}
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-sky-400 hover:text-sky-300"
                      >
                        <RefreshCw size={10} />
                        <span>Sync from title</span>
                      </button>
                    )}
                  </div>
                  <input
                    id="project-slug"
                    type="text"
                    placeholder="auto-generated-from-title"
                    value={formData.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setFormData((prev) => ({ ...prev, slug: e.target.value }));
                    }}
                    onBlur={() => {
                      if (formData.slug.trim()) {
                        setFormData((prev) => ({ ...prev, slug: slugifyInput(prev.slug) }));
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>
              </div>

              {/* Short Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="project-short-desc"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Short Description (Card &amp; Showcase Summary){' '}
                    <span className="text-rose-400">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-slate-500">
                    {formData.shortDescription.length} chars (ideal 90–180)
                  </span>
                </div>
                <textarea
                  id="project-short-desc"
                  rows={2}
                  required
                  placeholder="Crisp 1–2 sentence executive summary shown on the Projects card and top right of Project Details."
                  value={formData.shortDescription}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, shortDescription: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 resize-none leading-relaxed"
                />
              </div>

              {/* Category Presets + Custom Category */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="project-category"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Case Study Category (Eyebrow &amp; Metadata)
                  </label>
                  <span className="text-[10px] font-mono text-slate-500">
                    Auto fallback: {derivedCategoryPlaceholder}
                  </span>
                </div>
                <input
                  id="project-category"
                  type="text"
                  maxLength={80}
                  placeholder={`Leave blank for "${derivedCategoryPlaceholder}" or pick / type custom`}
                  value={formData.category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {PROJECT_CATEGORY_PRESETS.map((preset) => {
                    const active = formData.category.trim().toLowerCase() === preset.toLowerCase();
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            category: active ? '' : preset,
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                          active
                            ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                            : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Role, Duration, Architecture */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="project-role"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Your Role
                  </label>
                  <input
                    id="project-role"
                    type="text"
                    maxLength={100}
                    placeholder="Lead Full-Stack Developer"
                    value={formData.role}
                    onChange={(e) => setFormData((prev) => ({ ...prev, role: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-duration"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Timeline / Duration
                  </label>
                  <input
                    id="project-duration"
                    type="text"
                    maxLength={60}
                    placeholder="e.g. 3 Months · Q1 2026"
                    value={formData.duration}
                    onChange={(e) => setFormData((prev) => ({ ...prev, duration: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-architecture"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Architecture Summary
                  </label>
                  <input
                    id="project-architecture"
                    type="text"
                    maxLength={120}
                    placeholder={derivedArchPlaceholder}
                    value={formData.architecture}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, architecture: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Live Site URL & GitHub Repo URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="project-live-url"
                    className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5"
                  >
                    <Globe size={13} className="text-emerald-400" />
                    <span>Live Demo URL</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="project-live-url"
                      type="text"
                      placeholder="https://your-app.com"
                      value={formData.liveSiteUrl}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, liveSiteUrl: e.target.value }))
                      }
                      className="flex-1 min-w-0 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 font-mono"
                    />
                    {liveSiteHref && (
                      <a
                        href={liveSiteHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Test Live URL"
                        aria-label="Test Live URL"
                        className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-emerald-400 shrink-0"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="project-github-url"
                    className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5"
                  >
                    <GithubIcon size={13} className="text-slate-200" />
                    <span>GitHub Repository URL</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="project-github-url"
                      type="text"
                      placeholder="https://github.com/username/repo"
                      value={formData.githubRepoUrl}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, githubRepoUrl: e.target.value }))
                      }
                      className="flex-1 min-w-0 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 font-mono"
                    />
                    {githubRepoHref && (
                      <a
                        href={githubRepoHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Test GitHub URL"
                        aria-label="Test GitHub URL"
                        className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 shrink-0"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 02: VISUAL SHOWCASE MEDIA */}
            <section
              id="section-media"
              className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 scroll-mt-24"
            >
              <MediaGallerySection
                coverImageUrl={formData.coverImageUrl}
                images={formData.images}
                demoVideoUrl={formData.demoVideoUrl}
                videos={formData.videos}
                onCoverChange={(url) => setFormData((prev) => ({ ...prev, coverImageUrl: url }))}
                onImagesChange={(nextImages) =>
                  setFormData((prev) => ({ ...prev, images: nextImages }))
                }
                onBatchImagesAdd={(newUrls) =>
                  setFormData((prev) => {
                    const currentCover = (prev.coverImageUrl || '').trim();
                    const existingAdditional = (prev.images || [])
                      .map((u) => (u || '').trim())
                      .filter((u) => u && u !== currentCover);

                    if (!currentCover) {
                      const nextCover = newUrls[0] || '';
                      const rest = Array.from(
                        new Set([
                          ...existingAdditional,
                          ...newUrls.slice(1).filter((u) => u && u !== nextCover),
                        ])
                      );
                      return {
                        ...prev,
                        coverImageUrl: nextCover,
                        images: rest,
                      };
                    }

                    const merged = Array.from(
                      new Set([
                        ...existingAdditional,
                        ...newUrls.filter((u) => u && u !== currentCover),
                      ])
                    );
                    return {
                      ...prev,
                      images: merged,
                    };
                  })
                }
                onDemoVideoChange={(url) =>
                  setFormData((prev) => ({ ...prev, demoVideoUrl: url }))
                }
                onVideosChange={(nextVideos) =>
                  setFormData((prev) => ({ ...prev, videos: nextVideos }))
                }
              />
            </section>

            {/* SECTION 03: TECH STACK & METADATA */}
            <section
              id="section-stack"
              className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 scroll-mt-24"
            >
              <TechStackPicker
                value={formData.techStack}
                onChange={(nextStack) =>
                  setFormData((prev) => ({ ...prev, techStack: nextStack }))
                }
                projectPreview={formData}
              />
            </section>

            {/* SECTION 04: OVERVIEW, CAPABILITIES & TECHNICAL CHALLENGES */}
            <section
              id="section-narrative"
              className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 space-y-6 scroll-mt-24"
            >
              <div className="pb-3 border-b border-slate-800">
                <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
                  <BookOpen size={15} className="text-sky-400" />
                  <span>04 · Overview, Capabilities &amp; Technical Challenges</span>
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Powers the entire Case Study Body card on Project Details (About the Project, Key Highlights, and Technical Challenges Solved).
                </p>
              </div>

              {/* Full Overview Narrative */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="project-full-desc"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    About the Project (Full Engineering Walkthrough){' '}
                    <span className="text-rose-400">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-slate-500">
                    Line breaks &amp; paragraphs preserved
                  </span>
                </div>
                <textarea
                  id="project-full-desc"
                  rows={6}
                  required
                  placeholder="Describe the problem statement, system architecture, data flow, and production impact. Use blank lines to separate paragraphs cleanly."
                  value={formData.fullDescription}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, fullDescription: e.target.value }))
                  }
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 leading-relaxed"
                />
              </div>

              {/* Engineered Capabilities (features) */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-sky-400" />
                      <span>Engineered Capabilities / Key Highlights ({validFeaturesCount})</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Rendered as numbered 01, 02, 03 highlights on Project Details. (If left blank, Project Details generates automatic highlights from Tech Stack.)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-xs font-semibold transition-colors"
                  >
                    <Plus size={13} />
                    <span>Add Capability</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.features.map((feature, idx) => (
                    <div
                      key={feature.tempId}
                      className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-sky-400">
                          {String(idx + 1).padStart(2, '0')} · Capability
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveFeature(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move capability up"
                            className="p-1 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 disabled:opacity-30"
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveFeature(idx, 1)}
                            disabled={idx === formData.features.length - 1}
                            aria-label="Move capability down"
                            className="p-1 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 disabled:opacity-30"
                          >
                            <ArrowDown size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFeature(idx)}
                            aria-label="Remove capability"
                            className="p-1 rounded-lg text-rose-400 hover:bg-rose-950/60"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        placeholder="Capability Title (e.g. Role-Based Auth & JWT Rotation)"
                        value={feature.title}
                        onChange={(e) => handleFeatureChange(idx, 'title', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500"
                      />
                      <textarea
                        rows={2}
                        placeholder="Explain how it works technically and what user/system outcome it delivers..."
                        value={feature.description}
                        onChange={(e) => handleFeatureChange(idx, 'description', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 resize-none leading-relaxed"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Challenges Solved (challenges) */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Wrench size={14} className="text-amber-400" />
                      <span>Technical Challenges Solved ({validChallengesCount})</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Optional deep-dive block rendered directly below Engineered Capabilities on Project Details.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddChallenge}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 border border-amber-800/70 text-amber-300 text-xs font-semibold transition-colors"
                  >
                    <Plus size={13} />
                    <span>Add Challenge</span>
                  </button>
                </div>

                {formData.challenges.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-slate-950/40 border border-dashed border-slate-800 text-center text-xs text-slate-500">
                    No technical challenges added yet. Click <span className="text-amber-300 font-semibold">+ Add Challenge</span> to showcase tough engineering problems you solved.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formData.challenges.map((challenge, idx) => (
                      <div
                        key={challenge.tempId}
                        className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-amber-400">
                            {String(idx + 1).padStart(2, '0')} · Challenge &amp; Solution
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveChallenge(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move challenge up"
                              className="p-1 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 disabled:opacity-30"
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveChallenge(idx, 1)}
                              disabled={idx === formData.challenges.length - 1}
                              aria-label="Move challenge down"
                              className="p-1 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 disabled:opacity-30"
                            >
                              <ArrowDown size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveChallenge(idx)}
                              aria-label="Remove challenge"
                              className="p-1 rounded-lg text-rose-400 hover:bg-rose-950/60"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder="Challenge Title (e.g. Preventing Duplicate Webhook Charges)"
                          value={challenge.title}
                          onChange={(e) => handleChallengeChange(idx, 'title', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                        />
                        <textarea
                          rows={2}
                          placeholder="Engineering solution implemented and measurable outcome..."
                          value={challenge.solution}
                          onChange={(e) => handleChallengeChange(idx, 'solution', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Sticky Inspector & Publishing Rail */}
          <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-24">
            {/* Publishing & Showcase Flags */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono border-b border-slate-800 pb-2.5">
                Visibility &amp; Showcase
              </h3>

              <label className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <div>
                  <span className="text-xs font-semibold text-slate-100 block">
                    Published (Publicly Visible)
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Shows this case study in the public /projects directory.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, isPublished: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 shrink-0"
                />
              </label>

              <label className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <div>
                  <span className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                    <Sparkles size={12} className="text-sky-400" />
                    <span>Featured Case Study</span>
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Highlights this project with the Featured badge on Projects cards.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, isFeatured: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0 shrink-0"
                />
              </label>
            </div>

            {/* Case Study Readiness Checklist */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                  Case Study Readiness
                </h3>
                <span className="font-mono text-xs font-bold text-sky-400">
                  {readinessScore}/{readinessItems.length}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${readinessPercent}%` }}
                />
              </div>

              <ul className="space-y-2 text-xs">
                {readinessItems.map((item) => (
                  <li key={item.label} className="flex items-center gap-2">
                    {item.done ? (
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                    ) : (
                      <Circle size={14} className="text-slate-600 shrink-0" />
                    )}
                    <span className={item.done ? 'text-slate-200' : 'text-slate-400'}>
                      {item.label}
                      {item.required && !item.done && (
                        <span className="text-rose-400 ml-1 text-[10px]">(Required)</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setActiveMode('preview')}
                className="w-full py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Eye size={14} />
                <span>Inspect Live Case Study Preview</span>
              </button>
            </div>

            {/* Section Quick Jump */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono pb-1">
                Jump to Section
              </h3>
              {[
                { id: 'section-identity', label: '01 · Core Identity & Links' },
                { id: 'section-media', label: '02 · Visual Showcase Media' },
                { id: 'section-stack', label: '03 · Tech Stack & Metadata' },
                { id: 'section-narrative', label: '04 · Narrative, Highlights & Challenges' },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpToSection(sec.id)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/80 text-xs text-slate-300 hover:text-white font-medium transition-colors"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </form>
  );
};

export const ProjectEditor = () => {
  const { id } = useParams();
  const location = useLocation();
  const isEditMode = Boolean(id);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const {
    data: project,
    isLoading,
    isError,
  } = useGetProjectByIdQuery(id, {
    skip: !isEditMode || !isAuthenticated,
  });

  if (isEditMode && isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 space-y-6">
            <Skeleton className="h-72 w-full rounded-3xl" />
            <Skeleton className="h-72 w-full rounded-3xl" />
          </div>
          <div className="xl:col-span-4 space-y-5">
            <Skeleton className="h-52 w-full rounded-3xl" />
            <Skeleton className="h-64 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isEditMode && (isError || !project)) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-10 text-center space-y-4">
        <h1 className="text-xl font-bold text-white">Project Not Found</h1>
        <p className="text-xs text-slate-400">
          This project may have been deleted or its ID is invalid.
        </p>
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
        >
          <ArrowLeft size={14} />
          <span>Back to Manage Projects</span>
        </Link>
      </div>
    );
  }

  const formKey = isEditMode
    ? `${project._id}-${project.updatedAt || ''}`
    : 'new-project-studio';

  return (
    <ProjectEditorForm
      key={formKey}
      initialProject={isEditMode ? project : null}
      isEditMode={isEditMode}
      initialBanner={location.state?.banner || null}
    />
  );
};

export default ProjectEditor;
