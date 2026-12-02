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
 * Draggable ID Badge Component with Elastic Lanyard
 * - Fixed anchor point (clip) at top
 * - Badge can be dragged
 * - Lanyard stretches like elastic rope
 * - Badge swings with physics
 */
export const DraggableIDCard: React.FC<DraggableIDCardProps> = ({
  name,
  role,
  skills = ['K3', 'Media', 'Operations'],
  university,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Fixed anchor point (clip position)
  const anchorX = 60;
  const anchorY = 40;

  // Rest position (where badge hangs naturally)
  const restX = anchorX;
  const restY = anchorY + 100;

  // Badge drag position (relative to viewport)
  const badgeX = useMotionValue(restX);
  const badgeY = useMotionValue(restY);

  // Spring physics for elastic rope effect
  const springConfig = { damping: 20, stiffness: 150, mass: 0.8 };
  const springBadgeX = useSpring(badgeX, springConfig);
  const springBadgeY = useSpring(badgeY, springConfig);

  // Calculate lanyard path - curved like real ID card lanyard
  const lanyardPath = useTransform(
    [springBadgeX, springBadgeY],
    ([x, y]: [number, number]) => {
      // Start from anchor clip
      const startX = anchorX;
      const startY = anchorY;
      
      // Badge hole position (top center of badge)
      const endX = x;
      const endY = y;
      
      // Create natural hanging curve using quadratic bezier
      // Control point creates the "U" shape sag in the middle
      const midX = (startX + endX) / 2;
      const distance = Math.sqrt((endX - startX) ** 2 + (endY - startY) ** 2);
      const sag = Math.min(distance * 0.15, 30); // Rope sags naturally
      const midY = (startY + endY) / 2 + sag;
      
      // SVG path: M (move to start), Q (quadratic curve to end)
      return `M ${startX} ${startY} Q ${midX} ${midY}, ${endX} ${endY}`;
    }
  );

  // Calculate lanyard angle (for rotation)
  const lanyardAngle = useTransform(
    [springBadgeX, springBadgeY],
    ([x, y]: [number, number]) => {
      const dx = x - anchorX;
      const dy = y - anchorY;
      return Math.atan2(dx, dy) * (180 / Math.PI); // Convert to degrees
    }
  );

  // Badge rotation based on swing
  const badgeRotation = useTransform(lanyardAngle, (angle) => {
    return Math.max(-15, Math.min(15, angle * 0.5));
  });

  // Handle drag end - snap back to rest position
  const handleDragEnd = () => {
    setIsDragging(false);
    
    // Animate back to rest position with spring
    badgeX.set(restX);
    badgeY.set(restY);
  };

  // Initial position
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-20">
      {/* Fixed Anchor Point - Metal Clip (doesn't move) */}
      <motion.div
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, delay: 1.0, type: 'spring', stiffness: 200 }}
        className="absolute pointer-events-none z-30"
        style={{
          left: `${anchorX}px`,
          top: `${anchorY}px`,
          transform: 'translate(-50%, -50%)',
        }}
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

      {/* Elastic Lanyard/Rope - Realistic curved rope like ID card lanyard */}
      <motion.svg
        className="absolute inset-0 w-full h-full pointer-events-none z-25"
        style={{ overflow: 'visible' }}
      >
        <defs>
          {/* Gradient for 3D rope effect */}
          <linearGradient id="ropeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5A6472" stopOpacity="1" />
            <stop offset="50%" stopColor="#737B88" stopOpacity="1" />
            <stop offset="100%" stopColor="#5A6472" stopOpacity="1" />
          </linearGradient>
          
          {/* Shadow filter for depth */}
          <filter id="ropeShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
            <feOffset dx="1.5" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.35" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Main rope - curved path with natural sag */}
        <motion.path
          d={lanyardPath}
          stroke="url(#ropeGradient)"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          filter="url(#ropeShadow)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
        />
        
        {/* Highlight line for 3D cylindrical effect */}
        <motion.path
          d={lanyardPath}
          stroke="#8B95A5"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 1.25 }}
          style={{ transform: 'translateX(-1px)' }}
        />
        
        {/* Inner shadow line for depth */}
        <motion.path
          d={lanyardPath}
          stroke="#4A5260"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 1.3 }}
          style={{ transform: 'translateX(1px)' }}
        />
      </motion.svg>

      {/* Draggable Badge - Only the badge moves */}
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.2}
        dragConstraints={{
          left: 0,
          right: typeof window !== 'undefined' ? window.innerWidth - 200 : 1000,
          top: anchorY + 50, // Can't go above anchor
          bottom: typeof window !== 'undefined' ? window.innerHeight - 100 : 800,
        }}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        style={{
          x: badgeX,
          y: badgeY,
          rotate: badgeRotation,
          transformOrigin: 'top center',
        }}
        className="absolute pointer-events-auto cursor-grab active:cursor-grabbing"
        initial={{ opacity: 0, y: anchorY }}
        animate={{ 
          opacity: 1,
          x: restX,
          y: restY,
        }}
        transition={{ 
          duration: 1.2, 
          delay: 1.4,
          type: 'spring',
          stiffness: 80,
          damping: 12,
        }}
      >
        {/* ID Badge Card - VERTICAL FORMAT */}
        <motion.div
          whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
          className={`relative w-[180px] select-none transition-shadow duration-300 ${
            isDragging 
              ? 'shadow-[0_28px_56px_-12px_rgba(16,24,43,0.6)]' 
              : 'shadow-[0_16px_40px_-8px_rgba(16,24,43,0.35)]'
          }`}
          style={{
            transform: 'translateX(-50%)', // Center badge on drag point
          }}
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
                  transition={{ duration: 1.8, delay: 2.5 }}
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
      </motion.div>

      {/* Instruction Hint */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: 5, duration: 1.5 }}
        className="absolute left-[200px] top-[100px] pointer-events-none hidden sm:block z-30"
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
    </div>
  );
};
