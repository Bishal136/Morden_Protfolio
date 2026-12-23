import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import { normalizeTags } from '../../utils/tagNormalizer';
import { normalizeExternalUrl, resolveMediaUrl } from '../../config/siteConfig';
import { getProjectDomainLabel } from '../../data/projectPresentation';
import {
  APPLE_SPRING_SNAPPY,
  APPLE_VIEWPORT,
  cardDepthReveal,
} from '../../utils/appleMotion';

const MotionArticle = motion.create('article');

export const ProjectCard = ({ project, index = 0 }) => {
  const {
    title,
    slug,
    shortDescription,
    coverImageUrl,
    images = [],
    techStack = [],
    liveSiteUrl,
    githubRepoUrl,
    role,
    duration,
    isFeatured,
  } = project;

  const defaultImage =
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80';
  const previewImage = resolveMediaUrl(coverImageUrl || images[0]) || defaultImage;
  const domainLabel = getProjectDomainLabel(project);
  const normalizedTechStack = normalizeTags(techStack);
  const liveSiteHref = normalizeExternalUrl(liveSiteUrl);
  const githubRepoHref = normalizeExternalUrl(githubRepoUrl);

  return (
    <MotionArticle
      variants={cardDepthReveal(index * 0.06)}
      initial="hidden"
      whileInView="visible"
      viewport={APPLE_VIEWPORT}
      whileHover={{ y: -5, scale: 1.006 }}
      transition={APPLE_SPRING_SNAPPY}
      className="group apple-glossy-card apple-glossy-card-hover rounded-[20px] md:rounded-[22px] p-4 sm:p-5.5 flex flex-col justify-between space-y-4.5 transition-shadow duration-200 will-change-transform"
    >
      {/* Top 16:10 Browser-Chrome Preview Frame */}
      <Link
        to={`/projects/${slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] md:rounded-[15px] bg-[#F5F5F7] border border-black/[0.06] block focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:outline-none"
        aria-label={`Inspect ${title} case study`}
      >
        {/* Frosted Window Controls Header */}
        <div className="absolute top-0 inset-x-0 h-7 bg-white/88 backdrop-blur-md border-b border-black/[0.05] z-20 flex items-center px-3 justify-between gap-2">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#FF5F56]/90" />
            <span className="w-2 h-2 rounded-full bg-[#FFBD2E]/90" />
            <span className="w-2 h-2 rounded-full bg-[#27C93F]/90" />
          </div>
          <span className="text-[10.5px] font-mono text-[#6E6E73] truncate max-w-[190px]">
            {domainLabel || 'Case Study'}
          </span>
          {isFeatured ? (
            <span className="inline-flex items-center gap-1 bg-[#0071E3]/[0.10] border border-[#0071E3]/15 text-[#0066CC] text-[9.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 leading-none">
              <Sparkles size={9} />
              Featured
            </span>
          ) : (
            <div className="w-8 shrink-0" />
          )}
        </div>

        <img
          src={previewImage}
          alt={`Screenshot preview of ${title}`}
          className="w-full h-full object-cover object-top pt-7 transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          loading="lazy"
        />
      </Link>

      {/* Content & Metadata Stack */}
      <div className="flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          {/* Role + Duration Meta Strip */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium text-[#6E6E73] truncate">
              {role || 'Lead Full-Stack Developer'}
              {duration ? `  ·  ${duration}` : ''}
            </span>
          </div>

          {/* Project Title */}
          <h3 className="font-display text-[19px] sm:text-[21px] font-bold tracking-[-0.022em] text-[#1D1D1F] leading-[1.24] group-hover:text-[#0066CC] transition-colors">
            <Link
              to={`/projects/${slug}`}
              className="focus-visible:outline-none rounded-md"
            >
              {title}
            </Link>
          </h3>

          {/* Concise Description */}
          <p className="text-[13.5px] text-[#515154] leading-[1.58] line-clamp-2">
            {shortDescription}
          </p>

          {/* Canonical Tech Stack Pills */}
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
                <span className="px-2.5 py-0.5 bg-[#F5F5F7] border border-black/[0.06] text-[#6E6E73] text-[11px] font-mono tabular-nums rounded-full">
                  +{normalizedTechStack.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Hairline + Action CTAs */}
        <div className="pt-3.5 border-t border-black/[0.06] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {liveSiteHref && (
              <a
                href={liveSiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="h-[36px] px-3.5 rounded-full apple-glossy-pill-light text-[#1D1D1F] text-[12px] font-medium inline-flex items-center gap-1.5 active:scale-[0.97] transition-all"
                aria-label={`View live demo of ${title}`}
                title="Live Demo"
              >
                <span>Live Demo</span>
                <ExternalLink size={12} className="opacity-70" />
              </a>
            )}

            {githubRepoHref && (
              <a
                href={githubRepoHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`h-[36px] rounded-full apple-glossy-pill-light text-[#424245] hover:text-[#1D1D1F] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-all ${
                  liveSiteHref ? 'w-[36px]' : 'px-3.5'
                }`}
                aria-label={`View source code of ${title} on GitHub`}
                title="GitHub Repo"
              >
                <GithubIcon size={14} />
                {!liveSiteHref && <span>GitHub Repo</span>}
              </a>
            )}
          </div>

          <Link
            to={`/projects/${slug}`}
            className="group/cta relative overflow-hidden h-[36px] sm:h-[38px] px-4 rounded-full apple-glossy-pill-dark text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 active:scale-[0.97] transition-transform shrink-0"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-[180%] group-hover/cta:translate-x-[260%] transition-transform duration-700"
            />
            <span className="relative z-10">Case Study</span>
            <span
              aria-hidden="true"
              className="relative z-10 inline-block transition-transform duration-200 group-hover/cta:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </MotionArticle>
  );
};

export default ProjectCard;
