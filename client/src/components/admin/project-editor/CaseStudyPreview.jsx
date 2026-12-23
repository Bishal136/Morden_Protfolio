import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  Layers,
  Play,
  Sparkles,
} from 'lucide-react';
import { GithubIcon } from '../../common/SocialIcons';
import VideoPlayer from '../../common/VideoPlayer';
import { normalizeTags } from '../../../utils/tagNormalizer';
import { normalizeExternalUrl, resolveMediaUrl } from '../../../config/siteConfig';
import {
  PROJECT_DETAILS_COPY,
  deriveArchitectureSummary,
  deriveProjectCategory,
  buildProjectMetadataRows,
  buildFallbackCapabilities,
  getProjectDomainLabel,
} from '../../../data/projectPresentation';

export const CaseStudyPreview = ({ draft }) => {
  const [previewSurface, setPreviewSurface] = useState('details'); // 'details' | 'card'
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  const normalizedTechStack = normalizeTags(draft.techStack || []);
  const allImages = Array.from(
    new Set([draft.coverImageUrl, ...(draft.images || [])].map((u) => (u || '').trim()).filter(Boolean))
  );
  const allVideos = Array.from(
    new Set([draft.demoVideoUrl, ...(draft.videos || [])].map((u) => (u || '').trim()).filter(Boolean))
  );

  const mediaItems = [
    ...allVideos.map((url, idx) => ({
      id: `vid-${idx}`,
      type: 'video',
      url,
      title: allVideos.length > 1 ? `Demo ${idx + 1}` : 'Walkthrough',
      badge: 'VIDEO',
    })),
    ...allImages.map((url, idx) => ({
      id: `img-${idx}`,
      type: 'image',
      url,
      title: idx === 0 ? 'Overview' : `Screen ${idx + 1}`,
      badge: 'SCREEN',
    })),
  ];

  const safeIndex = mediaItems.length > 0 ? Math.min(activeMediaIndex, mediaItems.length - 1) : 0;
  const currentMedia = mediaItems[safeIndex] || null;

  const liveSiteHref = normalizeExternalUrl(draft.liveSiteUrl);
  const githubRepoHref = normalizeExternalUrl(draft.githubRepoUrl);
  const domainLabel = getProjectDomainLabel({ liveSiteUrl: liveSiteHref });
  const categoryLabel = deriveProjectCategory(normalizedTechStack, draft).toUpperCase();
  const architectureSummary = deriveArchitectureSummary(draft, normalizedTechStack);
  const metadataRows = buildProjectMetadataRows(draft, normalizedTechStack);

  const customFeatures = (draft.features || []).filter(
    (f) => f.title?.trim() && f.description?.trim()
  );
  const capabilities =
    customFeatures.length > 0
      ? customFeatures
      : buildFallbackCapabilities(normalizedTechStack);
  const challenges = (draft.challenges || []).filter(
    (c) => c.title?.trim() && c.solution?.trim()
  );

  const specRows = [
    { label: 'Role', value: draft.role?.trim() || 'Lead Full-Stack Developer' },
    ...(draft.duration?.trim() ? [{ label: 'Timeline', value: draft.duration.trim() }] : []),
    { label: 'Architecture', value: architectureSummary },
    {
      label: 'Deployment',
      value: liveSiteHref
        ? domainLabel
        : githubRepoHref
          ? 'GitHub Repository'
          : 'Internal Deployment',
    },
  ];

  const displayTitle = draft.title?.trim() || 'Untitled Engineering Project';
  const displayShortDesc =
    draft.shortDescription?.trim() ||
    'Write a crisp 1-2 sentence summary to introduce this case study on the Projects page and Showcase header.';
  const displayFullDesc =
    draft.fullDescription?.trim() ||
    'Your full architecture walkthrough and project narrative will render here with paragraph line-breaks preserved.';

  return (
    <div className="space-y-4">
      {/* Preview Surface Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 border border-slate-800 rounded-2xl p-3">
        <div>
          <span className="text-xs font-bold text-white block">
            Live Public Site Preview
          </span>
          <span className="text-[11px] text-slate-400">
            Exact visual mirror of how visitors will see this project on your Apple-light public portfolio.
          </span>
        </div>

        <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setPreviewSurface('details')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              previewSurface === 'details'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Project Details (/projects/:slug)
          </button>
          <button
            type="button"
            onClick={() => setPreviewSurface('card')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              previewSurface === 'card'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Projects Card (/projects)
          </button>
        </div>
      </div>

      {/* Light-Mode Public Canvas Frame */}
      <div className="[color-scheme:light] rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl bg-white text-[#1D1D1F]">
        {previewSurface === 'card' ? (
          <div className="bg-[#F5F5F7] p-6 sm:p-10 flex justify-center">
            <article className="w-full max-w-[520px] apple-glossy-card rounded-[22px] p-5 flex flex-col justify-between space-y-4">
              {/* Browser Frame */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-[#F5F5F7] border border-black/[0.06]">
                <div className="absolute top-0 inset-x-0 h-7 bg-white/90 backdrop-blur-md border-b border-black/[0.05] z-10 flex items-center px-3 justify-between gap-2">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-[#FF5F56]/90" />
                    <span className="w-2 h-2 rounded-full bg-[#FFBD2E]/90" />
                    <span className="w-2 h-2 rounded-full bg-[#27C93F]/90" />
                  </div>
                  <span className="text-[10.5px] font-mono text-[#6E6E73] truncate max-w-[180px]">
                    {domainLabel || 'Case Study'}
                  </span>
                  {draft.isFeatured ? (
                    <span className="inline-flex items-center gap-1 bg-[#0071E3]/[0.10] border border-[#0071E3]/15 text-[#0066CC] text-[9.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 leading-none">
                      <Sparkles size={9} />
                      Featured
                    </span>
                  ) : (
                    <div className="w-8 shrink-0" />
                  )}
                </div>

                {allImages[0] ? (
                  <img
                    src={resolveMediaUrl(allImages[0])}
                    alt={displayTitle}
                    className="w-full h-full object-cover object-top pt-7"
                  />
                ) : (
                  <div className="w-full h-full pt-7 flex flex-col items-center justify-center text-[#86868B] text-xs font-mono gap-1.5">
                    <Layers size={20} />
                    <span>Upload Cover Image</span>
                  </div>
                )}
              </div>

              {/* Card Metadata */}
              <div className="space-y-2.5">
                <div className="text-[12px] font-medium text-[#6E6E73]">
                  {draft.role?.trim() || 'Lead Full-Stack Developer'}
                  {draft.duration?.trim() ? `  ·  ${draft.duration.trim()}` : ''}
                </div>
                <h3 className="font-display text-[20px] font-bold tracking-[-0.022em] text-[#1D1D1F] leading-[1.24]">
                  {displayTitle}
                </h3>
                <p className="text-[13.5px] text-[#515154] leading-[1.58] line-clamp-2">
                  {displayShortDesc}
                </p>

                {normalizedTechStack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {normalizedTechStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 bg-[#F5F5F7] border border-black/[0.06] text-[#424245] text-[11px] font-medium rounded-full"
                      >
                        {tech}
                      </span>
                    ))}
                    {normalizedTechStack.length > 4 && (
                      <span className="px-2.5 py-0.5 bg-[#F5F5F7] border border-black/[0.06] text-[#6E6E73] text-[11px] font-mono rounded-full">
                        +{normalizedTechStack.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3.5 border-t border-black/[0.06] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {liveSiteHref && (
                    <span className="h-[34px] px-3 rounded-full apple-glossy-pill-light text-[#1D1D1F] text-[12px] font-medium inline-flex items-center gap-1.5">
                      <span>Live Demo</span>
                      <ExternalLink size={12} className="opacity-70" />
                    </span>
                  )}
                  {githubRepoHref && (
                    <span className="h-[34px] px-3 rounded-full apple-glossy-pill-light text-[#424245] text-[12px] font-medium inline-flex items-center gap-1.5">
                      <GithubIcon size={13} />
                      {!liveSiteHref && <span>GitHub Repo</span>}
                    </span>
                  )}
                </div>
                <span className="h-[36px] px-4 rounded-full apple-glossy-pill-dark text-white text-[12.5px] font-medium inline-flex items-center gap-1.5">
                  <span>Case Study →</span>
                </span>
              </div>
            </article>
          </div>
        ) : (
          <div>
            {/* Band 1: Breadcrumb & Unified Showcase Box */}
            <div className="bg-white p-5 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 font-mono text-[11.5px] font-medium text-[#6E6E73]">
                <span className="inline-flex items-center gap-1">
                  <ArrowLeft size={12} />
                  <span>{PROJECT_DETAILS_COPY.breadcrumbRoot}</span>
                </span>
                <span className="text-[#86868B]">/</span>
                <span className="text-[#1D1D1F] truncate">{displayTitle}</span>
              </div>

              <div className="apple-glossy-card rounded-[22px] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
                {/* Left Gallery */}
                <div className="lg:col-span-7 lg:pr-6 flex flex-col justify-between gap-3.5 min-w-0">
                  <div className="rounded-[14px] bg-[#F5F5F7] border border-black/[0.06] p-3 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1D1D1F] text-white font-mono text-[10px] font-semibold">
                        {mediaItems.length > 0
                          ? `${safeIndex + 1} / ${mediaItems.length} · ${currentMedia?.badge}`
                          : 'PREVIEW'}
                      </span>
                      {domainLabel && (
                        <span className="text-[11px] font-mono text-[#6E6E73] truncate">
                          {domainLabel}
                        </span>
                      )}
                    </div>

                    <div className="relative aspect-video w-full rounded-[11px] overflow-hidden bg-[#141416] border border-black/[0.08]">
                      {currentMedia?.type === 'video' ? (
                        <VideoPlayer
                          videoUrl={currentMedia.url}
                          fallbackImageUrl={allImages[0]}
                          title={currentMedia.title}
                        />
                      ) : currentMedia?.type === 'image' ? (
                        <img
                          src={resolveMediaUrl(currentMedia.url)}
                          alt={currentMedia.title}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#86868B] text-xs font-mono gap-2 p-6 text-center">
                          <Layers size={22} />
                          <span>Add Cover Image or Walkthrough Video</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {mediaItems.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {mediaItems.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveMediaIndex(idx)}
                          className={`rounded-[10px] p-1.5 border text-center transition-colors ${
                            idx === safeIndex
                              ? 'bg-white border-[#1D1D1F] shadow-sm text-[#1D1D1F]'
                              : 'bg-[#F5F5F7] border-black/[0.06] text-[#6E6E73]'
                          }`}
                        >
                          <div className="aspect-[16/9] w-full rounded-[6px] overflow-hidden bg-white border border-black/[0.06]">
                            {item.type === 'video' ? (
                              <div className="w-full h-full bg-[#1D1D1F] flex items-center justify-center">
                                <Play size={10} className="fill-white text-white" />
                              </div>
                            ) : (
                              <img
                                src={resolveMediaUrl(item.url)}
                                alt={item.title}
                                className="w-full h-full object-cover object-top"
                              />
                            )}
                          </div>
                          <span className="block font-mono text-[9.5px] truncate mt-1">
                            {item.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Info Panel */}
                <div className="lg:col-span-5 lg:pl-6 lg:border-l lg:border-black/[0.07] pt-5 lg:pt-0 border-t lg:border-t-0 border-black/[0.07] flex flex-col justify-between gap-5 min-w-0">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#0066CC] truncate">
                        {categoryLabel} · {PROJECT_DETAILS_COPY.caseStudyLabel}
                      </span>
                      {liveSiteHref && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-[#424245] shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                          {PROJECT_DETAILS_COPY.liveStatusLabel}
                        </span>
                      )}
                    </div>

                    <h1 className="font-display text-[24px] font-bold tracking-[-0.03em] leading-[1.16] text-[#1D1D1F] mt-2">
                      {displayTitle}
                    </h1>
                    <p className="text-[13.5px] text-[#515154] leading-[1.6] mt-2">
                      {displayShortDesc}
                    </p>

                    <div className="mt-4 border-t border-black/[0.07] divide-y divide-black/[0.05] text-[12.5px]">
                      {specRows.map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-4 py-2">
                          <span className="text-[#6E6E73] shrink-0">{row.label}</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {normalizedTechStack.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-black/[0.05]">
                        <span className="font-mono text-[9.5px] font-semibold tracking-[0.12em] uppercase text-[#86868B] block mb-2">
                          {PROJECT_DETAILS_COPY.stackEyebrow}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {normalizedTechStack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 rounded-[7px] bg-[#F5F5F7] border border-black/[0.06] font-mono text-[10.5px] font-medium text-[#1D1D1F]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {(liveSiteHref || githubRepoHref) && (
                    <div
                      className={`grid gap-2.5 pt-1 ${
                        liveSiteHref && githubRepoHref ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {liveSiteHref && (
                        <span className="h-[42px] rounded-full apple-glossy-pill-dark text-white text-[13px] font-medium flex items-center justify-center gap-1.5">
                          <span>{PROJECT_DETAILS_COPY.liveDemoCta}</span>
                          <ArrowUpRight size={14} />
                        </span>
                      )}
                      {githubRepoHref && (
                        <span className="h-[42px] rounded-full apple-glossy-pill-light text-[#1D1D1F] text-[13px] font-medium flex items-center justify-center gap-1.5">
                          <GithubIcon size={14} />
                          <span>{PROJECT_DETAILS_COPY.githubRepoCta}</span>
                          <ArrowUpRight size={13} />
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Band 2: Split Case Study Body */}
            <div className="bg-[#F5F5F7] border-t border-black/[0.05] p-5 sm:p-8">
              <div className="apple-glossy-card rounded-[22px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0">
                <div className="lg:col-span-5 lg:pr-8 flex flex-col justify-between gap-6 min-w-0">
                  <div>
                    <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
                      {PROJECT_DETAILS_COPY.overviewEyebrow}
                    </span>
                    <h2 className="font-display text-[20px] font-bold tracking-[-0.022em] text-[#1D1D1F] mt-1">
                      {PROJECT_DETAILS_COPY.overviewTitle}
                    </h2>
                    <p className="text-[13.5px] text-[#515154] leading-[1.68] mt-3 whitespace-pre-line">
                      {displayFullDesc}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-black/[0.07]">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
                      {PROJECT_DETAILS_COPY.metadataEyebrow}
                    </span>
                    <div className="mt-2.5 border-t border-black/[0.06] divide-y divide-black/[0.05] text-[12.5px]">
                      {metadataRows.map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-4 py-2">
                          <span className="text-[#6E6E73] shrink-0">{row.label}</span>
                          <span className="font-medium text-[#1D1D1F] text-right truncate">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 lg:pl-8 lg:border-l lg:border-black/[0.07] pt-6 lg:pt-0 border-t lg:border-t-0 border-black/[0.07] space-y-6 min-w-0">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
                        {PROJECT_DETAILS_COPY.highlightsEyebrow}
                      </span>
                      {customFeatures.length === 0 && capabilities.length > 0 && (
                        <span className="text-[10px] font-mono text-[#6E6E73] bg-[#F5F5F7] px-2 py-0.5 rounded-full">
                          Auto-derived from Tech Stack
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-[20px] font-bold tracking-[-0.022em] text-[#1D1D1F] mt-1">
                      {PROJECT_DETAILS_COPY.highlightsTitle}
                    </h2>

                    {capabilities.length > 0 ? (
                      <div className="mt-3 border-t border-black/[0.07] divide-y divide-black/[0.06]">
                        {capabilities.map((feature, idx) => (
                          <div key={idx} className="py-3.5 flex items-start gap-4">
                            <span className="w-7 shrink-0 pt-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#86868B]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-display text-[14.5px] font-semibold text-[#1D1D1F]">
                                {feature.title}
                              </h3>
                              <p className="text-[13px] text-[#515154] leading-[1.6] mt-0.5">
                                {feature.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 p-4 rounded-[14px] bg-[#F5F5F7] border border-black/[0.05] text-[13px] text-[#515154]">
                        Add custom Engineered Capabilities or Tech Stack tags to populate this section.
                      </div>
                    )}
                  </div>

                  {challenges.length > 0 && (
                    <div className="pt-5 border-t border-black/[0.07] space-y-2.5">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
                        {PROJECT_DETAILS_COPY.challengesTitle}
                      </span>
                      <div className="divide-y divide-black/[0.06]">
                        {challenges.map((challenge, idx) => (
                          <div key={idx} className="py-3 flex items-start gap-4">
                            <span className="w-7 shrink-0 pt-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#86868B]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="flex-1 min-w-0">
                              <span className="font-display text-[14px] font-semibold text-[#1D1D1F] block">
                                {challenge.title}
                              </span>
                              <span className="text-[12.5px] text-[#515154] leading-[1.58] mt-0.5 block">
                                {challenge.solution}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseStudyPreview;
