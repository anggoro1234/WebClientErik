import { useEffect, useRef, useState } from 'react';
import { Hammer } from 'lucide-react';
import { MotionConfig, motion, useScroll, useTransform } from 'motion/react';
import { HeroEntrance } from './components/HeroEntrance';
import { PortfolioSections } from './components/PortfolioSections';
import { EASE, ScrollProgress } from './components/motion/primitives';
import { ScrollTrigger, SmoothScroll, scrollToElement, scrollToNav } from './lib/smoothScroll';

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

  // Menu aktif mengikuti halaman animasi yang sedang tampil (GSAP ScrollTrigger).
  useEffect(() => {
    const triggers = NAV_ITEMS.map((item) => {
      const el = document.getElementById(item.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 70%',
        end: 'bottom 70%',
        onToggle: (self) => {
          if (self.isActive) setActiveSection(item.id);
        },
      });
    });
    ScrollTrigger.refresh();
    return () => triggers.forEach((t) => t?.kill());
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Klik menu: meluncur ke halaman yang animasinya sedang tampil (judul sudah tersusun).
  const scrollToSection = (id: string) => scrollToNav(id);

  const handleReplayHero = () => {
    if (window.scrollY > 24) {
      scrollToNav('home');
    }
    setReplaySignal((prev) => prev + 1);
  };

  const headerClass = scrolled
    ? 'border-b border-[var(--color-border-soft)] bg-[var(--color-bg-card)]/90 backdrop-blur-md'
    : 'bg-transparent';

  return (
    <SmoothScroll>
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]">
      {/* ScrollProgress bar hidden per user request */}
      {/* <ScrollProgress /> */}

      {/* Contractor Top Bar: Wordmark — Nav Links — Primary CTA */}
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-30 transition-[background-color,border-color] duration-300 ${headerClass}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4 sm:px-10">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleReplayHero}
              title="Replay construction animation"
              aria-label="Replay hero construction animation"
              className="group inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-navy-primary)]/12 bg-[var(--color-bg-card)]/80 text-[var(--color-navy-primary)] transition-all duration-200 hover:border-[var(--color-orange-primary)]/50 hover:bg-[var(--color-orange-soft)] hover:text-[var(--color-orange-primary)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)]"
            >
              <Hammer
                className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12 group-active:rotate-12"
                aria-hidden="true"
              />
            </button>
            <a
              href="#home"
              className="font-display-wide text-xs tracking-[0.22em] whitespace-nowrap text-[var(--color-navy-primary)] uppercase shrink-0 sm:text-sm"
            >
              Tubagus Farry
            </a>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 text-sm font-medium text-[var(--color-navy-secondary)] md:flex"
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
                  className={`relative whitespace-nowrap py-1 transition-colors duration-300 hover:text-[var(--color-orange-primary)] shrink-0 ${
                    isActive ? 'text-[var(--color-orange-primary)]' : ''
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <motion.button
            type="button"
            onClick={() => scrollToElement(document.getElementById('contact-content'), -72)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="rounded-lg border border-[var(--color-orange-border)] bg-[var(--color-orange-soft)] px-4 py-2 text-xs font-medium whitespace-nowrap text-[var(--color-orange-primary)] transition-colors hover:border-[var(--color-orange-primary)] hover:bg-[var(--color-orange-primary)]/20 hover:text-[var(--color-orange-secondary)] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)]"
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
    </SmoothScroll>
  );
}
