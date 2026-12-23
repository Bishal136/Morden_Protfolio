import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Layers,
  Play,
  Image as ImageIcon,
  Maximize2,
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { GithubIcon } from '../components/common/SocialIcons';
import SectionNavigator from '../components/common/SectionNavigator';
import { useGetProjectBySlugQuery } from '../features/projects/projectsApiSlice';
import VideoPlayer from '../components/common/VideoPlayer';
import { normalizeTags } from '../utils/tagNormalizer';
import { normalizeExternalUrl, resolveMediaUrl } from '../config/siteConfig';
import useDocumentTitle from '../hooks/useDocumentTitle';
import {
  PROJECT_DETAILS_COPY,
  deriveArchitectureSummary,
  deriveProjectCategory,
  buildProjectMetadataRows,
  buildFallbackCapabilities,
  getProjectDomainLabel,
} from '../data/projectPresentation';
import {
  APPLE_SPRING_SNAPPY,
  APPLE_VIEWPORT,
  cardDepthReveal,
} from '../utils/appleMotion';

const MotionDiv = motion.div;
const MotionButton = motion.button;
const MotionImg = motion.img;

const dedupeUrls = (candidates) =>
  Array.from(
    new Set(
      candidates
        .map((url) => (typeof url === 'string' ? url.trim() : ''))
        .filter(Boolean)
    )
  );

const buildMediaItems = (videos, images) => {
  const items = [];
  videos.forEach((url, idx) => {
    items.push({
      id: `vid-${idx}`,
      type: 'video',
      url,
      title: videos.length > 1 ? `Demo ${idx + 1}` : 'Walkthrough',
      badge: 'VIDEO',
      videoIndex: idx,
    });
  });
  images.forEach((url, idx) => {
    items.push({
      id: `img-${idx}`,
      type: 'image',
      url,
      title: idx === 0 ? 'Overview' : `Screen ${idx + 1}`,
      badge: 'SCREEN',
      imageIndex: idx,
    });
  });
  return items;
};

/**
 * Left gallery column inside 03 / Project Showcase Box
 */
