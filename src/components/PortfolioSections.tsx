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
      {/* ABOUT: judul naik pelan, lalu membesar sambil miring sampai membanjiri layar; profil menyambung di bawahnya */}
      <div id="about" className="bg-[var(--color-bg-primary)]">
        <AboutTitleStage />
        <ProfileAboutSection />
      </div>

      {/* EXPERIENCE */}
      <div id="experience">
      <ExperienceZoomStage />

      {/* Professional Journey - Work History */}
      <ExperienceSection />

      </div>

      {/* CERTIFICATES: huruf datang bergantian dari kiri-kanan, lalu menyebar; setelah itu daftar folder */}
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
        className="relative mx-auto max-w-7xl overflow-hidden px-6 pt-20 pb-32 sm:px-10 sm:pt-28 sm:pb-40"
      >
        {/* Animated Background Elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-bg-primary)] via-[var(--color-bg-secondary)] to-[var(--color-bg-primary)]" />
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
              opacity: [0.03, 0.06, 0.03]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-10 right-10 w-96 h-96 bg-gradient-to-br from-[var(--color-orange-primary)] to-[var(--color-gold)] rounded-full blur-3xl"
          />
          <motion.div
            animate={{ 
              scale: [1, 1.3, 1],
              rotate: [0, -90, 0],
              opacity: [0.04, 0.08, 0.04]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear", delay: 2 }}
            className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full blur-3xl"
          />
        </div>

        {/* Header Section */}
        <div className="text-center mb-16">
          <Eyebrow className="text-xs font-medium tracking-[0.22em] text-[var(--color-gold)] uppercase">
            Get In Touch
          </Eyebrow>
          <WordHeading
            id="contact-heading"
            text="Let's Connect"
            className="mt-3 text-4xl font-semibold tracking-tight text-[var(--color-navy-primary)] sm:text-5xl md:text-6xl"
            style={{ textWrap: 'balance' }}
          />
          <Reveal delay={0.2} distance={22}>
            <p className="mt-6 text-base md:text-lg leading-relaxed text-[var(--color-text-primary)] max-w-2xl mx-auto">
              Tertarik untuk berkolaborasi atau ada pertanyaan tentang layanan saya? 
              Hubungi saya melalui platform di bawah ini dan saya akan segera merespons.
            </p>
          </Reveal>
        </div>

        {/* Contact Grid - Modern Bento Box Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
          {/* WhatsApp - Large Featured Card */}
          <Stagger className="md:col-span-2 lg:col-span-1" stagger={0.1} delayChildren={0.3}>
            <StaggerItem>
              <motion.a
                href="https://wa.me/6287822242207"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative block h-full min-h-[280px] overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--color-navy-primary)] to-[var(--color-navy-secondary)] p-8 shadow-xl hover:shadow-2xl transition-all duration-500"
              >
                {/* Animated Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-10 -right-10 w-40 h-40 border-[20px] border-white rounded-full"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute -bottom-10 -left-10 w-32 h-32 border-[15px] border-white rounded-full"
                  />
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                      <svg className="h-10 w-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </div>
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-3 h-3 bg-white rounded-full"
                    />
                  </div>
                  
                  <div className="mt-auto">
                    <h3 className="text-2xl font-bold text-white mb-2">WhatsApp</h3>
                    <p className="text-white/90 text-lg font-medium mb-1">+62 878-2224-2207</p>
                    <p className="text-white/70 text-sm">Klik untuk chat langsung</p>
                  </div>

                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
              </motion.a>
            </StaggerItem>
          </Stagger>

          {/* LinkedIn */}
          <Stagger className="lg:col-span-1" stagger={0.1} delayChildren={0.4}>
            <StaggerItem>
              <motion.a
                href="https://www.linkedin.com/in/tubagus-farry/"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative block h-full min-h-[280px] overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--color-orange-primary)] to-[var(--color-orange-secondary)] p-8 shadow-xl hover:shadow-2xl transition-all duration-500"
              >
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-16 translate-x-16" />
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl w-fit mb-6">
                    <svg className="h-10 w-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </div>
                  
                  <div className="mt-auto">
                    <h3 className="text-2xl font-bold text-white mb-2">LinkedIn</h3>
                    <p className="text-white/90 text-sm font-medium mb-1">tubagus-farry</p>
                    <p className="text-white/70 text-sm">Lihat profil profesional</p>
                  </div>

                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
              </motion.a>
            </StaggerItem>
          </Stagger>

          {/* Instagram */}
          <Stagger className="lg:col-span-1" stagger={0.1} delayChildren={0.5}>
            <StaggerItem>
              <motion.a
                href="https://www.instagram.com/erick.oaoe"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative block h-full min-h-[280px] overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)] p-8 shadow-xl hover:shadow-2xl transition-all duration-500"
              >
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute bottom-0 left-0 w-40 h-40 bg-white rounded-full translate-y-20 -translate-x-20" />
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl w-fit mb-6">
                    <svg className="h-10 w-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </div>
                  
                  <div className="mt-auto">
                    <h3 className="text-2xl font-bold text-white mb-2">Instagram</h3>
                    <p className="text-white/90 text-sm font-medium mb-1">@erick.oaoe</p>
                    <p className="text-white/70 text-sm">Follow untuk updates</p>
                  </div>

                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
              </motion.a>
            </StaggerItem>
          </Stagger>

          {/* Email */}
          <Stagger className="md:col-span-1" stagger={0.1} delayChildren={0.6}>
            <StaggerItem>
              <motion.a
                href="mailto:ericktham073@gmail.com"
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative block h-full min-h-[200px] overflow-hidden rounded-3xl bg-[var(--color-bg-card)] border-2 border-[var(--color-border)] hover:border-[var(--color-orange-primary)] p-6 shadow-lg hover:shadow-xl transition-all duration-500"
              >
                <div className="relative z-10 flex flex-col h-full">
                  <div className="p-3 bg-gradient-to-br from-[var(--color-orange-primary)]/10 to-[var(--color-gold)]/10 rounded-xl w-fit mb-4">
                    <svg className="h-8 w-8 text-[var(--color-orange-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  
                  <div className="mt-auto">
                    <h3 className="text-lg font-bold text-[var(--color-navy-primary)] mb-1">Email</h3>
                    <p className="text-[var(--color-text-primary)] text-sm font-medium">ericktham073@gmail.com</p>
                  </div>

                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-6 h-6 text-[var(--color-orange-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
              </motion.a>
            </StaggerItem>
          </Stagger>

          {/* Location */}
          <Stagger className="md:col-span-1" stagger={0.1} delayChildren={0.7}>
            <StaggerItem>
              <motion.div
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative block h-full min-h-[200px] overflow-hidden rounded-3xl bg-[var(--color-bg-card)] border-2 border-[var(--color-border)] hover:border-[var(--color-gold)] p-6 shadow-lg hover:shadow-xl transition-all duration-500"
              >
                <div className="relative z-10 flex flex-col h-full">
                  <div className="p-3 bg-gradient-to-br from-[var(--color-gold)]/10 to-[var(--color-gold-dark)]/10 rounded-xl w-fit mb-4">
                    <svg className="h-8 w-8 text-[var(--color-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  
                  <div className="mt-auto">
                    <h3 className="text-lg font-bold text-[var(--color-navy-primary)] mb-1">Lokasi</h3>
                    <p className="text-[var(--color-text-primary)] text-sm font-medium">Bekasi, Jawa Barat, Indonesia</p>
                  </div>
                </div>
              </motion.div>
            </StaggerItem>
          </Stagger>
        </div>

        {/* Profile Image Section - Full Width with Modern Design */}
        <Reveal delay={0.8} distance={40}>
          <div className="relative max-w-5xl mx-auto">
            <div className="overflow-hidden rounded-3xl border-2 border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-2xl">
              <div className="relative h-[400px] md:h-[500px] overflow-hidden bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]">
                <motion.img
                  src={profilePortrait}
                  alt="Tubagus Farry Nur Ramadhana - Safety Professional"
                  className="h-full w-full object-cover object-center"
                  style={{ y: portraitY, scale: 1.1 }}
                  initial={{ filter: 'blur(12px)', opacity: 0 }}
                  whileInView={{ filter: 'blur(0px)', opacity: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 1.2, ease: EASE }}
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-navy-primary)]/80 via-[var(--color-navy-primary)]/40 to-transparent" />
                
                {/* Info Overlay */}
                <div className="absolute inset-x-0 bottom-0 p-8 md:p-12">
                  <Stagger className="space-y-4" stagger={0.15} delayChildren={1} amount={0.3}>
                    <StaggerItem>
                      <h3 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
                        Tubagus Farry Nur Ramadhana
                      </h3>
                    </StaggerItem>
                    <StaggerItem>
                      <p className="text-lg md:text-xl text-white/95 drop-shadow">
                        Safety & Media Production Professional
                      </p>
                    </StaggerItem>
                    <div className="flex flex-wrap gap-3 pt-2">
                      {[
                        { label: 'K3 Certified', color: 'from-[var(--color-navy-primary)]/20 to-[var(--color-navy-secondary)]/20 border-[var(--color-navy-primary)]/30' },
                        { label: 'Media Production', color: 'from-[var(--color-orange-primary)]/20 to-[var(--color-orange-secondary)]/20 border-[var(--color-orange-primary)]/30' },
                        { label: 'Visual Arts', color: 'from-[var(--color-gold)]/20 to-[var(--color-gold-dark)]/20 border-[var(--color-gold)]/30' }
                      ].map((tag) => (
                        <StaggerItem key={tag.label}>
                          <span className={`inline-flex items-center rounded-full bg-gradient-to-r ${tag.color} backdrop-blur-md px-4 py-2 text-sm font-semibold text-white border`}>
                            {tag.label}
                          </span>
                        </StaggerItem>
                      ))}
                    </div>
                  </Stagger>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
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
