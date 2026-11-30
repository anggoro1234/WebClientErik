import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import profilePortrait from '../assets/profile-portrait.webp';

interface DraggableIDCardProps {
  name: string;
  role: string;
  university: string;
}

/**
 * Draggable ID Card Component for Hero Section
 * Professional ID badge with photo that can be dragged
 * Inspired by modern portfolio interactions
 */
export const DraggableIDCard: React.FC<DraggableIDCardProps> = ({
  name,
  role,
  university,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [mounted, setMounted] = useState(false);
  const constraintsRef = useRef<HTMLDivElement>(null);

  // Motion values for smooth dragging
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring physics for natural movement
  const springConfig = { damping: 25, stiffness: 200 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  // Initial position
  useEffect(() => {
    setMounted(true);
    // Position ID card at left side initially
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth < 768;
      x.set(isMobile ? 20 : 40);
      y.set(isMobile ? 60 : 100);
    }
  }, [x, y]);

  if (!mounted) return null;

  return (
    <div
      ref={constraintsRef}
      className="fixed inset-0 pointer-events-none z-20"
      style={{ maxWidth: '100vw', maxHeight: '100vh' }}
    >
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.1}
        dragConstraints={constraintsRef}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => setIsDragging(false)}
        style={{
          x: springX,
          y: springY,
          touchAction: 'none',
        }}
        className="absolute pointer-events-auto cursor-grab active:cursor-grabbing"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* ID Card */}
        <motion.div
          initial={{ opacity: 0, y: -20, rotate: -3 }}
          animate={{ 
            opacity: 1, 
            y: 0, 
            rotate: isDragging ? -1 : 2,
          }}
          transition={{ 
            duration: 0.8, 
            delay: 1.2,
            type: 'spring',
            stiffness: 180,
            damping: 18,
          }}
          className={`relative w-[280px] select-none transition-shadow duration-200 ${
            isDragging 
              ? 'shadow-[0_24px_48px_-12px_rgba(16,24,43,0.5)]' 
              : 'shadow-[0_12px_32px_-8px_rgba(16,24,43,0.3)]'
          }`}
        >
          {/* Corner Accent - Top Left */}
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -left-1.5 h-4 w-4 border-t-[3px] border-l-[3px] border-[var(--color-orange-primary)] z-10 rounded-tl-sm"
          />
          
          {/* Main Card */}
          <div className="relative bg-[var(--color-bg-card)] border-2 border-[var(--color-orange-primary)] rounded-xl overflow-hidden backdrop-blur-md">
            {/* Header Bar */}
            <div className="bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)] px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
                <span className="font-mono-tech text-[9px] text-white font-bold tracking-widest uppercase">
                  Professional ID
                </span>
              </div>
              {/* Drag Indicators */}
              <div className="flex gap-0.5">
                <span className="w-0.5 h-3 rounded-full bg-white/60" />
                <span className="w-0.5 h-3 rounded-full bg-white/60" />
                <span className="w-0.5 h-3 rounded-full bg-white/60" />
              </div>
            </div>

            {/* Card Content */}
            <div className="p-4 flex gap-3">
              {/* Photo */}
              <div className="relative shrink-0">
                <div className="w-20 h-24 rounded-lg overflow-hidden border-2 border-[var(--color-orange-primary)]/30 bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]">
                  <img
                    src={profilePortrait}
                    alt={name}
                    className="w-full h-full object-cover object-[50%_20%]"
                    draggable={false}
                  />
                </div>
                {/* Photo corner accent */}
                <span className="absolute -bottom-1 -right-1 h-2 w-2 border-b-2 border-r-2 border-[var(--color-gold)]" />
              </div>

              {/* Info */}
              <div className="flex-1 flex flex-col justify-between py-1">
                {/* Name */}
                <div>
                  <h3 className="font-display-wide text-sm font-bold text-[var(--color-navy-primary)] uppercase leading-tight tracking-wide">
                    {name}
                  </h3>
                  <div className="mt-1 h-[1px] w-12 bg-gradient-to-r from-[var(--color-orange-primary)] to-transparent" />
                </div>

                {/* Role */}
                <div className="space-y-1">
                  <p className="font-mono-tech text-[9px] text-[var(--color-text-muted)] uppercase tracking-wider">
                    Role
                  </p>
                  <p className="text-[10px] font-semibold text-[var(--color-navy-primary)] leading-tight">
                    {role}
                  </p>
                </div>

                {/* University */}
                <div className="space-y-0.5">
                  <p className="font-mono-tech text-[9px] text-[var(--color-text-muted)] uppercase tracking-wider">
                    Education
                  </p>
                  <p className="text-[9px] text-[var(--color-text-primary)] leading-tight">
                    {university}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Bar */}
            <div className="bg-[var(--color-navy-primary)] px-4 py-1.5 flex items-center justify-between">
              <span className="font-mono-tech text-[8px] text-white/70 uppercase tracking-widest">
                ID: TFN-2026
              </span>
              <div className="h-3 w-16 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)]"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.5, delay: 1.8 }}
                />
              </div>
            </div>
          </div>

          {/* Corner Accent - Bottom Right */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 -right-1.5 h-4 w-4 border-b-[3px] border-r-[3px] border-[var(--color-gold)] z-10 rounded-br-sm"
          />

          {/* Glow Effect when dragging */}
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-xl bg-[var(--color-orange-primary)]/15 blur-2xl -z-10"
            />
          )}
        </motion.div>

        {/* Instruction Hint */}
        <motion.div
          initial={{ opacity: 1, x: -10 }}
          animate={{ opacity: 0, x: 0 }}
          transition={{ delay: 4, duration: 1 }}
          className="absolute -right-20 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:block"
        >
          <div className="relative">
            <span className="text-[10px] font-mono-tech text-[var(--color-text-muted)] bg-[var(--color-bg-card)]/95 px-3 py-1.5 rounded-lg border border-[var(--color-border)] whitespace-nowrap shadow-sm">
              Drag ID 🎯
            </span>
            <span className="absolute right-full top-1/2 -translate-y-1/2 mr-2 text-[var(--color-text-muted)]">
              ←
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
