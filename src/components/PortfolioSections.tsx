import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  EASE,
  Eyebrow,
  Reveal,
  SOFT_SPRING,
  Stagger,
  StaggerItem,
  staggerItem,
} from './motion/primitives';
import { WordHeading } from './motion/gsapText';
import { getLenis, scrollToElement } from '../lib/smoothScroll';
import { ProfileAboutSection } from './ProfileAboutSection';
import {
  AboutTitleStage,
  CertificatesZoomStage,
  ExperienceZoomStage,
} from './motion/PageStages';
import { PDFViewer } from './PDFViewer';
import { CategoryFolders } from './CategoryFolders';
import { ExperienceSection } from './ExperienceSection';
import profilePortrait from '../assets/profile-portrait.webp';
import {
  CAPABILITIES,
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  ProjectCategory,
} from '../data/portfolioData';

const MAX_ITEMS_PER_CATEGORY = 5; // Show max 5 certificates per category

export const PortfolioSections: React.FC = () => {
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(
    null,
  );

  // Contact form state with explicit validation
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Parallax halus untuk foto di bagian kontak
  const contactRef = React.useRef<HTMLElement | null>(null);
  const { scrollYProgress: contactProgress } = useScroll({
    target: contactRef,
    offset: ['start end', 'end start'],
  });
  const portraitY = useTransform(contactProgress, [0, 1], ['-7%', '7%']);

  // Filter and limit projects by category
  const visibleProjects = React.useMemo(() => {
    if (selectedCategory === 'All') {
      // For "All", show max 5 from each category
      const categories: Exclude<ProjectCategory, 'All'>[] = [
        'Media Production',
        'Visual Arts',
        'Digital Marketing',
        'Communication',
        'Safety & Health'
      ];
      
      const result: PortfolioProject[] = [];
      categories.forEach(cat => {
        const categoryProjects = PORTFOLIO_PROJECTS
          .filter(p => p.category === cat)
          .slice(0, MAX_ITEMS_PER_CATEGORY);
        result.push(...categoryProjects);
      });
      
      return result;
    } else {
      // For specific category, show max 5
      return PORTFOLIO_PROJECTS
        .filter(p => p.category === selectedCategory)
        .slice(0, MAX_ITEMS_PER_CATEGORY);
    }
  }, [selectedCategory]);

  // Saat kategori berganti, geser halus ke awal daftar sertifikat (bukan ke halaman judulnya).
  const firstCategoryRender = React.useRef(true);
  useEffect(() => {
    if (firstCategoryRender.current) {
      firstCategoryRender.current = false;
      return;
    }
    scrollToElement(document.getElementById('certificates-content'), -88);
  }, [selectedCategory]);

  // Modal terbuka: kunci scroll halaman (Lenis) dan tutup dengan Escape
  useEffect(() => {
    if (!activeProject) return;
    getLenis()?.stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      getLenis()?.start();
    };
  }, [activeProject]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please provide a valid email address.');
      return;
    }
    if (trimmedMessage.length < 12) {
      setFormError('Please include at least a brief message (12+ characters).');
      return;
    }

    setFormError(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="relative bg-[var(--color-bg-primary)] text-[var(--color-navy-primary)]">
      {/* ABOUT: judul muncul per kata, lalu profil langsung menyambung di bawahnya */}
      <div id="about" className="bg-[var(--color-bg-primary)]">
        <AboutTitleStage />
        <ProfileAboutSection />
      </div>

      {/* EXPERIENCE */}
      <div id="experience">
      <ExperienceZoomStage />

      {/* Experience Section - Professional Skills & Expertise */}
      <section
        aria-labelledby="experience-heading"
        className="mx-auto max-w-6xl px-6 pt-8 pb-20 sm:px-10 sm:pt-12 sm:pb-24"
      >
        <div className="max-w-xl">
          <Eyebrow className="text-xs font-medium tracking-[0.22em] text-[var(--color-gold)] uppercase">
            Core Competencies
          </Eyebrow>
          <WordHeading
            id="experience-heading"
            text="Professional Skills & Expertise"
            className="mt-3 text-3xl font-semibold tracking-tight text-[var(--color-navy-primary)] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          />
        </div>

        <Stagger className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3" stagger={0.16} delayChildren={0.15}>
          {CAPABILITIES.map((item) => (
            <motion.div
              key={item.index}
              variants={{
                ...staggerItem,
                hover: { y: -6, transition: { type: 'spring', stiffness: 300, damping: 22 } },
              }}
              whileHover="hover"
              className="group relative space-y-3 pt-6"
            >
              {/* garis amber yang "digambar" saat kartu muncul & memanjang saat hover */}
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[var(--color-border)]">
                <motion.div
                  className="h-full origin-left bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)]"
                  variants={{
                    hidden: { scaleX: 0 },
                    show: { scaleX: 0.3, transition: { duration: 1.1, ease: EASE, delay: 0.3 } },
                    hover: { scaleX: 1, transition: { duration: 0.6, ease: EASE } },
                  }}
                />
              </div>
              <p className="font-mono-tech text-sm font-medium text-[var(--color-gold)] transition-transform duration-500 group-hover:translate-x-1">
                {item.index}
              </p>
              <h3 className="text-lg font-semibold text-[var(--color-navy-primary)]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--color-text-primary)]">
                {item.description}
              </p>
              <p className="pt-2 text-xs text-[var(--color-text-muted)]">{item.focus}</p>
            </motion.div>
          ))}
        </Stagger>
      </section>

      {/* Work History - Client Experience Gallery */}
      <ExperienceSection />

      </div>

      {/* CERTIFICATES: tulisan membesar sampai membanjiri layar, lalu daftar folder */}
      <div id="certificates">
      <CertificatesZoomStage />

      <section
        id="certificates-content"
        aria-labelledby="certificates-heading"
        className="mx-auto max-w-6xl px-6 pt-12 pb-24 sm:px-10 sm:pt-16 sm:pb-28"
      >
        <div className="max-w-xl">
          <Eyebrow className="text-xs font-medium tracking-[0.22em] text-[var(--color-gold)] uppercase">
            Professional Certifications
          </Eyebrow>
          <WordHeading
            id="certificates-heading"
            text="My Certificates"
            className="mt-3 text-3xl font-semibold tracking-tight text-[var(--color-navy-primary)] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          />
        </div>

        {/* Show Folder View for "All" category, Grid View for specific categories.
            Perpindahan antar tampilan memakai crossfade + slide supaya terasa seperti "buka folder". */}
        <AnimatePresence mode="wait" initial={false}>
        {selectedCategory === 'All' ? (
          <motion.div
            key="folders"
            exit={{ opacity: 0, y: -24, scale: 0.97, filter: 'blur(6px)' }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <CategoryFolders onCategorySelect={(category) => setSelectedCategory(category)} />
          </motion.div>
        ) : (
          <motion.div
            key={`grid-${selectedCategory}`}
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {/* Back to All button */}
            <motion.button
              type="button"
              onClick={() => setSelectedCategory('All')}
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.96 }}
              className="mt-8 inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-orange-primary)] transition-colors"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Categories
            </motion.button>
            
            <Stagger className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2" stagger={0.1} delayChildren={0.1} inView={false}>
            {visibleProjects.map((project) => (
            <motion.article
              key={project.id}
              variants={{
                hidden: { opacity: 0, y: 44, scale: 0.97 },
                show: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)',
                  transition: { duration: 0.8, ease: EASE },
                },
                hover: {
                  y: -8,
                  scale: 1,
                  boxShadow: '0 24px 44px -18px rgba(15, 23, 42, 0.28)',
                  transition: SOFT_SPRING,
                },
              }}
              whileHover="hover"
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] transition-colors duration-300 hover:border-[var(--color-orange-primary)]/60"
            >
              {/* Certificate Image, PDF, or Placeholder */}
              {project.image ? (
                project.isPdf ? (
                  <PDFViewer 
                    pdfUrl={project.image} 
                    title={project.title}
                    accentFrom={project.accentFrom}
                    accentTo={project.accentTo}
                  />
                ) : (
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-bg-secondary)]">
                    <motion.img
                      src={project.image}
                      alt={`Certificate for ${project.title}`}
                      className="h-full w-full object-contain p-4 will-change-transform"
                      loading="lazy"
                      decoding="async"
                      variants={{ hover: { scale: 1.05, transition: { duration: 0.7, ease: EASE } } }}
                    />
                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                )
              ) : (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]">
                  <div className="flex h-full w-full items-center justify-center p-8">
                    <div className="text-center">
                      <div 
                        className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
                        style={{
                          background: `linear-gradient(135deg, ${project.accentFrom}, ${project.accentTo})`
                        }}
                      >
                        <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-[var(--color-text-primary)]">Certificate Document</p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">{project.category}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-7 sm:p-8">
                {/* Minimal geometric accent hairline unique to each project */}
                <div
                  className="mb-6 h-[2px] w-16 rounded-full"
                  style={{
                    backgroundImage: `linear-gradient(90deg, ${project.accentFrom}, ${project.accentTo})`,
                  }}
                />

                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.client}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tech">{project.year}</span>
                </div>

                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--color-navy-primary)]">
                  {project.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-primary)]">
                  {project.summary}
                </p>
              </div>

              <div className="mt-auto px-7 pb-7 sm:px-8 sm:pb-8 flex items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
                <p className="text-xs text-[var(--color-text-muted)]">{project.outcome}</p>
                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  aria-label={`View details for ${project.title}`}
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[var(--color-orange-primary)] transition-colors hover:text-[var(--color-navy-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)]"
                >
                  <span>View Details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          ))}
            </Stagger>
          </motion.div>
        )}
        </AnimatePresence>
      </section>

      </div>

      {/* CONTACT: form kontak dengan foto client */}
      <div id="contact">

      <section
        id="contact-content"
        ref={contactRef}
        aria-labelledby="contact-heading"
        className="relative mx-auto max-w-6xl overflow-hidden px-6 pt-12 pb-24 sm:px-10 sm:pt-16 sm:pb-28"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 opacity-40">
          <motion.div
            animate={{ x: [0, 28, 0], y: [0, -22, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-20 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -24, 0], y: [0, 26, 0] }}
            transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-20 left-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"
          />
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column - Contact Info Card */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <Eyebrow className="text-xs font-medium tracking-[0.22em] text-[var(--color-gold)] uppercase">
                Get In Touch
              </Eyebrow>
              <WordHeading
                id="contact-heading"
                text="Let's Connect"
                className="mt-3 text-3xl font-semibold tracking-tight text-[var(--color-navy-primary)] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              />
              <Reveal delay={0.2} distance={22}>
                <p className="mt-4 text-base leading-relaxed text-[var(--color-text-primary)]">
                  Interested in collaboration or have questions about my services? 
                  Reach out and I'll get back to you as soon as possible.
                </p>
              </Reveal>
            </div>

            {/* Contact Methods Card */}
            <Stagger className="space-y-4 pt-4" stagger={0.14} delayChildren={0.2}>
              {/* Email */}
              <motion.div variants={staggerItem} whileHover={{ x: 6 }} transition={{ type: "spring", stiffness: 320, damping: 24 }} className="flex items-start gap-4 p-4 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] hover:border-[var(--color-orange-primary)]/50 hover:shadow-sm transition-[border-color,box-shadow] group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--color-orange-primary)]/10 to-[var(--color-orange-primary)]/5 group-hover:from-[var(--color-orange-primary)]/20 group-hover:to-[var(--color-orange-primary)]/10 transition-colors">
                  <svg className="h-5 w-5 text-[var(--color-orange-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-navy-primary)]">Email</h3>
                  <a href="mailto:tubagusfarry@example.com" className="mt-0.5 text-sm text-[var(--color-text-primary)] hover:text-[var(--color-orange-primary)] transition-colors">
                    tubagusfarry@example.com
                  </a>
                </div>
              </motion.div>

              {/* Phone */}
              <motion.div variants={staggerItem} whileHover={{ x: 6 }} transition={{ type: "spring", stiffness: 320, damping: 24 }} className="flex items-start gap-4 p-4 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] hover:border-blue-500/50 hover:shadow-sm transition-[border-color,box-shadow] group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 group-hover:from-blue-500/20 group-hover:to-cyan-500/20 transition-colors">
                  <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-navy-primary)]">Phone</h3>
                  <a href="tel:+6281234567890" className="mt-0.5 text-sm text-[var(--color-text-primary)] hover:text-blue-600 transition-colors">
                    +62 812-3456-7890
                  </a>
                </div>
              </motion.div>

              {/* Location */}
              <motion.div variants={staggerItem} whileHover={{ x: 6 }} transition={{ type: "spring", stiffness: 320, damping: 24 }} className="flex items-start gap-4 p-4 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] hover:border-purple-500/50 hover:shadow-sm transition-[border-color,box-shadow] group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 group-hover:from-purple-500/20 group-hover:to-pink-500/20 transition-colors">
                  <svg className="h-5 w-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-navy-primary)]">Location</h3>
                  <p className="mt-0.5 text-sm text-[var(--color-text-primary)]">
                    Bandung, Indonesia
                  </p>
                </div>
              </motion.div>
            </Stagger>
          </div>

          {/* Right Column - Client Professional Photo */}
          <motion.div
            className="lg:col-span-7"
            initial={{ clipPath: 'inset(100% 0% 0% 0% round 16px)', opacity: 0 }}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.3, ease: EASE }}
          >
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-lg h-full">
              <div className="relative h-full min-h-[600px] overflow-hidden bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]">
                <motion.img
                  src={profilePortrait}
                  alt="Tubagus Farry Nur Ramadhana - Safety Professional"
                  className="h-full w-full object-cover object-center will-change-transform"
                  style={{ y: portraitY, scale: 1.16 }}
                  initial={{ filter: 'blur(12px)' }}
                  whileInView={{ filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
                />
                {/* Gradient overlay */}
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--color-navy-primary)]/70 to-transparent"></div>
                {/* Name overlay */}
                <Stagger className="absolute inset-x-0 bottom-0 p-8" stagger={0.12} delayChildren={0.9} amount={0.3}>
                  <StaggerItem>
                    <p className="text-2xl font-bold text-white drop-shadow-lg">
                      Tubagus Farry Nur Ramadhana
                    </p>
                  </StaggerItem>
                  <StaggerItem>
                    <p className="mt-2 text-sm text-white/95 drop-shadow">
                      Safety & Media Production Professional
                    </p>
                  </StaggerItem>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {['K3 Certified', 'Media Production', 'Visual Arts'].map((tag) => (
                      <StaggerItem key={tag}>
                        <span className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white border border-white/30">
                          {tag}
                        </span>
                      </StaggerItem>
                    ))}
                  </div>
                </Stagger>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      </div>

      {/* Quiet Editorial Footer */}
      <footer className="mx-auto max-w-6xl border-t border-[var(--color-border)] px-6 py-10 sm:px-10">
        <Reveal distance={20} duration={0.9} amount={0.6}>
          <div className="flex flex-col items-start justify-between gap-4 text-xs text-[var(--color-text-muted)] sm:flex-row sm:items-center">
            <p>© 2026 Tubagus Farry Nur Ramadhana. All rights reserved.</p>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                const lenis = getLenis();
                if (lenis) lenis.scrollTo(0, { duration: 2 });
                else window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-1.5 text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-orange-primary)]"
            >
              <span>Back to Top</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 group-hover:-translate-y-1"
              >
                ↑
              </span>
            </a>
          </div>
        </Reveal>
      </footer>

      {/* Accessible Project Detail Modal */}
      <AnimatePresence>
      {activeProject && (
        <motion.div
          key="project-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-navy-primary)]/80 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveProject(null);
            }
          }}
        >
          <motion.div
            data-lenis-prevent
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-xl"
            initial={{ opacity: 0, y: 60, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project details"
              className="sticky top-5 right-5 z-10 ml-auto mr-5 mt-5 rounded-lg p-2 bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-navy-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-orange-primary)] shadow-sm"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Certificate Image, PDF, or Placeholder */}
            {activeProject.image ? (
              activeProject.isPdf ? (
                <div className="relative w-full bg-[var(--color-bg-card)] border-b border-[var(--color-border)]">
                  <div className="p-4">
                    <embed
                      src={`${activeProject.image}#view=FitH&toolbar=1`}
                      type="application/pdf"
                      className="w-full h-[70vh] rounded-lg border border-[var(--color-border)]"
                      title={activeProject.title}
                    />
                  </div>
                  <div className="px-6 py-4 bg-[var(--color-bg-primary)] border-t border-[var(--color-border)]">
                    <a
                      href={activeProject.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-orange-primary)] hover:text-[var(--color-navy-primary)]"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      <span>Open PDF in new tab</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="relative w-full bg-[var(--color-bg-primary)] border-b border-[var(--color-border)]">
                  <img
                    src={activeProject.image}
                    alt={`Certificate for ${activeProject.title}`}
                    className="w-full h-auto object-contain max-h-[60vh] p-6"
                  />
                </div>
              )
            ) : (
              <div className="relative w-full bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)] border-b border-[var(--color-border)]">
                <div className="flex items-center justify-center py-16 px-8">
                  <div className="text-center">
                    <div 
                      className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${activeProject.accentFrom}, ${activeProject.accentTo})`
                      }}
                    >
                      <svg className="h-10 w-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="text-base font-medium text-[var(--color-text-primary)]">Certificate Document</p>
                    <p className="mt-2 text-sm text-[var(--color-text-muted)]">{activeProject.category} · {activeProject.year}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="p-7 sm:p-8">
              <div
                className="mb-5 h-[2px] w-20 rounded-full"
                style={{
                  backgroundImage: `linear-gradient(90deg, ${activeProject.accentFrom}, ${activeProject.accentTo})`,
                }}
              />

              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
                <span>{activeProject.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProject.client}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tech">{activeProject.year}</span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-3 text-2xl font-semibold tracking-tight text-[var(--color-navy-primary)]"
              >
                {activeProject.title}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-[var(--color-text-primary)]">
                {activeProject.summary}
              </p>

              <div className="mt-6 space-y-4 border-t border-[var(--color-border)] pt-5 text-sm">
                <div>
                  <p className="text-xs font-medium text-[var(--color-orange-primary)]">Outcome</p>
                  <p className="mt-1 text-[var(--color-text-primary)]">{activeProject.outcome}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[var(--color-orange-primary)]">Skills & Competencies</p>
                  <p className="mt-1 text-[var(--color-text-primary)]">
                    {activeProject.architecture}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};
