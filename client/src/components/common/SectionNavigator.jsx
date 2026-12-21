import React from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';

export const SectionNavigator = () => {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 h-[2.5px] z-[60] bg-transparent"
    >
      <motion.div
        className="h-full origin-left bg-gradient-to-r from-[#0071E3] via-[#5856D6] to-[#059669]"
        style={{ scaleX: shouldReduceMotion ? scrollYProgress : scaleX }}
      />
    </div>
  );
};

export default SectionNavigator;
