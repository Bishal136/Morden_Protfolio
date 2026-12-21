import React, { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { useGetProfileQuery } from '../features/profile/profileApiSlice';
import { useGetSkillsQuery } from '../features/skills/skillsApiSlice';
import siteConfig from '../config/siteConfig';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { smoothScrollTo } from '../hooks/useSmoothScroll';
import SkillCard from '../components/common/SkillCard';
import SectionNavigator from '../components/common/SectionNavigator';
import InteractivePortrait from '../components/common/InteractivePortrait';
import { HeroSkeleton, SkillsBentoSkeleton } from '../components/common/Skeleton';
import { getCategoryIcon } from '../utils/skillIcons';
import {
  APPLE_SPRING,
  APPLE_SPRING_SNAPPY,
  APPLE_SPRING_SHOWCASE,
  APPLE_VIEWPORT,
  heroMaskReveal,
  cardDepthReveal,
  bentoSlideReveal,
  staggerGrid,
} from '../utils/appleMotion';
import {
  HERO_DEFAULT_COPY,
  CORE_DISCIPLINES,
  DISCIPLINE_ACCENTS,
  PILLAR_ACCENTS,
  SKILLS_SECTION_COPY,
  ENGINEERING_PILLARS,
  ABOUT_SECTION_COPY,
  buildCapabilityPanels,
} from '../data/homeCapabilities';

const DEFAULT_PORTRAIT = '/Facebook.jpeg';
const MotionLink = motion.create(Link);

const DISCIPLINE_TARGET_PANELS = {
  '01': '#panel-frontend',
  '02': '#panel-backend',
  '03': '#panel-frontend',
  '04': '#panel-systems',
};

const skillTileVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: APPLE_SPRING_SNAPPY,
  },
};

