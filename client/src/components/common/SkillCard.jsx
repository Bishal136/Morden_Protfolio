import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { getSkillKeycap } from '../../utils/skillIcons';
import { APPLE_SPRING_SNAPPY } from '../../utils/appleMotion';

const MotionLink = motion.create(Link);

export const SkillCard = ({ skill, variants }) => {
  const { name, mobileName, subtitle, icon, filterTag } = skill;

  const keycap = getSkillKeycap(icon || name, 19);
  const mobileKeycap = getSkillKeycap(icon || name, 15);
  const targetTag = filterTag || name;
  const sublabel = subtitle || skill.category || 'Engineering';

  return (
    <MotionLink
      to={`/projects?tag=${encodeURIComponent(targetTag)}`}
      variants={variants}
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.97 }}
      transition={APPLE_SPRING_SNAPPY}
      className="group relative bg-white border border-black/[0.06] hover:border-black/[0.15] rounded-[13px] md:rounded-[14px] shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_20px_-6px_rgba(15,23,42,0.10)] transition-all duration-200 block min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
      title={`Filter projects by ${name}`}
      aria-label={`${name} — view related projects`}
    >
      {/* Desktop Clean Architectural Tile */}
      <div className="hidden md:flex items-center gap-[12px] px-[14px] h-[68px]">
        <div
          className={`w-[38px] h-[38px] rounded-[10px] border shadow-[inset_0_1px_0_rgba(255,255,255,1),0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.04] ${keycap.boxClass}`}
        >
          {keycap.content}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="font-display font-semibold text-[13.5px] md:text-[14px] text-[#1D1D1F] tracking-[-0.016em] leading-[1.2] truncate">
            {name}
          </h4>
          <p className="text-[11.5px] font-normal text-[#6E6E73] tracking-[-0.004em] leading-[1.25] truncate mt-0.5">
            {sublabel}
          </p>
        </div>

        <ArrowUpRight
          size={14}
          aria-hidden="true"
          className="text-[#0066CC] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150 shrink-0"
        />
      </div>

      {/* Mobile Compact Tile */}
      <div className="flex md:hidden items-center gap-[9px] px-[10px] h-[56px]">
        <div
          className={`w-[28px] h-[28px] rounded-[8px] border shadow-[inset_0_1px_0_rgba(255,255,255,1),0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-center shrink-0 ${mobileKeycap.boxClass}`}
        >
          {mobileKeycap.content}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-display font-semibold text-[12px] tracking-[-0.015em] text-[#1D1D1F] leading-[1.2] truncate">
            {mobileName || name}
          </h4>
          <p className="font-sans text-[10px] font-normal text-[#6E6E73] leading-[1.2] truncate mt-[2px]">
            {sublabel}
          </p>
        </div>
      </div>
    </MotionLink>
  );
};

export default SkillCard;
