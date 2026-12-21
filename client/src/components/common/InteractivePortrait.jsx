import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { APPLE_SPRING, APPLE_SPRING_SHOWCASE } from '../../utils/appleMotion';

export const InteractivePortrait = ({
  portraitUrl,
  defaultPortrait,
  portraitName,
  portraitStack,
  heroScrollProgress,
}) => {
  const cardRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(
    useTransform(mouseY, [0, 1], [6, -6]),
    APPLE_SPRING_SHOWCASE
  );
  const rotateY = useSpring(
    useTransform(mouseX, [0, 1], [-6, 6]),
    APPLE_SPRING_SHOWCASE
  );

  const glareX = useSpring(useTransform(mouseX, [0, 1], [0, 100]), APPLE_SPRING_SHOWCASE);
  const glareY = useSpring(useTransform(mouseY, [0, 1], [0, 100]), APPLE_SPRING_SHOWCASE);
  const dynamicGlare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.08) 32%, transparent 62%)`;

  const scrollParallaxY = useTransform(
    heroScrollProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [0, -32]
  );
  const scrollScale = useTransform(
    heroScrollProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1, 1.03]
  );

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.min(1, Math.max(0, x)));
    mouseY.set(Math.min(1, Math.max(0, y)));
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 28, scale: 0.93 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...APPLE_SPRING, delay: 0.14 }}
      style={{
        y: scrollParallaxY,
        scale: scrollScale,
        perspective: 1100,
      }}
      className="w-full max-w-[364px] group"
    >
      <motion.div
        style={{
          rotateX: shouldReduceMotion ? 0 : rotateX,
          rotateY: shouldReduceMotion ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="rounded-[24px] p-[9px] shadow-portrait-frame will-change-transform"
      >
        <div className="relative w-full h-[332px] md:h-[364px] rounded-[16px] bg-white overflow-hidden ring-1 ring-inset ring-black/[0.05]">
          <img
            src={portraitUrl}
            alt={`${portraitName} — Full-Stack Engineer`}
            onError={(e) => {
              if (e.currentTarget.dataset.fallbackApplied) return;
              e.currentTarget.dataset.fallbackApplied = 'true';
              e.currentTarget.src = defaultPortrait;
            }}
            className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />

          {/* Interactive Pointer-Synced Glossy Specular Sheens */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300 opacity-75 group-hover:opacity-100"
            style={{ background: shouldReduceMotion ? undefined : dynamicGlare }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 26%, transparent 50%)',
            }}
          />
        </div>
      </motion.div>

      {/* Caption Bar below Portrait */}
      <div className="mt-3.5 flex items-center justify-between gap-2 px-1.5">
        <span className="font-sans text-[12px] font-medium text-[#515154] truncate">
          {portraitName}
        </span>
        <span className="font-mono text-[11px] font-medium text-[#86868B] tracking-[0.04em] shrink-0">
          {portraitStack}
        </span>
      </div>
    </motion.div>
  );
};

export default InteractivePortrait;
