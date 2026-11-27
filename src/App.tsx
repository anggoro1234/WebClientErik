import { useEffect, useState } from 'react';
import { Hammer } from 'lucide-react';
import { HeroEntrance } from './components/HeroEntrance';
import { PortfolioSections } from './components/PortfolioSections';

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [replaySignal, setReplaySignal] = useState(0);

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
    if (el) {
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
    <div className="min-h-screen bg-[#fafafa] text-slate-900">
      {/* Contractor Top Bar: Wordmark — Nav Links — Primary CTA */}
      <header className={`fixed inset-x-0 top-0 z-30 transition-colors duration-200 ${headerClass}`}>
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
            <a
              href="#home"
              className="whitespace-nowrap transition-colors hover:text-amber-600 shrink-0"
            >
              Home
            </a>
            <a
              href="#about"
              className="whitespace-nowrap transition-colors hover:text-amber-600 shrink-0"
            >
              About
            </a>
            <a
              href="#certificates"
              className="whitespace-nowrap transition-colors hover:text-amber-600 shrink-0"
            >
              Certificates
            </a>
            <a
              href="#contact"
              className="whitespace-nowrap transition-colors hover:text-amber-600 shrink-0"
            >
              Contact
            </a>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-medium whitespace-nowrap text-amber-700 transition-colors hover:border-amber-600 hover:bg-amber-500/20 hover:text-amber-800 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            Contact Me
          </button>
        </div>
      </header>

      <main>
        <HeroEntrance
          replaySignal={replaySignal}
          onEnterPortfolio={() => scrollToSection('portfolio')}
        />
        <PortfolioSections />
      </main>
    </div>
  );
}
