import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { ProfileAboutSection } from './ProfileAboutSection';
import {
  CAPABILITIES,
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  ProjectCategory,
} from '../data/portfolioData';

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Residential',
  'Commercial',
  'Renovation',
  'Remodeling',
];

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

  const visibleProjects =
    selectedCategory === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === selectedCategory);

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
      setFormError('Please include at least a brief project summary (12+ characters).');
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

      {/* Portfolio Section */}
      <section
        id="portfolio"
        aria-labelledby="portfolio-heading"
        className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-32"
      >
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.22em] text-amber-400 uppercase">
              Completed Projects
            </p>
            <h2
              id="portfolio-heading"
              className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Quality Construction &amp; Remodeling
            </h2>
          </div>

          {/* Interactive category filter controls */}
          <div
            role="group"
            aria-label="Filter projects by discipline"
            className="inline-flex flex-wrap items-center gap-1 self-start rounded-lg border border-slate-200 bg-white p-1 md:self-auto shadow-sm"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                    active
                      ? 'bg-amber-500 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-7 transition-colors duration-200 hover:border-amber-500/60 sm:p-8 shadow-sm hover:shadow-md"
            >
              <div>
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

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-200 pt-5">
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
      </section>

      {/* Services Section */}
      <section
        id="capabilities"
        aria-labelledby="capabilities-heading"
        className="mx-auto max-w-6xl border-t border-slate-200/60 px-6 py-24 sm:px-10 sm:py-28"
      >
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.22em] text-amber-400 uppercase">
            Our Services
          </p>
          <h2
            id="capabilities-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Complete Construction Solutions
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

      {/* Contact Section */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="mx-auto max-w-6xl border-t border-slate-200/60 px-6 py-24 sm:px-10 sm:py-28"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.22em] text-amber-600 uppercase">
              Request an Estimate
            </p>
            <h2
              id="contact-heading"
              className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Get Your Free Estimate
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-700">
              Ready to start your next construction project? Contact us today
              for a free, no-obligation estimate on your residential or
              commercial build.
            </p>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div
                role="status"
                className="rounded-xl border border-amber-500/35 bg-white p-8 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Inquiry Received
                    </h3>
                    <p className="mt-2 text-sm text-slate-700">
                      Thank you for reaching out. Your project brief has been
                      logged and I will respond within two business days.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-amber-500/60 hover:text-slate-900 hover:bg-slate-50"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      required
                      className="mt-2 w-full rounded-lg border border-slate-300/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      required
                      className="mt-2 w-full rounded-lg border border-slate-300/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Project Brief
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your project needs, timeline, and budget..."
                    required
                    className="mt-2 w-full rounded-lg border border-slate-300/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-pink-400">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-[#020617] transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  Request Estimate
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="mx-auto max-w-6xl border-t border-slate-200/60 px-6 py-10 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 Vance Contractor. Licensed &amp; Insured. All rights reserved.</p>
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
          <div className="relative w-full max-w-lg rounded-xl border border-slate-200 bg-white p-7 shadow-xl sm:p-8">
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project details"
              className="absolute top-5 right-5 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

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
                <p className="text-xs font-medium text-amber-600">Architecture</p>
                <p className="mt-1 text-slate-700">
                  {activeProject.architecture}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
