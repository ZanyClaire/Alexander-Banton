import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { PROFILE } from '../data/seedProjects';
import { resolveAssetUrl } from '../utils/portfolio';
import { CinematicAtmosphereCanvas } from './CinematicAtmosphereCanvas';

interface ScrollPortraitStageProps {
  paused?: boolean;
}

const FILM_GRAIN_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E";

function detectLiteViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches;
}

export function ScrollPortraitStage({ paused = false }: ScrollPortraitStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isLiteDevice, setIsLiteDevice] = useState<boolean>(detectLiteViewport);
  const [pastHero, setPastHero] = useState<boolean>(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 26,
    mass: 0.45,
  });

  // Track viewport/pointer changes so mobile uses lightweight GPU-friendly backdrop
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1023px), (pointer: coarse)');
    const sync = () => setIsLiteDevice(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Automatically pause heavy hero video & canvas once scrolled past the hero section
  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (val) => {
      const nextPastHero = val > 0.32;
      setPastHero((prev) => (prev === nextPastHero ? prev : nextPastHero));
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  const animationsPaused = paused || pastHero;

  // Pause/resume background cinematic video cleanly for modals, offscreen scroll & reduced-motion users
  useEffect(() => {
    if (isLiteDevice) return;
    const video = videoRef.current;
    if (!video) return;
    // Explicitly enforce muted flags before play() to satisfy strict browser autoplay policies
    video.defaultMuted = true;
    video.muted = true;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (animationsPaused || reduced) {
      video.pause();
    } else {
      void video.play().catch(() => {
        // Ignore autoplay promise rejections in headless/strict environments
      });
    }
  }, [animationsPaused, isLiteDevice]);

  // Silky cursor-reactive studio spotlight + subtle cinema camera dolly parallax
  const pointerX = useMotionValue(-360);
  const pointerY = useMotionValue(-360);
  const dollyX = useMotionValue(0);
  const dollyY = useMotionValue(0);

  const smoothPointerX = useSpring(pointerX, { stiffness: 60, damping: 28, mass: 0.55 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 60, damping: 28, mass: 0.55 });
  const smoothDollyX = useSpring(dollyX, { stiffness: 36, damping: 24, mass: 0.8 });
  const smoothDollyY = useSpring(dollyY, { stiffness: 36, damping: 24, mass: 0.8 });

  useEffect(() => {
    if (animationsPaused || isLiteDevice || typeof window === 'undefined') {
      return;
    }
    const handlePointerMove = (e: PointerEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const nx = (e.clientX / vw - 0.5) * 2;
      const ny = (e.clientY / vh - 0.5) * 2;

      pointerX.set(e.clientX - 360);
      pointerY.set(e.clientY - 360);
      dollyX.set(-nx * 9);
      dollyY.set(-ny * 5);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [animationsPaused, dollyX, dollyY, isLiteDevice, pointerX, pointerY]);

  // Keep formal portrait & architectural video strong in the Hero, then quickly recede
  // into a deep obsidian canvas before #work so filter chips, cards, and headings stay razor-sharp.
  const heroOpacity = useTransform(smoothProgress, [0, 0.12, 0.24], [1, 0.35, 0]);
  const heroScale = useTransform(smoothProgress, [0, 0.3], [1.02, 1.07]);
  const heroY = useTransform(smoothProgress, [0, 0.3], ['0%', '-2%']);

  const frontOpacity = useTransform(smoothProgress, [0.18, 0.4, 0.8, 1], [0, 0.18, 0.14, 0.1]);
  const frontScale = useTransform(smoothProgress, [0.18, 0.66, 1], [1.05, 1.02, 1.06]);
  const frontY = useTransform(smoothProgress, [0.18, 1], ['1.5%', '-1.5%']);

  const videoOpacity = useTransform(smoothProgress, [0, 0.14, 0.3, 1], [0.82, 0.42, 0.16, 0.12]);

  // Velvety scroll-responsive contrast veil (keeps #work and lower sections clean & distraction-free)
  const scrimOpacity = useTransform(
    smoothProgress,
    [0, 0.1, 0.22, 0.65, 1],
    [0.1, 0.68, 0.84, 0.86, 0.9]
  );

  // Subtle ambient aurora parallax shift on scroll
  const auroraY = useTransform(smoothProgress, [0, 1], ['0%', '-8%']);

  // Lightweight GPU-friendly backdrop on mobile / coarse-pointer devices for silky 60fps scrolling
  if (isLiteDevice) {
    return (
      <div
        aria-hidden="true"
        data-testid="scroll-portrait-stage"
        className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh] min-h-screen z-0 overflow-hidden bg-[#050811] print:hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(88% 58% at 50% 24%, rgba(37, 99, 235, 0.26) 0%, rgba(23, 42, 89, 0.46) 34%, rgba(10, 17, 36, 0.86) 68%, #050811 100%)',
          }}
        />
        <motion.div
          style={{ opacity: heroOpacity }}
          className="absolute inset-x-0 top-14 h-[54svh] max-h-[460px] sm:h-[60svh] sm:max-h-[540px] [mask-image:linear-gradient(to_bottom,black_0%,black_62%,transparent_100%)]"
        >
          <img
            src={resolveAssetUrl(PROFILE.cinemaHeroUrl)}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[50%_14%]"
          />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(to_top,#050811_0%,rgba(5,8,17,0.92)_38%,rgba(5,8,17,0.28)_58%,transparent_75%)]" />
        <motion.div
          style={{ opacity: scrimOpacity }}
          className="absolute inset-0 bg-[#050811]"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-portrait-stage"
      className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh] min-h-screen z-0 overflow-hidden bg-[#050811] print:hidden"
    >
      {/* Multi-stop deep obsidian & midnight sapphire ambient base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(82% 64% at 50% 34%, rgba(37, 99, 235, 0.28) 0%, rgba(23, 42, 89, 0.52) 34%, rgba(10, 17, 36, 0.86) 68%, #050811 100%)',
        }}
      />

      {/* Slow drifting volumetric aurora backdrop */}
      <motion.div style={{ y: auroraY }} className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={
            animationsPaused
              ? undefined
              : {
                  x: ['-6%', '6%', '-2%', '-6%'],
                  y: ['-4%', '3%', '-2%', '-4%'],
                  scale: [1, 1.09, 0.96, 1],
                }
          }
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-[18%] -top-[10%] h-[820px] w-[820px] rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(37, 99, 235, 0.14) 28%, rgba(29, 78, 216, 0.05) 52%, transparent 74%)',
          }}
        />
        <motion.div
          animate={
            animationsPaused
              ? undefined
              : {
                  x: ['6%', '-6%', '3%', '6%'],
                  y: ['4%', '-4%', '2%', '4%'],
                  scale: [1, 0.95, 1.08, 1],
                }
          }
          transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-[18%] bottom-[-14%] h-[860px] w-[860px] rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(59, 130, 246, 0.12) 28%, rgba(37, 99, 235, 0.04) 52%, transparent 72%)',
          }}
        />
      </motion.div>

      {/* Camera-dolly parallax wrapper housing both living studio portraits */}
      <motion.div
        style={{ x: smoothDollyX, y: smoothDollyY }}
        className="absolute -inset-3 top-[-0.75rem] will-change-transform"
      >
        {/* Stage 1: Living Three-quarter editorial formal portrait with slow cinema breath */}
        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
          className="absolute inset-0 will-change-transform"
        >
          <motion.img
            src={resolveAssetUrl(PROFILE.cinemaHeroUrl)}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            animate={
              animationsPaused
                ? undefined
                : {
                    scale: [1, 1.038, 1.012, 1],
                    x: ['0%', '0.5%', '-0.4%', '0%'],
                    y: ['0%', '-0.5%', '0.25%', '0%'],
                  }
            }
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full object-cover object-center will-change-transform"
          />
        </motion.div>

        {/* Stage 2: Front-facing formal portrait for mid-to-bottom scroll chapters */}
        <motion.div
          style={{ opacity: frontOpacity, scale: frontScale, y: frontY }}
          className="absolute inset-0 will-change-transform"
        >
          <motion.img
            src={resolveAssetUrl(PROFILE.cinemaFrontUrl)}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            animate={
              paused
                ? undefined
                : {
                    scale: [1.01, 1.045, 1.01],
                    x: ['0%', '-0.4%', '0%'],
                  }
            }
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full object-cover object-center will-change-transform"
          />
        </motion.div>
      </motion.div>

      {/* 60fps Volumetric Studio Light Shafts, Anamorphic Rim Shimmer & Depth Bokeh Canvas */}
      <CinematicAtmosphereCanvas paused={animationsPaused} />

      {/* Seamless 1080p Architectural Depth Grid & Volumetric Fog Cinematic Video Layer */}
      <motion.div
        style={{ opacity: videoOpacity }}
        className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
      >
        <video
          ref={videoRef}
          data-testid="hero-cinematic-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={PROFILE.cinemaVideoPosterUrl}
          className="h-full w-full object-cover object-center"
        >
          <source src={PROFILE.cinemaVideoWebmUrl} type="video/webm" />
          <source src={PROFILE.cinemaVideoMp4Url} type="video/mp4" />
        </video>
      </motion.div>

      {/* Interactive silky desktop spotlight halo following cursor */}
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
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(148, 163, 184, 0.55) 1px, transparent 1px)',
          backgroundSize: '34px 34px',
          maskImage:
            'radial-gradient(ellipse 72% 68% at 50% 45%, rgba(0,0,0,0.04) 15%, rgba(0,0,0,0.7) 75%, rgba(0,0,0,0.18) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 68% at 50% 45%, rgba(0,0,0,0.04) 15%, rgba(0,0,0,0.7) 75%, rgba(0,0,0,0.18) 100%)',
        }}
      />

      {/* Lateral & vertical cinematic vignette framing scrims for crisp WCAG AA/AAA legibility */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(5,8,17,0.88)_0%,rgba(5,8,17,0.34)_28%,rgba(5,8,17,0.04)_50%,rgba(5,8,17,0.34)_72%,rgba(5,8,17,0.86)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(5,8,17,0.62)_0%,rgba(5,8,17,0.04)_28%,rgba(5,8,17,0.12)_65%,rgba(5,8,17,0.92)_100%)]" />

      {/* Subtle 35mm film grain layer (desktop only) */}
      <div
        className="hidden lg:block absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{ backgroundImage: `url("${FILM_GRAIN_SVG}")` }}
      />

      {/* Scroll-responsive contrast veil */}
      <motion.div
        style={{ opacity: scrimOpacity }}
        className="absolute inset-0 bg-[#050811]"
      />
    </div>
  );
}
