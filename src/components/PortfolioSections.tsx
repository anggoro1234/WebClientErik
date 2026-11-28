import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { ProfileAboutSection } from './ProfileAboutSection';
import { PDFViewer } from './PDFViewer';
import { CategoryFolders } from './CategoryFolders';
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

  // Reset to page 1 when category changes
  useEffect(() => {
    // Scroll to certificates section when category changes
    const certificatesSection = document.getElementById('certificates');
    if (certificatesSection && selectedCategory !== 'All') {
      certificatesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedCategory]);

  // Close project detail modal on Escape
  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
    <div className="relative bg-white text-slate-900">
      {/* Subtle hairline divider separating the 100vh entrance from the portfolio archive */}
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-500/25 to-transparent" />
      </div>

      {/* Interactive Profile / About Section */}
      <ProfileAboutSection />

      {/* Services Section - Professional Skills & Expertise */}
      <section
        id="capabilities"
        aria-labelledby="capabilities-heading"
        className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-28"
      >
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.22em] text-amber-400 uppercase">
            Core Competencies
          </p>
          <h2
            id="capabilities-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Professional Skills &amp; Expertise
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3">
          {CAPABILITIES.map((item) => (
            <div key={item.index} className="space-y-3">
              <p className="font-mono-tech text-sm font-medium text-amber-300">
                {item.index}
              </p>
              <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="text-sm leading-relaxed text-slate-700">
                {item.description}
              </p>
              <p className="pt-2 text-xs text-slate-500">{item.focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Certificates Section */}
      <section
        id="certificates"
        aria-labelledby="certificates-heading"
        className="mx-auto max-w-6xl border-t border-slate-200/60 px-6 py-24 sm:px-10 sm:py-32"
      >
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.22em] text-amber-400 uppercase">
            Professional Certifications
          </p>
          <h2
            id="certificates-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            My Certificates
          </h2>
        </div>

        {/* Show Folder View for "All" category, Grid View for specific categories */}
        {selectedCategory === 'All' ? (
          <CategoryFolders onCategorySelect={(category) => setSelectedCategory(category)} />
        ) : (
          <>
            {/* Back to All button */}
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-8 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-amber-600 transition-colors"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Categories
            </button>
            
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white transition-colors duration-200 hover:border-amber-500/60 shadow-sm hover:shadow-md overflow-hidden"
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
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={project.image}
                      alt={`Certificate for ${project.title}`}
                      className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                )
              ) : (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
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
                      <p className="text-sm font-medium text-slate-600">Certificate Document</p>
                      <p className="mt-1 text-xs text-slate-400">{project.category}</p>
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

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.client}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tech">{project.year}</span>
                </div>

                <h3 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
                  {project.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {project.summary}
                </p>
              </div>

              <div className="mt-auto px-7 pb-7 sm:px-8 sm:pb-8 flex items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <p className="text-xs text-slate-500">{project.outcome}</p>
                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  aria-label={`View details for ${project.title}`}
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-amber-600 transition-colors hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <span>View Details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
            </div>
          </>
        )}
      </section>

      {/* Contact Section - Modern Redesign */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-32 overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 opacity-40">
          <div className="absolute top-20 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column - Contact Info Card */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-amber-400 uppercase">
                Get In Touch
              </p>
              <h2
                id="contact-heading"
                className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Let's Connect
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Interested in collaboration or have questions about my services? 
                Reach out and I'll get back to you as soon as possible.
              </p>
            </div>

            {/* Contact Methods Card */}
            <div className="space-y-4 pt-4">
              {/* Email */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:border-amber-500/50 hover:shadow-sm transition-all group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500/10 to-orange-500/10 group-hover:from-amber-500/20 group-hover:to-orange-500/20 transition-colors">
                  <svg className="h-5 w-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Email</h3>
                  <a href="mailto:tubagusfarry@example.com" className="mt-0.5 text-sm text-slate-600 hover:text-amber-600 transition-colors">
                    tubagusfarry@example.com
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-500/50 hover:shadow-sm transition-all group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 group-hover:from-blue-500/20 group-hover:to-cyan-500/20 transition-colors">
                  <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Phone</h3>
                  <a href="tel:+6281234567890" className="mt-0.5 text-sm text-slate-600 hover:text-blue-600 transition-colors">
                    +62 812-3456-7890
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:border-purple-500/50 hover:shadow-sm transition-all group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 group-hover:from-purple-500/20 group-hover:to-pink-500/20 transition-colors">
                  <svg className="h-5 w-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Location</h3>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Bandung, Indonesia
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Client Professional Photo */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg h-full">
              <div className="relative h-full min-h-[600px] bg-gradient-to-br from-slate-50 to-slate-100">
                <img 
                  src={profilePortrait} 
                  alt="Tubagus Farry Nur Ramadhana - Safety Professional"
                  className="h-full w-full object-cover object-center"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-900/70 to-transparent"></div>
                {/* Name overlay */}
                <div className="absolute inset-x-0 bottom-0 p-8">
                  <p className="text-2xl font-bold text-white drop-shadow-lg">
                    Tubagus Farry Nur Ramadhana
                  </p>
                  <p className="mt-2 text-sm text-white/95 drop-shadow">
                    Safety & Media Production Professional
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white border border-white/30">
                      K3 Certified
                    </span>
                    <span className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white border border-white/30">
                      Media Production
                    </span>
                    <span className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white border border-white/30">
                      Visual Arts
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="mx-auto max-w-6xl border-t border-slate-200/60 px-6 py-10 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 Tubagus Farry Nur Ramadhana. All rights reserved.</p>
          <a
            href="#home"
            className="text-slate-500 transition-colors hover:text-amber-600"
          >
            Back to Top
          </a>
        </div>
      </footer>

      {/* Accessible Project Detail Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveProject(null);
            }
          }}
        >
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project details"
              className="sticky top-5 right-5 z-10 ml-auto mr-5 mt-5 rounded-lg p-2 bg-white border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-amber-500 shadow-sm"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Certificate Image, PDF, or Placeholder */}
            {activeProject.image ? (
              activeProject.isPdf ? (
                <div className="relative w-full bg-white border-b border-slate-200">
                  <div className="p-4">
                    <embed
                      src={`${activeProject.image}#view=FitH&toolbar=1`}
                      type="application/pdf"
                      className="w-full h-[70vh] rounded-lg border border-slate-200"
                      title={activeProject.title}
                    />
                  </div>
                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
                    <a
                      href={activeProject.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-amber-600 hover:text-amber-700"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      <span>Open PDF in new tab</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="relative w-full bg-slate-50 border-b border-slate-200">
                  <img
                    src={activeProject.image}
                    alt={`Certificate for ${activeProject.title}`}
                    className="w-full h-auto object-contain max-h-[60vh] p-6"
                  />
                </div>
              )
            ) : (
              <div className="relative w-full bg-gradient-to-br from-slate-50 to-slate-100 border-b border-slate-200">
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
                    <p className="text-base font-medium text-slate-700">Certificate Document</p>
                    <p className="mt-2 text-sm text-slate-500">{activeProject.category} · {activeProject.year}</p>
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

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{activeProject.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProject.client}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tech">{activeProject.year}</span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-3 text-2xl font-semibold tracking-tight text-slate-900"
              >
                {activeProject.title}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {activeProject.summary}
              </p>

              <div className="mt-6 space-y-4 border-t border-slate-200 pt-5 text-sm">
                <div>
                  <p className="text-xs font-medium text-amber-600">Outcome</p>
                  <p className="mt-1 text-slate-700">{activeProject.outcome}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-amber-600">Skills & Competencies</p>
                  <p className="mt-1 text-slate-700">
                    {activeProject.architecture}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
