import React, { useState } from 'react';
import { PORTFOLIO_PROJECTS, ProjectCategory } from '../data/portfolioData';

interface CategoryFoldersProps {
  onCategorySelect: (category: Exclude<ProjectCategory, 'All'>) => void;
}

const MAX_ITEMS_PER_CATEGORY = 5; // Max certificates shown per category

export const CategoryFolders: React.FC<CategoryFoldersProps> = ({ onCategorySelect }) => {
  const [hoveredFolder, setHoveredFolder] = useState<string | null>(null);

  const categories = [
    { 
      id: 'media-production', 
      name: 'Media Production', 
      bgGradient: 'from-orange-900 via-orange-800 to-orange-900',
    },
    { 
      id: 'visual-arts', 
      name: 'Visual Arts', 
      bgGradient: 'from-purple-900 via-purple-800 to-purple-900',
    },
    { 
      id: 'digital-marketing', 
      name: 'Digital Marketing', 
      bgGradient: 'from-slate-900 via-slate-800 to-slate-900',
    },
    { 
      id: 'communication', 
      name: 'Communication', 
      bgGradient: 'from-blue-900 via-blue-800 to-blue-900',
    },
    { 
      id: 'safety-health', 
      name: 'Safety & Health', 
      bgGradient: 'from-teal-900 via-teal-800 to-teal-900',
    },
  ];

  const getCertificateCount = (categoryName: string) => {
    // Count all certificates in the category, but max 5 will be shown
    const allInCategory = PORTFOLIO_PROJECTS.filter(p => p.category === categoryName);
    return Math.min(allInCategory.length, MAX_ITEMS_PER_CATEGORY);
  };

  const getCategoryPreview = (categoryName: string) => {
    // ONLY show image certificates (NOT PDFs) for preview
    return PORTFOLIO_PROJECTS
      .filter(p => p.category === categoryName && p.image && !p.isPdf)
      .slice(0, 4);
  };

  return (
    <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
      {categories.map((category) => {
        const count = getCertificateCount(category.name);
        const previews = getCategoryPreview(category.name);
        const isHovered = hoveredFolder === category.id;

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onCategorySelect(category.name as Exclude<ProjectCategory, 'All'>)}
            onMouseEnter={() => setHoveredFolder(category.id)}
            onMouseLeave={() => setHoveredFolder(null)}
            className="group relative h-80 transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Nested Folder Design */}
            <div className="relative h-full w-full">
              
              {/* BACK FOLDER (Larger, lighter, behind) */}
              <div className="absolute top-0 left-4 right-0 h-[75%] z-10">
                {/* Back folder tab */}
                <div 
                  className="absolute top-0 left-12 w-32 h-10 bg-slate-700 z-10"
                  style={{
                    borderRadius: '12px 12px 0 0',
                  }}
                />
                
                {/* Back folder body */}
                <div 
                  className="absolute top-8 left-0 right-0 bottom-0 bg-gradient-to-br from-slate-700 via-slate-600 to-slate-700"
                  style={{
                    borderRadius: '24px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                  }}
                >
                  {/* Subtle highlight */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-3xl pointer-events-none" />
                </div>
              </div>

              {/* FRONT FOLDER (Smaller, darker, in front) */}
              <div className="absolute top-20 left-0 right-4 bottom-0 z-20">
                <div 
                  className={`relative h-full bg-gradient-to-br ${category.bgGradient} overflow-visible`}
                  style={{
                    borderRadius: '20px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
                  }}
                >
                  {/* Glass effect overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-black/20 pointer-events-none" 
                       style={{ borderRadius: '20px' }} 
                  />
                  
                  {/* Border highlight */}
                  <div className="absolute inset-0 rounded-[20px] border border-white/5 pointer-events-none" />

                  {/* Content Container */}
                  <div className="relative h-full p-6 flex flex-col">
                    
                    {/* Three dots - top right */}
                    <div className="absolute top-6 right-6 flex gap-1.5 opacity-25">
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    </div>

                    {/* Certificate Stack Area */}
                    <div className="flex-1 relative pt-2">
                      <div className="absolute inset-0 flex items-center justify-center">
                        {previews.map((preview, idx) => {
                          return (
                            <div
                              key={preview.id}
                              className="absolute bg-white overflow-hidden transition-all duration-700 ease-out"
                              style={{
                                width: '165px',
                                height: '115px',
                                borderRadius: '10px',
                                bottom: isHovered 
                                  ? `${20 + (idx * 48)}px`
                                  : '25px',
                                left: '50%',
                                transform: `translateX(-50%) rotate(${isHovered ? (idx - 1.5) * 5 : 0}deg) scale(${isHovered ? 1 : 0.9})`,
                                zIndex: previews.length - idx,
                                opacity: isHovered ? 1 : (idx === 0 ? 0.8 : 0.15),
                                transitionDelay: isHovered ? `${idx * 85}ms` : `${(previews.length - idx) * 65}ms`,
                                border: '5px solid white',
                                boxShadow: isHovered 
                                  ? '0 20px 40px -8px rgba(0, 0, 0, 0.5)'
                                  : '0 8px 16px -4px rgba(0, 0, 0, 0.3)',
                              }}
                            >
                              {preview.image && !preview.isPdf ? (
                                <img
                                  src={preview.image}
                                  alt={preview.title}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="w-full h-full bg-slate-50 flex items-center justify-center">
                                  <svg className="w-9 h-9 text-slate-300" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM14 2v6h6"/>
                                  </svg>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom: Number and Label */}
                    <div className="mt-auto">
                      <div className="text-white text-4xl font-bold leading-none mb-1.5">
                        {count}
                      </div>
                      <div className="text-white/40 text-sm font-medium">
                        {category.name}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Drop shadow */}
            <div 
              className="absolute -z-10 blur-3xl opacity-40 group-hover:opacity-55 transition-opacity duration-300" 
              style={{ 
                top: '60px',
                left: '5%',
                right: '10%',
                bottom: '5%',
                background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.8) 0%, transparent 70%)',
              }}
            />
          </button>
        );
      })}
    </div>
  );
};
