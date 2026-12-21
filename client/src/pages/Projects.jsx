import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, Filter, X } from 'lucide-react';
import { useGetProjectsQuery } from '../features/projects/projectsApiSlice';
import ProjectCard from '../components/common/ProjectCard';
import SectionNavigator from '../components/common/SectionNavigator';
import { CardSkeleton } from '../components/common/Skeleton';
import { normalizeTag, normalizeTags } from '../utils/tagNormalizer';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { PROJECTS_PAGE_COPY } from '../data/projectPresentation';
import {
  APPLE_SPRING_SNAPPY,
  heroMaskReveal,
  staggerGrid,
} from '../utils/appleMotion';

export const Projects = () => {
  useDocumentTitle('Projects | Bishal Biswas — Full-Stack MERN Developer');

  const [searchParams, setSearchParams] = useSearchParams();
  const urlTag = searchParams.get('tag');
  const selectedTag = urlTag ? normalizeTag(urlTag) : 'All';
  const [searchTerm, setSearchTerm] = useState('');
  const { data: serverProjects, isLoading } = useGetProjectsQuery();

  const projects = useMemo(
    () => (Array.isArray(serverProjects) ? serverProjects : []),
    [serverProjects]
  );

  // Extract canonical deduplicated filter tags in priority order
  const allTags = useMemo(() => {
    const rawTags = [];
    projects.forEach((p) => {
      if (Array.isArray(p.techStack)) {
        rawTags.push(...p.techStack);
      }
    });

    const normalized = normalizeTags(rawTags);
    const ordered = [
      ...PROJECTS_PAGE_COPY.priorityTags.filter((t) => normalized.includes(t)),
      ...normalized.filter((t) => !PROJECTS_PAGE_COPY.priorityTags.includes(t)),
    ];

    if (
      selectedTag !== 'All' &&
      !ordered.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
    ) {
      ordered.push(selectedTag);
    }

    return ['All', ...ordered];
  }, [projects, selectedTag]);

  const handleSelectTag = (tag) => {
    const next = new URLSearchParams(searchParams);
    if (tag === 'All') {
      next.delete('tag');
    } else {
      next.set('tag', tag);
    }
    setSearchParams(next);
  };

  // Filter projects by tag and search query (newest first)
  const filteredProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      })
      .filter((project) => {
        const normalizedProjectTags = normalizeTags(project.techStack || []);

        const matchesTag =
          selectedTag === 'All' ||
          normalizedProjectTags.some(
            (t) => t.toLowerCase() === selectedTag.toLowerCase()
          );

        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
          query === '' ||
          (project.title || '').toLowerCase().includes(query) ||
          (project.shortDescription || '').toLowerCase().includes(query) ||
          normalizedProjectTags.some((t) => t.toLowerCase().includes(query));

        return matchesTag && matchesSearch;
      });
  }, [projects, selectedTag, searchTerm]);

  return (
    <div className="w-full overflow-x-clip">
      <SectionNavigator />

      {/* =========================================================
          BAND 1 — CASE STUDIES HEADER & FILTER CONTROLS (SOLID #FFFFFF)
          ========================================================= */}
      <section className="relative w-full bg-white overflow-x-clip">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-[520px] h-[380px] rounded-full opacity-80"
          style={{
            background:
              'radial-gradient(circle at 40% 45%, rgba(0, 113, 227, 0.055) 0%, rgba(56, 189, 248, 0.025) 45%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-[1160px] mx-auto px-5 pt-[26px] md:pt-[48px] pb-8 md:pb-11">
          {/* 02 / Page Header */}
          <motion.div
            variants={staggerGrid(0.06, 0.02)}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            <motion.span
              variants={heroMaskReveal(0)}
              className="font-sans text-[11px] md:text-[12px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block"
            >
              {PROJECTS_PAGE_COPY.eyebrow}
            </motion.span>

            <motion.h1
              variants={heroMaskReveal(0.05)}
              className="font-display text-[30px] sm:text-[40px] md:text-[46px] font-extrabold tracking-[-0.036em] leading-[1.08] text-[#1D1D1F]"
            >
              Engineering{' '}
              <span className="bg-gradient-to-r from-[#1D1D1F] via-[#0055B8] to-[#4338CA] bg-clip-text text-transparent">
                Case Studies
              </span>
            </motion.h1>

            <motion.p
              variants={heroMaskReveal(0.1)}
              className="text-[14.5px] md:text-[16px] text-[#6E6E73] leading-[1.58] tracking-[-0.005em] max-w-[62ch]"
            >
              <span className="hidden md:inline">
                {PROJECTS_PAGE_COPY.desktopSubtitle}
              </span>
              <span className="md:hidden">{PROJECTS_PAGE_COPY.mobileSubtitle}</span>
            </motion.p>
          </motion.div>

          {/* 03 / Search & Filter Bar */}
          <motion.div
            variants={heroMaskReveal(0.14)}
            initial="hidden"
            animate="visible"
            className="mt-7 md:mt-8 apple-glossy-card rounded-[18px] md:rounded-[20px] p-3 md:p-3.5 flex flex-col md:flex-row items-stretch md:items-center gap-3"
          >
            {/* Search Input */}
            <div className="relative w-full md:w-[270px] lg:w-[285px] shrink-0">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
              />
              <input
                type="text"
                placeholder={PROJECTS_PAGE_COPY.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-[40px] pl-10 pr-9 bg-[#F5F5F7] focus:bg-white border border-black/[0.05] focus:border-[#0071E3]/45 focus:ring-3 focus:ring-[#0071E3]/10 rounded-[12px] text-[13px] text-[#1D1D1F] placeholder-[#86868B] focus:outline-none transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F] transition-colors"
                  aria-label="Clear search input"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <span
              aria-hidden="true"
              className="hidden md:block w-px h-7 bg-black/[0.08] shrink-0"
            />

            {/* Canonical Deduplicated Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto md:flex-wrap md:overflow-visible w-full pb-1 md:pb-0 scrollbar-none">
              <span
                className="text-[10.5px] font-sans font-semibold tracking-[0.1em] text-[#6E6E73] uppercase mr-0.5 hidden xl:inline-flex items-center gap-1 shrink-0"
                title="Filter projects by technology"
              >
                <Filter size={11} /> Filter
              </span>
              {allTags.map((tag) => {
                const isActive = selectedTag.toLowerCase() === tag.toLowerCase();
                return (
                  <motion.button
                    key={tag}
                    type="button"
                    onClick={() => handleSelectTag(tag)}
                    whileTap={{ scale: 0.96 }}
                    transition={APPLE_SPRING_SNAPPY}
                    className={`h-[33px] px-3 rounded-full text-[12px] whitespace-nowrap cursor-pointer transition-all shrink-0 ${isActive
                        ? 'apple-glossy-pill-dark text-white font-semibold'
                        : 'apple-glossy-pill-light text-[#424245] hover:text-[#1D1D1F] font-medium'
                      }`}
                  >
                    {tag}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          BAND 2 — CASE STUDIES GRID (SOLID #F5F5F7)
          ========================================================= */}
      <section
        aria-label="Engineering projects grid"
        className="w-full bg-[#F5F5F7] border-t border-black/[0.05] py-10 md:py-16 min-h-[420px]"
      >
        <div className="max-w-[1160px] mx-auto px-5 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : filteredProjects.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProjects.map((project, idx) => (
                  <ProjectCard key={project._id} project={project} index={idx} />
                ))}
              </div>

              <p className="text-center text-[12.5px] font-mono text-[#6E6E73] pt-2">
                Showing {filteredProjects.length} of {projects.length} engineering case{' '}
                {projects.length === 1 ? 'study' : 'studies'}
                {selectedTag !== 'All' ? ` · filtered by ${selectedTag}` : ''}
              </p>
            </>
          ) : (
            <div className="text-center py-16 apple-glossy-card rounded-[24px] p-8 max-w-xl mx-auto space-y-3">
              <p className="font-display text-[18px] font-bold text-[#1D1D1F]">
                No projects match the current filter
              </p>
              <p className="text-[13.5px] text-[#6E6E73]">
                No case studies matched filter{' '}
                <span className="font-medium text-[#1D1D1F]">"{selectedTag}"</span>
                {searchTerm ? (
                  <>
                    {' '}
                    and search query{' '}
                    <span className="font-medium text-[#1D1D1F]">"{searchTerm}"</span>
                  </>
                ) : null}
                .
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleSelectTag('All');
                    setSearchTerm('');
                  }}
                  className="h-[40px] px-5 rounded-full apple-glossy-pill-dark text-white text-[12.5px] font-medium active:scale-[0.97] transition-transform cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Projects;
