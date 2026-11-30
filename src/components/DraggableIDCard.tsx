import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import profilePortrait from '../assets/profile-portrait.webp';

interface DraggableIDCardProps {
  name: string;
  role: string;
  skills?: string[];
  university?: string;
}

/**
 * Draggable ID Badge Component for Hero Section
 * Vertical employee badge/press pass style with lanyard/chain
 * Inspired by professional ID cards with hanging mechanism
 */
export const DraggableIDCard: React.FC<DraggableIDCardProps> = ({
  name,
  role,
  skills = ['K3', 'Media', 'Operations'],
  university,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [mounted, setMounted] = useState(false);
  const constraintsRef = useRef<HTMLDivElement>(null);

  // Motion values for smooth dragging
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring physics for natural swinging movement
  const springConfig = { damping: 15, stiffness: 100, mass: 1.2 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  // Rotation based on horizontal movement (swinging effect like hanging badge)
  const rotation = useTransform(springX, (latest) => {
    return Math.max(-12, Math.min(12, (latest - 60) * 0.08));
  });

  // Initial position (top-left area, hanging down)
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth < 768;
      x.set(isMobile ? 20 : 40);
      y.set(isMobile ? 60 : 80);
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
        dragElastic={0.15}
        dragConstraints={constraintsRef}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => setIsDragging(false)}
        style={{
          x: springX,
          y: springY,
          touchAction: 'none',
        }}
        className="absolute pointer-events-auto cursor-grab active:cursor-grabbing"
      >
        {/* Lanyard/Chain Container */}
        <div className="relative flex flex-col items-center">
          {/* Chain Attachment Point - Metal Clip */}
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, delay: 1.0, type: 'spring', stiffness: 200 }}
            className="relative z-30 mb-1"
          >
            <div className="relative w-6 h-7 flex items-center justify-center">
              {/* Metal Clip */}
              <div className="w-5 h-6 rounded-t-lg border-2 border-[var(--color-text-muted)] bg-gradient-to-b from-gray-300 to-gray-400 shadow-sm relative">
                <div className="absolute inset-x-0 top-1 h-[2px] bg-gray-500/40" />
                <div className="absolute inset-x-0 bottom-1 h-[2px] bg-white/60" />
                {/* Clip hole */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 border-gray-500 bg-gray-200" />
              </div>
            </div>
          </motion.div>

          {/* Lanyard Chain/Rope */}
          <motion.div
            initial={{ scaleY: 0, originY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.5, delay: 1.2 }}
            className="relative w-[3px] h-12 flex flex-col items-center justify-between py-0.5"
            style={{
              background: 'repeating-linear-gradient(0deg, #737B88 0px, #737B88 2px, transparent 2px, transparent 4px)',
            }}
          >
            {/* Chain links effect */}
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-[var(--color-text-muted)]"
                style={{ opacity: 0.6 }}
              />
            ))}
          </motion.div>

          {/* ID Badge Card - VERTICAL FORMAT */}
          <motion.div
            initial={{ opacity: 0, y: -30, rotate: -8 }}
            animate={{ 
              opacity: 1, 
              y: 0,
            }}
            transition={{ 
              duration: 0.8, 
              delay: 1.4,
              type: 'spring',
              stiffness: 120,
              damping: 15,
            }}
            style={{
              rotate: rotation,
              transformOrigin: 'top center',
            }}
            whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
            className={`relative w-[180px] select-none transition-shadow duration-300 ${
              isDragging 
                ? 'shadow-[0_28px_56px_-12px_rgba(16,24,43,0.6)]' 
                : 'shadow-[0_16px_40px_-8px_rgba(16,24,43,0.35)]'
            }`}
          >
            {/* Corner Accent - Top Left */}
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -left-1.5 h-5 w-5 border-t-[3px] border-l-[3px] border-[var(--color-orange-primary)] z-10 rounded-tl-md"
            />
            
            {/* Main Badge Card */}
            <div className="relative bg-[var(--color-bg-card)] border-[3px] border-[var(--color-orange-primary)] rounded-2xl overflow-hidden backdrop-blur-md">
              {/* Header Bar with Hole */}
              <div className="relative bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)] px-3 py-2.5 flex items-center justify-center">
                {/* Badge Hole */}
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-[3px] border-[var(--color-bg-card)] bg-[var(--color-navy-primary)]/20 shadow-inner" />
                
                <span className="font-mono-tech text-[10px] text-white font-bold tracking-widest uppercase">
                  Employee ID
                </span>
              </div>

              {/* Photo Section - Large */}
              <div className="relative px-5 pt-6 pb-3 flex justify-center">
                <div className="relative">
                  <div className="w-28 h-36 rounded-xl overflow-hidden border-[3px] border-[var(--color-orange-primary)]/40 bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)] shadow-lg">
                    <img
                      src={profilePortrait}
                      alt={name}
                      className="w-full h-full object-cover object-[50%_20%]"
                      draggable={false}
                    />
                  </div>
                  {/* Photo corner accents */}
                  <span className="absolute -top-1 -left-1 h-3 w-3 border-t-2 border-l-2 border-[var(--color-gold)] rounded-tl" />
                  <span className="absolute -bottom-1 -right-1 h-3 w-3 border-b-2 border-r-2 border-[var(--color-gold)] rounded-br" />
                </div>
              </div>

              {/* Info Section - Below Photo */}
              <div className="px-4 pb-4 space-y-3">
                {/* Name */}
                <div className="text-center">
                  <h3 className="font-display-wide text-base font-bold text-[var(--color-navy-primary)] uppercase leading-tight tracking-wide">
                    {name}
                  </h3>
                  <div className="mt-1.5 mx-auto h-[2px] w-16 bg-gradient-to-r from-transparent via-[var(--color-orange-primary)] to-transparent" />
                </div>

                {/* Role */}
                <div className="text-center space-y-0.5">
                  <p className="font-mono-tech text-[9px] text-[var(--color-text-muted)] uppercase tracking-wider">
                    Position
                  </p>
                  <p className="text-xs font-semibold text-[var(--color-navy-primary)] leading-tight px-2">
                    {role}
                  </p>
                </div>

                {/* Skills Tags */}
                <div className="flex flex-wrap gap-1 justify-center">
                  {skills.slice(0, 3).map((skill, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-[var(--color-bg-secondary)] border border-[var(--color-orange-primary)]/30 rounded-full text-[8px] font-mono-tech text-[var(--color-navy-primary)] uppercase tracking-wide"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer Bar */}
              <div className="bg-[var(--color-navy-primary)] px-4 py-2 flex flex-col items-center gap-1">
                <span className="font-mono-tech text-[9px] text-white/80 uppercase tracking-widest">
                  ID: TFN-2026
                </span>
                <div className="h-2 w-24 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)]"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.8, delay: 2.2 }}
                  />
                </div>
              </div>
            </div>

            {/* Corner Accent - Bottom Right */}
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 -right-1.5 h-5 w-5 border-b-[3px] border-r-[3px] border-[var(--color-gold)] z-10 rounded-br-md"
            />

            {/* Glow Effect when dragging */}
            {isDragging && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 rounded-2xl bg-[var(--color-orange-primary)]/20 blur-3xl -z-10 scale-110"
              />
            )}
          </motion.div>
        </div>

        {/* Instruction Hint */}
        <motion.div
          initial={{ opacity: 1, x: -15 }}
          animate={{ opacity: 0, x: 0 }}
          transition={{ delay: 4.5, duration: 1.2 }}
          className="absolute left-full top-1/2 ml-4 pointer-events-none hidden sm:block"
        >
          <div className="relative flex items-center gap-2">
            <span className="text-[var(--color-text-muted)] text-sm">
              →
            </span>
            <span className="text-[10px] font-mono-tech text-[var(--color-text-muted)] bg-[var(--color-bg-card)]/95 px-3 py-1.5 rounded-lg border border-[var(--color-border)] whitespace-nowrap shadow-sm">
              Drag Badge 🎯
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
