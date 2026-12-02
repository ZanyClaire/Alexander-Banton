import { useEffect } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { PROFILE } from '../data/seedProjects';

const AMBIENT_MOTES = [
  { id: 'm1', left: '11%', top: '22%', size: 3, delay: 0, duration: 7.5 },
  { id: 'm2', left: '86%', top: '18%', size: 2.5, delay: 1.4, duration: 8.5 },
  { id: 'm3', left: '16%', top: '74%', size: 2.5, delay: 2.1, duration: 9.2 },
  { id: 'm4', left: '89%', top: '66%', size: 3, delay: 0.8, duration: 8.0 },
  { id: 'm5', left: '78%', top: '34%', size: 2, delay: 3.0, duration: 10.0 },
  { id: 'm6', left: '24%', top: '42%', size: 2, delay: 1.8, duration: 9.6 },
];

interface ScrollPortraitStageProps {
  paused?: boolean;
}

export function ScrollPortraitStage({ paused = false }: ScrollPortraitStageProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 42,
    damping: 24,
    mass: 0.7,
  });

  // Silky cursor-reactive volumetric light on desktop (zero React state re-renders, zero blur filter)
  const pointerX = useMotionValue(-360);
  const pointerY = useMotionValue(-360);
  const smoothPointerX = useSpring(pointerX, { stiffness: 65, damping: 28, mass: 0.55 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 65, damping: 28, mass: 0.55 });

  useEffect(() => {
    if (paused || typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    const handlePointerMove = (e: PointerEvent) => {
      pointerX.set(e.clientX - 360);
      pointerY.set(e.clientY - 360);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [paused, pointerX, pointerY]);

  // Wide, overlapping film dissolve between Alexander's two formal studio portraits
  const heroOpacity = useTransform(smoothProgress, [0, 0.26, 0.58], [1, 0.94, 0]);
  const heroScale = useTransform(smoothProgress, [0, 0.58], [1.0, 1.06]);
  const heroY = useTransform(smoothProgress, [0, 0.58], ['0%', '-2%']);

  const frontOpacity = useTransform(smoothProgress, [0.2, 0.52, 0.85, 1], [0, 0.9, 0.82, 0.68]);
  const frontScale = useTransform(smoothProgress, [0.2, 0.66, 1], [1.05, 1.0, 1.05]);
  const frontY = useTransform(smoothProgress, [0.2, 1], ['1.8%', '-1.8%']);

  // Velvety scroll-responsive contrast veil (smooth transitions, no abrupt jumps)
  const scrimOpacity = useTransform(
    smoothProgress,
    [0, 0.2, 0.45, 0.7, 0.88, 1],
    [0.2, 0.58, 0.44, 0.4, 0.52, 0.7]
  );

  // Subtle ambient aurora parallax shift on scroll
  const auroraY = useTransform(smoothProgress, [0, 1], ['0%', '-8%']);

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-portrait-stage"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050811] print:hidden"
    >
      {/* Multi-stop deep obsidian & midnight sapphire ambient base (smooth, band-free falloff) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 62% at 50% 36%, rgba(37, 99, 235, 0.26) 0%, rgba(23, 42, 89, 0.52) 34%, rgba(10, 17, 36, 0.84) 68%, #050811 100%)',
        }}
      />

      {/* Pre-feathered GPU-composited volumetric aurora ribbons (zero CSS blur for 60fps smoothness) */}
      <motion.div
        style={{ y: auroraY }}
        className="absolute inset-0 overflow-hidden"
      >
        <motion.div
          animate={
            paused
              ? undefined
              : {
                  x: ['-5%', '5%', '-2%', '-5%'],
                  y: ['-3%', '3%', '-2%', '-3%'],
                  scale: [1, 1.07, 0.97, 1],
                }
          }
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-[18%] -top-[10%] h-[780px] w-[780px] rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.28) 0%, rgba(37, 99, 235, 0.14) 26%, rgba(29, 78, 216, 0.05) 50%, rgba(15, 23, 42, 0.01) 66%, transparent 74%)',
          }}
        />
        <motion.div
          animate={
            paused
              ? undefined
              : {
                  x: ['5%', '-5%', '3%', '5%'],
                  y: ['4%', '-3%', '2%', '4%'],
                  scale: [1, 0.95, 1.07, 1],
                }
          }
          transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-[18%] bottom-[-14%] h-[820px] w-[820px] rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(56, 189, 248, 0.22) 0%, rgba(59, 130, 246, 0.11) 28%, rgba(37, 99, 235, 0.04) 52%, transparent 72%)',
          }}
        />
        {/* Subtle studio light beam sweep for refined architectural sheen */}
        <motion.div
          animate={
            paused
              ? undefined
              : {
                  x: ['-12%', '12%', '-12%'],
                  opacity: [0.35, 0.6, 0.35],
                }
          }
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-[20%] left-[12%] h-[140%] w-[55%] -rotate-12 will-change-transform"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.03) 30%, rgba(147, 197, 253, 0.07) 50%, rgba(59, 130, 246, 0.03) 70%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Stage 1: Three-quarter editorial formal portrait */}
      <motion.div
        style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={PROFILE.cinemaHeroUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[50%_10%] md:object-center"
        />
      </motion.div>

      {/* Stage 2: Front-facing formal portrait for mid-to-bottom scroll chapters */}
      <motion.div
        style={{ opacity: frontOpacity, scale: frontScale, y: frontY }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={PROFILE.cinemaFrontUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[50%_10%] md:object-center"
        />
      </motion.div>

      {/* Interactive silky desktop spotlight halo following cursor (pure radial gradient, zero blur filter) */}
      <motion.div
        style={{ x: smoothPointerX, y: smoothPointerY }}
        className="hidden lg:block absolute top-0 left-0 h-[720px] w-[720px] rounded-full will-change-transform"
        aria-hidden="true"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(96, 165, 250, 0.16) 0%, rgba(59, 130, 246, 0.08) 26%, rgba(37, 99, 235, 0.025) 48%, transparent 68%)',
          }}
        />
      </motion.div>

      {/* Subtle architectural coordinate dot grid fading cleanly away from center */}
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(148, 163, 184, 0.55) 1px, transparent 1px)',
          backgroundSize: '34px 34px',
          maskImage:
            'radial-gradient(ellipse 72% 68% at 50% 45%, rgba(0,0,0,0.05) 15%, rgba(0,0,0,0.75) 75%, rgba(0,0,0,0.2) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 68% at 50% 45%, rgba(0,0,0,0.05) 15%, rgba(0,0,0,0.75) 75%, rgba(0,0,0,0.2) 100%)',
        }}
      />

      {/* Peripheral floating luminous motes for gentle atmospheric depth */}
      <div className="absolute inset-0 overflow-hidden">
        {AMBIENT_MOTES.map((mote) => (
          <motion.span
            key={mote.id}
            animate={
              paused
                ? undefined
                : {
                    y: [0, -14, 0],
                    opacity: [0.18, 0.65, 0.18],
                  }
            }
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full will-change-transform"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor: 'rgba(147, 197, 253, 0.85)',
              boxShadow: '0 0 12px 2px rgba(59, 130, 246, 0.45)',
            }}
          />
        ))}
      </div>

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
