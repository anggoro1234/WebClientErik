import React, { useState } from 'react';
import { experiencesData, type Experience } from '../data/experiencesData';
import { motion, AnimatePresence } from 'motion/react';

export const ExperienceSection: React.FC = () => {
  const [selectedExp, setSelectedExp] = useState<Experience | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'Semua' },
    { id: 'transport', label: 'Transportasi' },
    { id: 'media', label: 'Media & Produksi' },
    { id: 'certification', label: 'Sertifikasi & K3' },
    { id: 'government', label: 'Pemerintahan' },
    { id: 'trade', label: 'Perdagangan' }
  ];

  const filteredExperiences = selectedCategory === 'all' 
    ? experiencesData 
    : experiencesData.filter(exp => exp.category === selectedCategory);

  return (
    <section id="experience" className="min-h-screen py-20 px-6 bg-[var(--color-bg-primary)]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs font-medium tracking-[0.22em] text-[var(--color-gold)] uppercase">
            Professional Journey
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 text-[var(--color-navy-primary)]">
            Pengalaman Profesional
          </h2>
          <p className="text-[var(--color-text-primary)] max-w-2xl mx-auto">
            Perjalanan karir yang beragam di berbagai industri, dari transportasi hingga media production, 
            dengan fokus pada K3, operasional, dan pengembangan bisnis.
          </p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap justify-center gap-3 mb-12"
        >
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[var(--color-orange-primary)] text-white shadow-lg'
                  : 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] shadow border border-[var(--color-border)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </motion.div>

        {/* Experience Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredExperiences.map((exp, index) => (
              <motion.div
                key={exp.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.1 }}
                className="group bg-[var(--color-bg-card)] rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all cursor-pointer border border-[var(--color-border)]"
                onClick={() => setSelectedExp(exp)}
              >
                {/* Image */}
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={exp.images[0]}
                    alt={exp.company}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="text-[var(--color-gold)] text-sm font-semibold">
                      {exp.period}
                    </span>
                    <h3 className="text-white font-bold text-xl mt-1">
                      {exp.company}
                    </h3>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <p className="text-[var(--color-text-primary)] font-medium mb-3">{exp.role}</p>
                  <p className="text-[var(--color-text-primary)] text-sm line-clamp-3 mb-4">
                    {exp.description}
                  </p>
                  <button className="text-[var(--color-orange-primary)] font-semibold text-sm flex items-center gap-2 group-hover:gap-3 transition-all">
                    Lihat Detail
                    <span>→</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Detail Modal */}
        <AnimatePresence>
          {selectedExp && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedExp(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[var(--color-bg-card)] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[var(--color-border)]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header Image Gallery */}
                <div className="relative h-96 bg-gray-900">
                  <div className="grid grid-cols-3 gap-2 h-full p-4">
                    {selectedExp.images.map((img, idx) => (
                      <div key={idx} className="relative overflow-hidden rounded-lg">
                        <img
                          src={img}
                          alt={`${selectedExp.company} ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setSelectedExp(null)}
                    className="absolute top-6 right-6 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                  >
                    ✕
                  </button>
                </div>

                {/* Content */}
                <div className="p-8">
                  <span className="text-[var(--color-orange-primary)] font-semibold text-sm">
                    {selectedExp.period}
                  </span>
                  <h2 className="text-3xl font-bold mt-2 mb-3 text-[var(--color-navy-primary)]">
                    {selectedExp.company}
                  </h2>
                  <p className="text-xl text-[var(--color-text-primary)] font-medium mb-6">
                    {selectedExp.role}
                  </p>

                  <div className="prose max-w-none mb-8">
                    <p className="text-[var(--color-text-primary)] leading-relaxed">
                      {selectedExp.description}
                    </p>
                  </div>

                  {/* Highlights */}
                  <div>
                    <h3 className="font-bold text-lg mb-4 text-[var(--color-navy-primary)]">Tanggung Jawab Utama:</h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedExp.highlights.map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="text-[var(--color-orange-primary)] text-xl">✓</span>
                          <span className="text-[var(--color-text-primary)]">{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