const ShowcaseMediaGallery = ({
  project,
  mediaList,
  allVideos,
  allImages,
  safeMediaIndex,
  setActiveMediaIndex,
  openLightboxAtImage,
  handlePrevMedia,
  handleNextMedia,
}) => {
  const currentMedia = mediaList[safeMediaIndex] || null;
  const domainLabel = getProjectDomainLabel(project);

  return (
    <div className="lg:col-span-7 lg:pr-6 flex flex-col justify-between gap-3.5 min-w-0">
      {/* Main Preview Stage */}
      <div className="rounded-[14px] bg-[#F5F5F7] border border-black/[0.06] p-2.5 sm:p-3.5 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1D1D1F] text-white font-mono text-[10px] font-semibold tracking-wide shrink-0">
              {mediaList.length > 0
                ? `${safeMediaIndex + 1} / ${mediaList.length} · ${currentMedia?.badge}`
                : 'PREVIEW'}
            </span>
            {domainLabel && (
              <span className="text-[11px] font-mono text-[#6E6E73] truncate hidden sm:inline">
                {domainLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {allVideos.length > 0 && allImages.length > 0 && (
              <div className="inline-flex rounded-full p-0.5 bg-[#ECEDF1] border border-black/[0.05]">
                <button
                  type="button"
                  onClick={() => {
                    const firstVideoIndex = mediaList.findIndex(
                      (m) => m.type === 'video'
                    );
                    if (firstVideoIndex !== -1) setActiveMediaIndex(firstVideoIndex);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-all cursor-pointer active:scale-[0.97] ${
                    currentMedia?.type === 'video'
                      ? 'apple-glossy-pill-light text-[#1D1D1F]'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Play size={10} />
                  <span>Videos ({allVideos.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const firstImgIndex = mediaList.findIndex(
                      (m) => m.type === 'image'
                    );
                    if (firstImgIndex !== -1) setActiveMediaIndex(firstImgIndex);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-all cursor-pointer active:scale-[0.97] ${
                    currentMedia?.type === 'image'
                      ? 'apple-glossy-pill-light text-[#1D1D1F]'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <ImageIcon size={10} />
                  <span>Screens ({allImages.length})</span>
                </button>
              </div>
            )}

            {allImages.length > 0 && (
              <button
                type="button"
                onClick={() => openLightboxAtImage(currentMedia?.imageIndex ?? 0)}
                className="w-7 h-7 rounded-full apple-glossy-pill-light text-[#424245] hover:text-[#1D1D1F] flex items-center justify-center transition-all active:scale-[0.95] cursor-pointer"
                title="Inspect Fullscreen"
                aria-label="Inspect Fullscreen Image"
              >
                <Maximize2 size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Framed App Preview Viewport */}
        <div className="relative aspect-[16/10] sm:aspect-video w-full rounded-[11px] overflow-hidden bg-[#141416] border border-black/[0.08] shadow-[0_6px_24px_-8px_rgba(15,23,42,0.12)] group">
          {currentMedia?.type === 'video' ? (
            <VideoPlayer
              videoUrl={currentMedia.url}
              fallbackImageUrl={allImages[0] || project.coverImageUrl}
              title={currentMedia.title}
              onExpandImage={() => openLightboxAtImage(0)}
            />
          ) : currentMedia?.type === 'image' ? (
            <div
              onClick={() => openLightboxAtImage(currentMedia.imageIndex ?? 0)}
              className="relative w-full h-full cursor-pointer overflow-hidden group/img"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openLightboxAtImage(currentMedia.imageIndex ?? 0);
                }
              }}
              aria-label={`Enlarge screenshot for ${project.title}`}
            >
              <img
                src={resolveMediaUrl(currentMedia.url)}
                alt={`${project.title} ${currentMedia.title}`}
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover/img:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-black/5 group-hover/img:bg-black/28 transition-colors flex items-center justify-center">
                <div className="px-3.5 py-1.5 rounded-full apple-glass border border-white/60 text-[#1D1D1F] flex items-center gap-1.5 text-xs font-semibold shadow-xl opacity-0 group-hover/img:opacity-100 scale-95 group-hover/img:scale-100 transition-all">
                  <ZoomIn size={13} className="text-[#0071E3]" />
                  <span>Inspect Fullscreen</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#86868B] text-xs font-mono space-y-2 p-6 text-center">
              <Layers size={22} />
              <span>Visual Architecture Asset Available on Request</span>
            </div>
          )}

          {mediaList.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevMedia();
                }}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full apple-glass border border-white/60 text-[#1D1D1F] opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all shadow-md hover:scale-110 flex items-center justify-center cursor-pointer"
                title="Previous asset"
                aria-label="Previous media asset"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextMedia();
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full apple-glass border border-white/60 text-[#1D1D1F] opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all shadow-md hover:scale-110 flex items-center justify-center cursor-pointer"
                title="Next asset"
                aria-label="Next media asset"
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Penpot 4-Slot Horizontal Thumbnail Strip */}
      {mediaList.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {mediaList.map((item, idx) => {
            const isActive = idx === safeMediaIndex;
            return (
              <MotionButton
                key={item.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={APPLE_SPRING_SNAPPY}
                onClick={() => setActiveMediaIndex(idx)}
                className={`rounded-[10px] p-1.5 border text-center transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white border-[#1D1D1F] shadow-[0_2px_10px_rgba(15,23,42,0.08)] text-[#1D1D1F]'
                    : 'bg-[#F5F5F7]/90 border-black/[0.06] text-[#6E6E73] opacity-85 hover:opacity-100 hover:bg-white hover:border-black/[0.15]'
                }`}
                title={item.title}
              >
                <div className="aspect-[16/9] w-full rounded-[6px] overflow-hidden bg-white border border-black/[0.06]">
                  {item.type === 'video' ? (
                    <div className="w-full h-full bg-[#1D1D1F] flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-white/15 text-white flex items-center justify-center">
                        <Play size={10} className="fill-white" />
                      </div>
                    </div>
                  ) : (
                    <img
                      src={resolveMediaUrl(item.url)}
                      alt={item.title}
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </div>
                <span
                  className={`block font-mono text-[9.5px] truncate mt-1.5 px-1 ${
                    isActive ? 'font-semibold text-[#1D1D1F]' : 'font-medium text-[#6E6E73]'
                  }`}
                >
                  {item.title}
                </span>
              </MotionButton>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * Right project specification & CTA panel inside 03 / Project Showcase Box
 */
const ShowcaseInfoPanel = ({ project, normalizedTechStack }) => {
  const categoryLabel = deriveProjectCategory(normalizedTechStack, project).toUpperCase();
  const architectureSummary = deriveArchitectureSummary(project, normalizedTechStack);
  const deploymentLabel = project.liveSiteUrl
    ? getProjectDomainLabel(project)
    : project.githubRepoUrl
      ? 'GitHub Repository'
      : 'Internal Deployment';

  const specRows = [
    { label: 'Role', value: project.role || 'Lead Full-Stack Developer' },
    ...(project.duration ? [{ label: 'Timeline', value: project.duration }] : []),
    { label: 'Architecture', value: architectureSummary },
    { label: 'Deployment', value: deploymentLabel },
  ];

  const liveSiteHref = normalizeExternalUrl(project.liveSiteUrl);
  const githubRepoHref = normalizeExternalUrl(project.githubRepoUrl);
  const hasBothCtas = Boolean(liveSiteHref && githubRepoHref);

  return (
    <div className="lg:col-span-5 lg:pl-6 lg:border-l lg:border-black/[0.07] pt-5 lg:pt-0 border-t lg:border-t-0 border-black/[0.07] flex flex-col justify-between gap-5 min-w-0">
      <div>
        {/* Eyebrow + Live Dot Row */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#0066CC] truncate">
            {categoryLabel} · {PROJECT_DETAILS_COPY.caseStudyLabel}
          </span>
          {liveSiteHref && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-[#424245] shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shadow-[0_0_0_3px_rgba(22,163,74,0.16)]" />
              {PROJECT_DETAILS_COPY.liveStatusLabel}
            </span>
          )}
        </div>

        {/* Project Title & Short Summary */}
        <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-[-0.03em] leading-[1.16] text-[#1D1D1F] mt-2">
          {project.title}
        </h1>
        <p className="text-[13.5px] sm:text-[14px] text-[#515154] leading-[1.6] mt-2.5">
          {project.shortDescription || project.fullDescription}
        </p>

        {/* Key Spec Rows */}
        <div className="mt-4 border-t border-black/[0.07] divide-y divide-black/[0.05] text-[12.5px]">
          {specRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 py-2.5"
            >
              <span className="text-[#6E6E73] font-normal shrink-0">
                {row.label}
              </span>
              <span className="font-medium text-[#1D1D1F] text-right truncate">
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {/* Inline Tech Stack Chips */}
        {normalizedTechStack.length > 0 && (
          <div className="mt-4 pt-3 border-t border-black/[0.05]">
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

      {/* Side-by-Side Primary Action Pills */}
      {(liveSiteHref || githubRepoHref) && (
        <div
          className={`grid gap-2.5 pt-1 ${
            hasBothCtas ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {liveSiteHref && (
            <a
              href={liveSiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative overflow-hidden h-[44px] rounded-full apple-glossy-pill-dark text-white text-[13.5px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-[180%] group-hover:translate-x-[260%] transition-transform duration-700"
              />
              <span className="relative z-10">{PROJECT_DETAILS_COPY.liveDemoCta}</span>
              <ArrowUpRight size={15} className="relative z-10" />
            </a>
          )}
          {githubRepoHref && (
            <a
              href={githubRepoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-[44px] rounded-full apple-glossy-pill-light text-[#1D1D1F] text-[13.5px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
            >
              <GithubIcon size={15} />
              <span>{PROJECT_DETAILS_COPY.githubRepoCta}</span>
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * 05 / Project Details Body — Unified Split Case Study Card (Band 2)
 */
const CaseStudyBodyCard = ({ project, normalizedTechStack }) => {
  const metadataRows = buildProjectMetadataRows(project, normalizedTechStack);
  const customFeatures = Array.isArray(project.features) ? project.features : [];
  const capabilities =
    customFeatures.length > 0
      ? customFeatures
      : buildFallbackCapabilities(normalizedTechStack);
  const challenges = Array.isArray(project.challenges) ? project.challenges : [];

  return (
    <MotionDiv
      variants={cardDepthReveal(0.04)}
      initial="hidden"
      whileInView="visible"
      viewport={APPLE_VIEWPORT}
      className="apple-glossy-card rounded-[22px] md:rounded-[24px] p-6 sm:p-8 lg:p-9"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0">
        {/* Left Column: About Overview + Project Metadata */}
        <div className="lg:col-span-5 lg:pr-8 flex flex-col justify-between gap-7 min-w-0">
          <div>
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
              {PROJECT_DETAILS_COPY.overviewEyebrow}
            </span>
            <h2 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.022em] text-[#1D1D1F] mt-1">
              {PROJECT_DETAILS_COPY.overviewTitle}
            </h2>
            <p className="text-[13.5px] sm:text-[14px] text-[#515154] leading-[1.68] mt-3 whitespace-pre-line">
              {project.fullDescription || project.shortDescription}
            </p>
          </div>

          <div className="pt-6 border-t border-black/[0.07]">
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
              {PROJECT_DETAILS_COPY.metadataEyebrow}
            </span>
            <div className="mt-3 border-t border-black/[0.06] divide-y divide-black/[0.05] text-[12.5px]">
              {metadataRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-2.5"
                >
                  <span className="text-[#6E6E73] font-normal shrink-0">
                    {row.label}
                  </span>
                  <span className="font-medium text-[#1D1D1F] text-right truncate">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Engineered Capabilities (Key Highlights) */}
        <div className="lg:col-span-7 lg:pl-8 lg:border-l lg:border-black/[0.07] pt-7 lg:pt-0 border-t lg:border-t-0 border-black/[0.07] space-y-6 min-w-0">
          <div>
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
              {PROJECT_DETAILS_COPY.highlightsEyebrow}
            </span>
            <h2 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.022em] text-[#1D1D1F] mt-1">
              {PROJECT_DETAILS_COPY.highlightsTitle}
            </h2>

            {capabilities.length > 0 ? (
              <div className="mt-4 border-t border-black/[0.07] divide-y divide-black/[0.06]">
                {capabilities.map((feature, idx) => (
                  <div
                    key={idx}
                    className="py-4 first:pt-4 last:pb-1 flex items-start gap-4"
                  >
                    <span className="w-7 shrink-0 pt-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#86868B]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-[15px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                        {feature.title}
                      </h3>
                      <p className="text-[13.5px] text-[#515154] leading-[1.6] mt-1">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 p-4 rounded-[14px] bg-[#F5F5F7] border border-black/[0.05] text-[13.5px] text-[#515154] leading-[1.6]">
                Full engineering breakdown is demonstrated across the live application walkthrough and core modules highlighted above.
              </div>
            )}
          </div>

          {challenges.length > 0 && (
            <div className="pt-6 border-t border-black/[0.07] space-y-3">
              <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
                {PROJECT_DETAILS_COPY.challengesTitle}
              </span>
              <div className="divide-y divide-black/[0.06]">
                {challenges.map((challenge, idx) => (
                  <div key={idx} className="py-3.5 first:pt-2 last:pb-0 flex items-start gap-4">
                    <span className="w-7 shrink-0 pt-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#86868B]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="font-display text-[14.5px] font-semibold text-[#1D1D1F] block">
                        {challenge.title}
                      </span>
                      <span className="text-[13px] text-[#515154] leading-[1.58] mt-0.5 block">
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
    </MotionDiv>
  );
};

/**
 * Apple Quick-Look Style High-Resolution Gallery Lightbox
 */
const MediaLightbox = ({
  project,
  allImages,
  lightboxIndex,
  setLightboxIndex,
  handlePrevLightbox,
  handleNextLightbox,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (typeof document === 'undefined') {
    return null;
  }

  const isOpen = lightboxIndex !== null && Boolean(allImages[lightboxIndex]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <MotionDiv
          key="apple-gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} Gallery Preview`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={APPLE_SPRING_SNAPPY}
          className="fixed inset-0 z-[100] flex flex-col justify-between apple-lightbox-backdrop"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Floating Minimal Top Bar */}
          <header
            className="w-full max-w-[1200px] mx-auto px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between gap-4 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <h2 className="font-display text-[15px] sm:text-[17px] font-bold tracking-[-0.02em] text-[#1D1D1F] truncate">
                {project.title}
              </h2>
              {allImages.length > 1 && (
                <span className="px-2.5 py-0.5 rounded-full apple-glossy-pill-light text-[11.5px] font-semibold tabular-nums text-[#424245] shrink-0">
                  {lightboxIndex + 1} / {allImages.length}
                </span>
              )}
            </div>

            <MotionButton
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              transition={APPLE_SPRING_SNAPPY}
              onClick={() => setLightboxIndex(null)}
              className="w-9 h-9 rounded-full apple-glossy-pill-light text-[#1D1D1F] flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              aria-label="Close Preview"
              title="Close"
            >
              <X size={17} />
            </MotionButton>
          </header>

          {/* Center Studio Canvas with Side Flanking Navigation */}
          <div className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-center gap-4 sm:gap-6 min-h-0">
            {allImages.length > 1 && (
              <MotionButton
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                transition={APPLE_SPRING_SNAPPY}
                onClick={handlePrevLightbox}
                className="hidden sm:flex shrink-0 w-10 h-10 rounded-full apple-glossy-pill-light text-[#1D1D1F] items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                aria-label="Previous Image"
                title="Previous"
              >
                <ChevronLeft size={18} />
              </MotionButton>
            )}

            <MotionDiv
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 10 }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, y: 0 }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, y: 6 }
              }
              transition={APPLE_SPRING_SNAPPY}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl max-h-full flex items-center justify-center rounded-[16px] sm:rounded-[22px] overflow-hidden bg-white p-1.5 sm:p-2 shadow-[0_28px_72px_-16px_rgba(15,23,42,0.18),0_0_0_1px_rgba(15,23,42,0.06)]"
            >
              <MotionImg
                key={allImages[lightboxIndex]}
                src={resolveMediaUrl(allImages[lightboxIndex])}
                alt={`${project.title} preview ${lightboxIndex + 1}`}
                initial={shouldReduceMotion ? { opacity: 0.9 } : { opacity: 0.72, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={APPLE_SPRING_SNAPPY}
                className="max-h-[72vh] w-auto max-w-full object-contain rounded-[12px] sm:rounded-[16px] select-none"
              />
            </MotionDiv>

            {allImages.length > 1 && (
              <MotionButton
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                transition={APPLE_SPRING_SNAPPY}
                onClick={handleNextLightbox}
                className="hidden sm:flex shrink-0 w-10 h-10 rounded-full apple-glossy-pill-light text-[#1D1D1F] items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                aria-label="Next Image"
                title="Next"
              >
                <ChevronRight size={18} />
              </MotionButton>
            )}
          </div>

          {/* Minimal Bottom Pagination Pill */}
          <footer className="pb-5 sm:pb-6 flex justify-center shrink-0 min-h-[48px]">
            {allImages.length > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="apple-glass border border-black/[0.07] shadow-[0_8px_24px_-6px_rgba(15,23,42,0.10)] rounded-full px-3 py-2 flex items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={handlePrevLightbox}
                  className="sm:hidden w-6 h-6 rounded-full flex items-center justify-center text-[#1D1D1F] active:scale-90 transition-transform cursor-pointer"
                  aria-label="Previous Image"
                >
                  <ChevronLeft size={14} />
                </button>

                <div className="flex items-center gap-1.5">
                  {allImages.map((_, i) => {
                    const isActive = i === lightboxIndex;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setLightboxIndex(i)}
                        aria-label={`View image ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'w-6 bg-[#1D1D1F]'
                            : 'w-1.5 bg-[#1D1D1F]/25 hover:bg-[#1D1D1F]/50'
                        }`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNextLightbox}
                  className="sm:hidden w-6 h-6 rounded-full flex items-center justify-center text-[#1D1D1F] active:scale-90 transition-transform cursor-pointer"
                  aria-label="Next Image"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </footer>
        </MotionDiv>
      )}
    </AnimatePresence>,
    document.body
  );
};

export const ProjectDetails = () => {
  const { slug } = useParams();
  const { data: project, isLoading, isError } = useGetProjectBySlugQuery(slug);

  useDocumentTitle(
    project?.title ? `${project.title} — Case Study` : 'Project Case Study'
  );

  const allImages = useMemo(
    () =>
      dedupeUrls([
        project?.coverImageUrl,
        ...(Array.isArray(project?.images) ? project.images : []),
      ]),
    [project]
  );

  const allVideos = useMemo(
    () =>
      dedupeUrls([
        project?.demoVideoUrl,
        ...(Array.isArray(project?.videos) ? project.videos : []),
      ]),
    [project]
  );

  const mediaList = useMemo(
    () => buildMediaItems(allVideos, allImages),
    [allVideos, allImages]
  );

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const safeMediaIndex =
    mediaList.length > 0 ? Math.min(activeMediaIndex, mediaList.length - 1) : 0;

  const handlePrevMedia = () => {
    if (mediaList.length <= 1) return;
    setActiveMediaIndex((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1));
  };

  const handleNextMedia = () => {
    if (mediaList.length <= 1) return;
    setActiveMediaIndex((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0));
  };

  const openLightboxAtImage = (index = 0) => {
    setLightboxIndex(typeof index === 'number' ? index : 0);
  };

  const handlePrevLightbox = (e) => {
    e?.stopPropagation();
    if (allImages.length <= 1) return;
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
  };

  const handleNextLightbox = (e) => {
    e?.stopPropagation();
    if (allImages.length <= 1) return;
    setLightboxIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
      }
    };

    if (lightboxIndex !== null) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, allImages.length]);

  if (isLoading) {
    return (
      <div className="w-full bg-white">
        <div className="max-w-[1160px] mx-auto px-5 pt-[22px] md:pt-[32px] pb-16 space-y-5">
          <div className="h-4 w-56 bg-[#F5F5F7] rounded-full animate-pulse" />
          <div className="apple-glossy-card rounded-[24px] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              <div className="aspect-video w-full bg-[#F5F5F7] rounded-[14px] animate-pulse" />
              <div className="grid grid-cols-4 gap-2.5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-20 bg-[#F5F5F7] rounded-[10px] animate-pulse" />
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 h-[420px] bg-[#F5F5F7] rounded-[16px] animate-pulse" />
          </div>
          <div className="h-[340px] bg-[#F5F5F7] rounded-[24px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="w-full bg-white py-20 md:py-28">
        <div className="max-w-[1160px] mx-auto px-5">
          <div className="apple-glossy-card rounded-[24px] p-10 max-w-lg mx-auto text-center space-y-4">
            <div className="w-16 h-16 rounded-[18px] bg-[#0071E3]/[0.09] border border-[#0071E3]/15 flex items-center justify-center text-[#0066CC] mx-auto font-mono text-xl font-bold">
              404
            </div>
            <h1 className="font-display text-2xl font-bold text-[#1D1D1F]">
              Project Not Found
            </h1>
            <p className="text-[#6E6E73] text-sm leading-relaxed">
              The requested engineering case study does not exist or may have been updated.
            </p>
            <div className="pt-2">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 h-[42px] rounded-full apple-glossy-pill-dark text-white text-[13px] font-medium"
              >
                <ArrowLeft size={15} />
                <span>Browse All Projects</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const normalizedTechStack = normalizeTags(project.techStack || []);

  return (
    <div className="w-full overflow-x-clip">
      <SectionNavigator />

      {/* =========================================================
          BAND 1 — BREADCRUMB & 03 / PROJECT SHOWCASE BOX (#FFFFFF)
          ========================================================= */}
      <section className="relative w-full bg-white overflow-x-clip">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[380px] rounded-full opacity-80"
          style={{
            background:
              'radial-gradient(circle at 40% 45%, rgba(0, 113, 227, 0.055) 0%, rgba(56, 189, 248, 0.025) 45%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-[1160px] mx-auto px-5 pt-[20px] md:pt-[32px] pb-10 md:pb-12">
          {/* 02 / Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 md:mb-5 flex items-center gap-2 font-mono text-[11.5px] font-medium text-[#6E6E73] overflow-hidden"
          >
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 hover:text-[#0066CC] transition-colors shrink-0 py-1 rounded-lg active:scale-[0.98]"
            >
              <ArrowLeft size={13} />
              <span>{PROJECT_DETAILS_COPY.breadcrumbRoot}</span>
            </Link>
            <span aria-hidden="true" className="text-[#86868B] shrink-0">
              /
            </span>
            <span className="text-[#1D1D1F] truncate">{project.title}</span>
          </nav>

          {/* 03 / Unified Project Showcase Box */}
          <MotionDiv
            variants={cardDepthReveal(0.02)}
            initial="hidden"
            animate="visible"
            className="apple-glossy-card rounded-[22px] md:rounded-[24px] p-5 sm:p-6 lg:p-7"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0 items-stretch">
              <ShowcaseMediaGallery
                project={project}
                mediaList={mediaList}
                allVideos={allVideos}
                allImages={allImages}
                safeMediaIndex={safeMediaIndex}
                setActiveMediaIndex={setActiveMediaIndex}
                openLightboxAtImage={openLightboxAtImage}
                handlePrevMedia={handlePrevMedia}
                handleNextMedia={handleNextMedia}
              />
              <ShowcaseInfoPanel
                project={project}
                normalizedTechStack={normalizedTechStack}
              />
            </div>
          </MotionDiv>
        </div>
      </section>

      {/* =========================================================
          BAND 2 — 05 / PROJECT DETAILS BODY (#F5F5F7 SOLID)
          ========================================================= */}
      <section className="w-full bg-[#F5F5F7] border-t border-black/[0.05] py-10 md:py-14">
        <div className="max-w-[1160px] mx-auto px-5">
          <CaseStudyBodyCard
            project={project}
            normalizedTechStack={normalizedTechStack}
          />
        </div>
      </section>

      <MediaLightbox
        project={project}
        allImages={allImages}
        lightboxIndex={lightboxIndex}
        setLightboxIndex={setLightboxIndex}
        handlePrevLightbox={handlePrevLightbox}
        handleNextLightbox={handleNextLightbox}
      />
    </div>
  );
};

export default ProjectDetails;
