import { useEffect, useRef, useState } from 'react';
import { Hammer } from 'lucide-react';
import { MotionConfig, motion, useScroll, useTransform } from 'motion/react';
import { HeroEntrance } from './components/HeroEntrance';
import { PortfolioSections } from './components/PortfolioSections';
import { EASE, ScrollProgress } from './components/motion/primitives';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [replaySignal, setReplaySignal] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const heroWrapRef = useRef<HTMLDivElement | null>(null);

  // Hero "keluar" dengan halus saat di-scroll: sedikit turun (parallax) + memudar.
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroWrapRef,
    offset: ['start start', 'end start'],
  });
  const heroOpacity = useTransform(heroProgress, [0.35, 1], [1, 0.15]);
  const heroY = useTransform(heroProgress, [0, 1], ['0%', '14%']);

  // Tandai menu navigasi sesuai bagian yang sedang dibaca.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const targets = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    
    // For animated stages with scroll-driven animations, jump to the meaningful state
    if (id === 'about') {
      // Get the parent container (AboutTitleStage) which has the actual scroll height
      const aboutStage = el.closest('[aria-hidden="true"]') || el;
      const stageTop = aboutStage.getBoundingClientRect().top + window.scrollY;
      // AboutTitleStage is 130vh, jump to ~35% (45vh) where text is assembled and centered
      const targetScroll = stageTop + window.innerHeight * 0.35;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    } else if (id === 'experience') {
      const expTop = el.getBoundingClientRect().top + window.scrollY;
      // ExperienceZoomStage is 140vh, jump to ~25% (35vh) where text is visible and assembled
      const targetScroll = expTop + window.innerHeight * 0.25;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    } else if (id === 'certificates') {
      // Get the parent container (CertificatesZoomStage)
      const certStage = el.closest('[aria-hidden="true"]') || el;
      const stageTop = certStage.getBoundingClientRect().top + window.scrollY;
      // CertificatesZoomStage is 180vh, jump to ~20% (36vh) where text is visible and assembled
      const targetScroll = stageTop + window.innerHeight * 0.2;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleReplayHero = () => {
    if (window.scrollY > 24) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setReplaySignal((prev) => prev + 1);
  };

  const headerClass = scrolled
    ? 'border-b border-slate-200/60 bg-white/90 backdrop-blur-md'
    : 'bg-transparent';

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#fafafa] text-slate-900">
      <ScrollProgress />

      {/* Contractor Top Bar: Wordmark — Nav Links — Primary CTA */}
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-30 transition-colors duration-200 ${headerClass}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4 sm:px-10">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleReplayHero}
              title="Replay construction animation"
              aria-label="Replay hero construction animation"
              className="group inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#0F172A]/12 bg-[#FFFDF7]/80 text-[#0F172A] transition-all duration-200 hover:border-[#EA580C]/50 hover:bg-[#EA580C]/10 hover:text-[#EA580C] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              <Hammer
                className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12 group-active:rotate-12"
                aria-hidden="true"
              />
            </button>
            <a
              href="#home"
              className="font-display-wide text-xs tracking-[0.22em] whitespace-nowrap text-[#0F172A] uppercase shrink-0 sm:text-sm"
            >
              Tubagus Farry
            </a>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative whitespace-nowrap py-1 transition-colors duration-300 hover:text-amber-600 shrink-0 ${
                    isActive ? 'text-amber-600' : ''
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#EA580C] to-amber-400"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <motion.button
            type="button"
            onClick={() => scrollToSection('contact')}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-medium whitespace-nowrap text-amber-700 transition-colors hover:border-amber-600 hover:bg-amber-500/20 hover:text-amber-800 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            Contact Me
          </motion.button>
        </div>
      </motion.header>

      <main>
        <motion.div ref={heroWrapRef} style={{ opacity: heroOpacity, y: heroY }}>
          <HeroEntrance
            replaySignal={replaySignal}
            onEnterPortfolio={() => scrollToSection('about')}
          />
        </motion.div>
        <PortfolioSections />
      </main>
    </div>
    </MotionConfig>
  );
}