export const Home = () => {
  useDocumentTitle('Bishal Biswas — Full-Stack MERN, Java & C Developer');

  const { data: profile, isLoading: profileLoading } = useGetProfileQuery();
  const { data: skillsData, isLoading: skillsLoading } = useGetSkillsQuery();
  const shouldReduceMotion = useReducedMotion();

  const heroRef = useRef(null);
  const disciplinesRef = useRef(null);
  const capabilitiesRef = useRef(null);
  const approachRef = useRef(null);

  // Continuous scroll-linked drivers with smooth spring inertia
  const { scrollYProgress: rawHeroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScroll = useSpring(rawHeroScroll, APPLE_SPRING_SHOWCASE);
  const heroLeftY = useTransform(
    heroScroll,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [0, -34]
  );
  const heroLeftScale = useTransform(
    heroScroll,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1, 0.965]
  );
  const heroLeftOpacity = useTransform(
    heroScroll,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1, 0.35]
  );
  const heroOrb1Y = useTransform(
    heroScroll,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [0, -70]
  );
  const heroOrb2Y = useTransform(
    heroScroll,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [0, 55]
  );

  const { scrollYProgress: rawDisciplinesScroll } = useScroll({
    target: disciplinesRef,
    offset: ['start end', 'start 0.72'],
  });
  const disciplinesScroll = useSpring(rawDisciplinesScroll, APPLE_SPRING_SHOWCASE);
  const disciplinesY = useTransform(
    disciplinesScroll,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [36, 0]
  );
  const disciplinesScale = useTransform(
    disciplinesScroll,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [0.95, 1]
  );
  const disciplinesOpacity = useTransform(
    disciplinesScroll,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [0.45, 1]
  );

  const { scrollYProgress: rawCapabilitiesScroll } = useScroll({
    target: capabilitiesRef,
    offset: ['start end', 'start 0.68'],
  });
  const capabilitiesScroll = useSpring(rawCapabilitiesScroll, APPLE_SPRING_SHOWCASE);
  const capabilitiesGridY = useTransform(
    capabilitiesScroll,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [44, 0]
  );
  const capabilitiesGridScale = useTransform(
    capabilitiesScroll,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [0.95, 1]
  );

  const { scrollYProgress: rawApproachScroll } = useScroll({
    target: approachRef,
    offset: ['start end', 'start 0.72'],
  });
  const approachScroll = useSpring(rawApproachScroll, APPLE_SPRING_SHOWCASE);
  const approachY = useTransform(
    approachScroll,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [44, 0]
  );
  const approachScale = useTransform(
    approachScroll,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [0.95, 1]
  );
  const approachOpacity = useTransform(
    approachScroll,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [0.4, 1]
  );

  const capabilityPanels = useMemo(
    () => buildCapabilityPanels(skillsData),
    [skillsData]
  );

  const githubUrl = profile?.socialLinks?.github || siteConfig.socialLinks.github;
  const linkedinUrl = profile?.socialLinks?.linkedin || siteConfig.socialLinks.linkedin;
  const emailAddress =
    profile?.socialLinks?.email || siteConfig.socialLinks.email || siteConfig.email;
  const resumeUrl = profile?.resumeUrl || siteConfig.resumeUrl;
  const portraitUrl = profile?.photoUrl || DEFAULT_PORTRAIT;
  const portraitName = profile?.name || HERO_DEFAULT_COPY.portraitName;

  return (
    <div className="w-full overflow-x-clip">
      <SectionNavigator />

      {/* =========================================================
          BAND 1 — HERO INTRO + 3D INTERACTIVE PORTRAIT (SOLID #FFFFFF)
          ========================================================= */}
      <section
        id="hero"
        ref={heroRef}
        className="relative w-full bg-white overflow-x-clip"
      >
        {/* Parallax studio chromatic glow behind glass elements */}
        <motion.div
          aria-hidden="true"
          style={{
            y: heroOrb1Y,
            background:
              'radial-gradient(circle at 40% 45%, rgba(0, 113, 227, 0.06) 0%, rgba(56, 189, 248, 0.025) 45%, transparent 72%)',
          }}
          className="pointer-events-none absolute -top-24 -left-24 w-[540px] h-[420px] rounded-full opacity-85"
        />
        <motion.div
          aria-hidden="true"
          style={{
            y: heroOrb2Y,
            background:
              'radial-gradient(circle at 50% 50%, rgba(88, 86, 214, 0.085) 0%, rgba(0, 113, 227, 0.045) 45%, transparent 72%)',
          }}
          className="pointer-events-none hidden lg:block absolute top-10 right-[6%] w-[460px] h-[460px] rounded-full"
        />

        <div className="relative z-10 max-w-[1160px] mx-auto px-5 pt-[26px] md:pt-[52px] pb-12 md:pb-20">
          {profileLoading ? (
            <HeroSkeleton />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Intro Column with continuous scroll depth */}
              <motion.div
                style={{
                  y: heroLeftY,
                  scale: heroLeftScale,
                  opacity: heroLeftOpacity,
                }}
                variants={staggerGrid(0.06, 0.02)}
                initial="hidden"
                animate="visible"
                className="lg:col-span-7 min-w-0 will-change-transform"
              >
                {/* Glossy Frosted Eyebrow Pill */}
                <motion.div
                  variants={heroMaskReveal(0)}
                  className="inline-flex items-center apple-glossy-pill-light px-3.5 py-1.5 rounded-full font-sans text-[11.5px] md:text-[12.5px] font-medium tracking-[-0.005em] text-[#424245] leading-snug"
                >
                  <span className="hidden md:inline">{HERO_DEFAULT_COPY.desktopEyebrow}</span>
                  <span className="md:hidden">{HERO_DEFAULT_COPY.mobileEyebrow}</span>
                </motion.div>

                {/* Optical Display Headline */}
                <motion.h1
                  variants={heroMaskReveal(0.06)}
                  className="font-display mt-4 md:mt-5 text-[32px] sm:text-[42px] lg:text-[50px] font-extrabold tracking-[-0.038em] leading-[1.09] md:leading-[1.06] text-[#1D1D1F] max-w-[665px] text-balance"
                >
                  <span className="hidden md:inline">
                    Full-stack &amp; app developer{' '}
                    <span className="bg-gradient-to-r from-[#1D1D1F] via-[#0055B8] to-[#4338CA] bg-clip-text text-transparent">
                      building MERN, Java, and C systems.
                    </span>
                  </span>
                  <span className="md:hidden">
                    Full-stack &amp; app developer{' '}
                    <span className="bg-gradient-to-r from-[#1D1D1F] via-[#0055B8] to-[#4338CA] bg-clip-text text-transparent">
                      building MERN, Java &amp; C systems.
                    </span>
                  </span>
                </motion.h1>

                {/* Calibrated Lead Copy */}
                <motion.p
                  variants={heroMaskReveal(0.12)}
                  className="mt-4 md:mt-5 text-[15px] md:text-[17.5px] font-normal leading-[1.64] tracking-[-0.008em] text-[#424245] max-w-[58ch]"
                >
                  <span className="hidden md:inline">
                    <strong className="font-semibold text-[#1D1D1F]">
                      {HERO_DEFAULT_COPY.desktopBioLead}
                    </strong>
                    {HERO_DEFAULT_COPY.desktopBioBody}
                  </span>
                  <span className="md:hidden">
                    <strong className="font-semibold text-[#1D1D1F]">
                      {HERO_DEFAULT_COPY.mobileBioLead}
                    </strong>
                    {HERO_DEFAULT_COPY.mobileBioBody}
                  </span>
                </motion.p>

                {/* Glossy Apple Tactile Pill CTAs */}
                <motion.div
                  variants={heroMaskReveal(0.18)}
                  className="mt-6 md:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-[10px] md:gap-[12px]"
                >
                  <MotionLink
                    to="/projects"
                    whileHover={{ scale: 1.022 }}
                    whileTap={{ scale: 0.965 }}
                    transition={APPLE_SPRING_SNAPPY}
                    className="group relative overflow-hidden h-[45px] md:h-[48px] sm:min-w-[186px] px-6 rounded-full apple-glossy-pill-dark text-white text-[13.5px] md:text-[14px] font-medium tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-transform whitespace-nowrap"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 -translate-x-[180%] group-hover:translate-x-[260%] transition-transform duration-700"
                    />
                    <span className="relative z-10">Explore projects</span>
                    <span
                      aria-hidden="true"
                      className="relative z-10 inline-block transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </MotionLink>

                  {resumeUrl ? (
                    <motion.a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.022 }}
                      whileTap={{ scale: 0.965 }}
                      transition={APPLE_SPRING_SNAPPY}
                      className="h-[45px] md:h-[48px] sm:min-w-[150px] px-6 rounded-full apple-glossy-pill-light text-[#1D1D1F] text-[13.5px] md:text-[14px] font-medium tracking-[-0.01em] inline-flex items-center justify-center transition-all whitespace-nowrap"
                    >
                      Download CV
                    </motion.a>
                  ) : (
                    <MotionLink
                      to="/contact"
                      whileHover={{ scale: 1.022 }}
                      whileTap={{ scale: 0.965 }}
                      transition={APPLE_SPRING_SNAPPY}
                      className="h-[45px] md:h-[48px] sm:min-w-[150px] px-6 rounded-full apple-glossy-pill-light text-[#1D1D1F] text-[13.5px] md:text-[14px] font-medium tracking-[-0.01em] inline-flex items-center justify-center transition-all whitespace-nowrap"
                    >
                      Contact Me
                    </MotionLink>
                  )}
                </motion.div>

                {/* Inline Social Links + Smooth Scroll Down Trigger */}
                <motion.div
                  variants={heroMaskReveal(0.24)}
                  className="mt-6 md:mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] md:text-[13.5px]"
                >
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#424245] hover:text-[#0066CC] transition-colors"
                  >
                    GitHub ↗
                  </a>
                  <span className="text-[#86868B]" aria-hidden="true">
                    ·
                  </span>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#424245] hover:text-[#0066CC] transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                  <span className="text-[#86868B]" aria-hidden="true">
                    ·
                  </span>
                  <a
                    href={`mailto:${emailAddress}`}
                    className="hidden md:inline font-mono text-[12.5px] text-[#6E6E73] hover:text-[#0066CC] transition-colors break-all"
                  >
                    {emailAddress}
                  </a>
                  <a
                    href={`mailto:${emailAddress}`}
                    className="md:hidden font-medium text-[#424245] hover:text-[#0066CC] transition-colors"
                  >
                    Email ↗
                  </a>
                  <span className="hidden md:inline text-[#86868B]" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => smoothScrollTo('#disciplines', -86)}
                    className="hidden md:inline-flex items-center gap-1 font-medium text-[#0066CC] hover:text-[#004999] transition-colors cursor-pointer"
                  >
                    <span>Explore stack</span>
                    <motion.span
                      animate={shouldReduceMotion ? undefined : { y: [0, 2.5, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                      aria-hidden="true"
                    >
                      ↓
                    </motion.span>
                  </button>
                </motion.div>
              </motion.div>

              {/* Right Interactive 3D Tilt Glossy Portrait */}
              <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
                <InteractivePortrait
                  portraitUrl={portraitUrl}
                  defaultPortrait={DEFAULT_PORTRAIT}
                  portraitName={portraitName}
                  portraitStack={HERO_DEFAULT_COPY.portraitStack}
                  heroScrollProgress={heroScroll}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          BAND 2 — CORE ENGINEERING DISCIPLINES (SOLID #F5F5F7)
          ========================================================= */}
      <section
        id="disciplines"
        ref={disciplinesRef}
        aria-label="Core engineering disciplines"
        className="w-full bg-[#F5F5F7] border-y border-black/[0.05] py-11 md:py-16"
      >
        <motion.div
          style={{
            y: disciplinesY,
            scale: disciplinesScale,
            opacity: disciplinesOpacity,
          }}
          className="max-w-[1160px] mx-auto px-5 will-change-transform"
        >
          {/* Desktop 4-Column 3D Glossy Cards with smooth section jump */}
          <motion.div
            variants={staggerGrid(0.08, 0.03)}
            initial="hidden"
            whileInView="visible"
            viewport={APPLE_VIEWPORT}
            style={{ perspective: 1100 }}
            className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {CORE_DISCIPLINES.map((item) => {
              const accent = DISCIPLINE_ACCENTS[item.num] || DISCIPLINE_ACCENTS['01'];
              const targetPanel = DISCIPLINE_TARGET_PANELS[item.num] || '#capabilities';
              return (
                <motion.button
                  key={item.num}
                  type="button"
                  onClick={() => smoothScrollTo(targetPanel, -94)}
                  variants={cardDepthReveal(0)}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={APPLE_SPRING_SNAPPY}
                  className="group text-left cursor-pointer apple-glossy-card apple-glossy-card-hover rounded-[20px] p-5 min-h-[146px] flex flex-col justify-between transition-shadow duration-200 will-change-transform"
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums border px-2.5 py-0.5 rounded-full leading-tight ${accent.badge}`}
                    >
                      {item.num}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-[3px] w-9 group-hover:w-12 rounded-full bg-gradient-to-r transition-all duration-300 ${accent.bar}`}
                    />
                  </div>
                  <div className="mt-3.5">
                    <h2 className="font-display text-[15.5px] font-bold tracking-[-0.018em] text-[#1D1D1F] leading-[1.25] flex items-center justify-between gap-2">
                      <span>{item.title}</span>
                      <span
                        aria-hidden="true"
                        className="text-[12px] text-[#0066CC] opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
                      >
                        ↓
                      </span>
                    </h2>
                    <p className="text-[13px] text-[#515154] leading-[1.52] mt-1.5">
                      {item.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Mobile 2x2 Glossy Discipline Cards */}
          <motion.div
            variants={staggerGrid(0.06, 0.02)}
            initial="hidden"
            whileInView="visible"
            viewport={APPLE_VIEWPORT}
            className="grid grid-cols-2 gap-[10px] md:hidden"
          >
            {CORE_DISCIPLINES.map((item) => {
              const accent = DISCIPLINE_ACCENTS[item.num] || DISCIPLINE_ACCENTS['01'];
              const targetPanel = DISCIPLINE_TARGET_PANELS[item.num] || '#capabilities';
              return (
                <motion.button
                  key={item.num}
                  type="button"
                  onClick={() => smoothScrollTo(targetPanel, -86)}
                  variants={cardDepthReveal(0)}
                  whileTap={{ scale: 0.96 }}
                  className="text-left apple-glossy-card rounded-[16px] p-[13px] min-h-[104px] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span
                      className={`font-mono text-[10px] font-semibold tabular-nums border px-2 py-0.5 rounded-full leading-none ${accent.badge}`}
                    >
                      {item.num}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-[2.5px] w-6 rounded-full bg-gradient-to-r ${accent.bar}`}
                    />
                  </div>
                  <div className="mt-2.5">
                    <h2 className="font-display text-[13.5px] font-bold tracking-[-0.015em] text-[#1D1D1F] leading-[1.2]">
                      {item.mobileTitle}
                    </h2>
                    <p className="text-[11.5px] text-[#515154] leading-[1.38] mt-1">
                      {item.mobileDescription}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>
      </section>

      {/* =========================================================
          BAND 3 — TECHNICAL SKILLS MATRIX (SOLID #FFFFFF)
          ========================================================= */}
      <section
        id="capabilities"
        ref={capabilitiesRef}
        aria-labelledby="skills-matrix-heading"
        className="w-full bg-white py-14 md:py-20"
      >
        <div className="max-w-[1160px] mx-auto px-5">
          <motion.div
            variants={heroMaskReveal(0)}
            initial="hidden"
            whileInView="visible"
            viewport={APPLE_VIEWPORT}
          >
            <span className="font-sans text-[11px] md:text-[12px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
              {SKILLS_SECTION_COPY.eyebrow}
            </span>
            <h2
              id="skills-matrix-heading"
              className="font-display text-[26px] sm:text-[32px] md:text-[38px] font-bold tracking-[-0.032em] text-[#1D1D1F] mt-2 leading-[1.12]"
            >
              {SKILLS_SECTION_COPY.title}
            </h2>
            <p className="text-[14.5px] md:text-[16px] text-[#6E6E73] tracking-[-0.005em] mt-2 leading-[1.55] max-w-[62ch]">
              <span className="hidden md:inline">{SKILLS_SECTION_COPY.desktopSubtitle}</span>
              <span className="md:hidden">{SKILLS_SECTION_COPY.mobileSubtitle}</span>
            </p>
          </motion.div>

          <motion.div
            style={{ y: capabilitiesGridY, scale: capabilitiesGridScale }}
            className="mt-8 md:mt-10 will-change-transform"
          >
            {skillsLoading ? (
              <SkillsBentoSkeleton />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-[24px]">
                {capabilityPanels.map((panel, index) => {
                  const slideDirection = index % 2 === 0 ? -1 : 1;

                  return (
                    <motion.div
                      id={`panel-${panel.key}`}
                      key={panel.key}
                      variants={bentoSlideReveal(slideDirection, index * 0.06)}
                      initial="hidden"
                      whileInView="visible"
                      viewport={APPLE_VIEWPORT}
                      whileHover={{ y: -2 }}
                      transition={APPLE_SPRING}
                      className="bg-[#F5F5F7] border border-black/[0.05] rounded-[20px] md:rounded-[24px] p-[16px] md:p-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_3px_rgba(15,23,42,0.03)] flex flex-col will-change-transform"
                    >
                      {/* Bento Panel Header */}
                      <div className="pb-3.5 md:pb-4 border-b border-black/[0.06] flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-[34px] h-[34px] md:w-[40px] md:h-[40px] rounded-[10px] md:rounded-[11px] bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-center shrink-0">
                            <span className="hidden md:inline-flex">
                              {getCategoryIcon(panel.iconKey, 18)}
                            </span>
                            <span className="inline-flex md:hidden">
                              {getCategoryIcon(panel.iconKey, 15)}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-[15px] md:text-[17px] font-bold tracking-[-0.02em] text-[#1D1D1F] leading-[1.25]">
                              <span className="hidden md:inline">{panel.title}</span>
                              <span className="md:hidden">{panel.mobileTitle}</span>
                            </h3>
                            <p className="hidden md:block text-[12.5px] text-[#6E6E73] leading-[1.45] mt-0.5">
                              {panel.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className="hidden md:inline font-mono text-[11px] font-medium tabular-nums text-[#86868B] pt-0.5 shrink-0">
                          {panel.countLabel}
                        </span>
                      </div>

                      {/* Waterfall Staggered Skill Tiles */}
                      <motion.div
                        variants={staggerGrid(0.04, 0.08 + index * 0.04)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={APPLE_VIEWPORT}
                        className="mt-3.5 md:mt-4 grid grid-cols-2 gap-[10px] md:gap-[12px]"
                      >
                        {panel.skills.map((skill) => (
                          <SkillCard
                            key={skill._id || skill.name}
                            skill={skill}
                            variants={skillTileVariants}
                          />
                        ))}
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          BAND 4 — ABOUT & ENGINEERING APPROACH (SOLID #F5F5F7)
          ========================================================= */}
      <section
        id="approach"
        ref={approachRef}
        aria-labelledby="engineering-approach-heading"
        className="w-full bg-[#F5F5F7] border-t border-black/[0.05] py-14 md:py-20"
      >
        <motion.div
          style={{
            y: approachY,
            scale: approachScale,
            opacity: approachOpacity,
          }}
          className="max-w-[1160px] mx-auto px-5 will-change-transform"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
            {/* Left Aside Column */}
            <motion.div
              variants={heroMaskReveal(0)}
              initial="hidden"
              whileInView="visible"
              viewport={APPLE_VIEWPORT}
              className="md:col-span-4 max-w-[270px]"
            >
              <span className="font-sans text-[11px] md:text-[12px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block">
                {ABOUT_SECTION_COPY.eyebrow}
              </span>
              <h2
                id="engineering-approach-heading"
                className="font-display text-[24px] md:text-[30px] font-bold tracking-[-0.028em] text-[#1D1D1F] mt-2 leading-[1.15]"
              >
                {ABOUT_SECTION_COPY.title}
              </h2>
              <p className="hidden md:block text-[14.5px] text-[#6E6E73] leading-[1.6] mt-2.5">
                {ABOUT_SECTION_COPY.asideSubtitle}
              </p>
            </motion.div>

            {/* Right Narrative + Weighted 3D Pillar Cards */}
            <div className="md:col-span-8 min-w-0">
              <motion.div
                variants={heroMaskReveal(0.06)}
                initial="hidden"
                whileInView="visible"
                viewport={APPLE_VIEWPORT}
              >
                <p className="hidden md:block text-[17px] md:text-[18px] text-[#3A3A3C] tracking-[-0.008em] leading-[1.68] max-w-[62ch]">
                  {ABOUT_SECTION_COPY.desktopNarrative}
                </p>

                <p className="md:hidden text-[14px] text-[#3A3A3C] leading-[1.65]">
                  {ABOUT_SECTION_COPY.mobileNarrative}
                </p>
              </motion.div>

              {/* Desktop 3 Glossy Pillar Cards */}
              <motion.div
                variants={staggerGrid(0.08, 0.06)}
                initial="hidden"
                whileInView="visible"
                viewport={APPLE_VIEWPORT}
                style={{ perspective: 1100 }}
                className="hidden md:grid md:grid-cols-3 gap-4 mt-8"
              >
                {ENGINEERING_PILLARS.map((pillar) => {
                  const accent =
                    PILLAR_ACCENTS[pillar.num] || PILLAR_ACCENTS['01'];
                  return (
                    <motion.div
                      key={pillar.num}
                      variants={cardDepthReveal(0)}
                      whileHover={{ y: -6, scale: 1.02 }}
                      transition={APPLE_SPRING_SNAPPY}
                      className="group apple-glossy-card apple-glossy-card-hover rounded-[20px] p-5.5 transition-shadow duration-200 will-change-transform"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums border px-2.5 py-0.5 rounded-full leading-tight ${accent.badge}`}
                        >
                          {pillar.num}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-[3px] w-7 rounded-full bg-gradient-to-r opacity-80 group-hover:w-11 group-hover:opacity-100 transition-all duration-300 ${accent.bar}`}
                        />
                      </div>
                      <h3 className="font-display text-[15.5px] font-bold tracking-[-0.018em] text-[#1D1D1F] mt-3.5 leading-[1.28]">
                        {pillar.title}
                      </h3>
                      <p className="text-[13.5px] text-[#515154] leading-[1.58] mt-2">
                        {pillar.description}
                      </p>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Mobile Glossy Quote Card */}
              <motion.blockquote
                variants={cardDepthReveal(0.08)}
                initial="hidden"
                whileInView="visible"
                viewport={APPLE_VIEWPORT}
                className="md:hidden mt-5 relative apple-glossy-card rounded-[16px] pl-4 pr-3.5 py-4 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-[#0071E3] to-[#5856D6]"
                />
                <p className="text-[13px] text-[#3A3A3C] leading-[1.58]">
                  {ABOUT_SECTION_COPY.mobileQuote}
                </p>
                <footer className="font-sans text-[11.5px] font-medium text-[#6E6E73] mt-2.5">
                  {ABOUT_SECTION_COPY.mobileQuoteAuthor}
                </footer>
              </motion.blockquote>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
