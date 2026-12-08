import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { PROFILE } from '../data/seedProjects';

interface ScrollPortraitStageProps {
  paused?: boolean;
}

export function ScrollPortraitStage({ paused = false }: ScrollPortraitStageProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 26,
    mass: 0.5,
  });

  // Smooth editorial dissolve between Alexander's two formal studio portraits
  const heroOpacity = useTransform(smoothProgress, [0, 0.26, 0.58], [1, 0.94, 0]);
  const heroScale = useTransform(smoothProgress, [0, 0.58], [1.0, 1.04]);

  const frontOpacity = useTransform(smoothProgress, [0.2, 0.52, 0.85, 1], [0, 0.9, 0.82, 0.68]);
  const frontScale = useTransform(smoothProgress, [0.2, 0.66, 1], [1.04, 1.0, 1.03]);

  // Smooth scroll-responsive contrast veil for crisp legibility
  const scrimOpacity = useTransform(
    smoothProgress,
    [0, 0.2, 0.45, 0.7, 0.88, 1],
    [0.2, 0.58, 0.44, 0.4, 0.52, 0.7]
  );

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-portrait-stage"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050811] print:hidden ${
        paused ? 'opacity-30 transition-opacity duration-300' : 'opacity-100 transition-opacity duration-300'
      }`}
    >
      {/* Multi-stop deep obsidian & midnight sapphire studio backdrop (static GPU layer, zero frame cost) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 62% at 50% 36%, rgba(37, 99, 235, 0.24) 0%, rgba(23, 42, 89, 0.5) 34%, rgba(10, 17, 36, 0.84) 68%, #050811 100%)',
        }}
      />

      {/* Stage 1: Three-quarter editorial formal portrait */}
      <motion.div
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={PROFILE.cinemaHeroUrl}
          alt=""
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[50%_10%] md:object-center"
        />
      </motion.div>

      {/* Stage 2: Front-facing formal portrait for mid-to-bottom scroll chapters */}
      <motion.div
        style={{ opacity: frontOpacity, scale: frontScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={PROFILE.cinemaFrontUrl}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[50%_10%] md:object-center"
        />
      </motion.div>

      {/* Lateral & vertical smooth framing scrims for crisp WCAG AA/AAA text legibility */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(5,8,17,0.86)_0%,rgba(5,8,17,0.34)_28%,rgba(5,8,17,0.05)_50%,rgba(5,8,17,0.34)_72%,rgba(5,8,17,0.84)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(5,8,17,0.6)_0%,rgba(5,8,17,0.05)_28%,rgba(5,8,17,0.12)_65%,rgba(5,8,17,0.92)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#050811_0%,rgba(5,8,17,0.92)_38%,rgba(5,8,17,0.28)_58%,transparent_75%)] lg:hidden" />

      {/* Scroll-responsive contrast veil */}
      <motion.div
        style={{ opacity: scrimOpacity }}
        className="absolute inset-0 bg-[#050811]"
      />
    </div>
  );
}
