import React, { useState } from 'react';
import { PORTFOLIO_PROJECTS, ProjectCategory } from '../data/portfolioData';

interface CategoryFoldersProps {
  onCategorySelect: (category: Exclude<ProjectCategory, 'All'>) => void;
}

export const CategoryFolders: React.FC<CategoryFoldersProps> = ({ onCategorySelect }) => {
  const [hoveredFolder, setHoveredFolder] = useState<string | null>(null);

  const categories = [
    { 
      id: 'media-production', 
      name: 'Media Production', 
      icon: '🎬',
      color: 'from-amber-500 to-orange-600'
    },
    { 
      id: 'visual-arts', 
      name: 'Visual Arts', 
      icon: '🎨',
      color: 'from-pink-500 to-rose-600'
    },
    { 
      id: 'digital-marketing', 
      name: 'Digital Marketing', 
      icon: '📱',
      color: 'from-purple-500 to-indigo-600'
    },
    { 
      id: 'communication', 
      name: 'Communication', 
      icon: '💬',
      color: 'from-blue-500 to-cyan-600'
    },
    { 
      id: 'safety-health', 
      name: 'Safety & Health', 
      icon: '🏥',
      color: 'from-green-500 to-emerald-600'
    },
  ];

  const getCertificateCount = (categoryName: string) => {
    return PORTFOLIO_PROJECTS.filter(p => p.category === categoryName).length;
  };

  const getCategoryPreview = (categoryName: string) => {
    return PORTFOLIO_PROJECTS
      .filter(p => p.category === categoryName && p.image)
      .slice(0, 3);
  };

  return (
    <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
            className="group relative h-64 perspective-1000 transition-transform duration-300 hover:scale-105"
          >
            {/* Folder 3D Container */}
            <div className={`relative h-full w-full transition-all duration-500 transform-style-3d ${isHovered ? 'rotate-y-12' : ''}`}>
              {/* Folder Back */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl shadow-2xl overflow-hidden">
                {/* Folder Tab */}
                <div className="absolute top-0 left-8 w-24 h-8 bg-gradient-to-br from-slate-600 to-slate-800 rounded-t-lg" />
                
                {/* Folder Content Area */}
                <div className="pt-10 px-6 h-full flex flex-col">
                  {/* Icon and Title */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`text-4xl filter drop-shadow-lg ${isHovered ? 'animate-bounce' : ''}`}>
                      {category.icon}
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-white font-semibold text-lg leading-tight">
                        {category.name}
                      </h3>
                      <p className="text-slate-400 text-sm mt-1">
                        {count} Certificate{count !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>

                  {/* Certificate Preview Cards - Animated on Hover */}
                  <div className={`flex-1 relative transition-all duration-500 ${isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="relative w-full h-32">
                        {previews.slice(0, 3).map((preview, idx) => (
                          <div
                            key={preview.id}
                            className="absolute w-28 h-24 bg-white rounded-lg shadow-xl overflow-hidden transition-all duration-500"
                            style={{
                              left: `${idx * 20}%`,
                              top: `${idx * 8}px`,
                              transform: isHovered 
                                ? `translateY(-${idx * 12}px) rotate(${(idx - 1) * 5}deg)` 
                                : 'translateY(20px) rotate(0deg)',
                              transitionDelay: `${idx * 100}ms`,
                              zIndex: 3 - idx,
                            }}
                          >
                            {preview.image && (
                              <img
                                src={preview.image}
                                alt={preview.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Click Hint */}
                  <div className={`text-center pb-4 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                    <p className="text-slate-400 text-xs">
                      Click to view all →
                    </p>
                  </div>
                </div>

                {/* Accent Glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none`} />
              </div>
            </div>

            {/* Folder Shadow */}
            <div className="absolute inset-0 bg-black/30 blur-xl -z-10 transition-transform duration-300 group-hover:scale-110" />
          </button>
        );
      })}
    </div>
  );
};
