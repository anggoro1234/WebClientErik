/**
 * ADVANCED TYPOGRAPHY ANIMATION COMPONENTS
 * 
 * Collection of premium typography animations for professional portfolio
 * Following the principle: ANIMATE WITH PURPOSE, NOT JUST FOR DECORATION
 * 
 * Animation Types:
 * 1. Letter-by-Letter Reveal (signature effect)
 * 2. Word-by-Word Reveal (narrative flow)
 * 3. Line Reveal (paragraph animation)
 * 4. Text Scramble/Decode (technical labels)
 * 5. Split Text with Mask (editorial reveal)
 * 6. Count Up Numbers (statistics)
 */

import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { gsap, prefersReducedMotion, scrubFor } from '../../lib/smoothScroll';
import { motion } from 'motion/react';
import { EASE } from './primitives';

/* ========================================================================
   LETTER-BY-LETTER REVEAL
   Perfect for: Hero headings, signature titles
   ======================================================================== */

interface LetterRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  id?: string;
}

export const LetterReveal: React.FC<LetterRevealProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  stagger = 0.03,
  duration = 0.6,
  id,
}) => {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const letters = el.querySelectorAll('[data-letter]');
      
      gsap.fromTo(
        letters,
        { 
          opacity: 0, 
          y: 20,
          rotateX: -90,
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration,
          delay,
          stagger,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, stagger, duration]);

  const words = text.split(' ');

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((word, wordIndex) => (
        <React.Fragment key={`word-${wordIndex}`}>
          <span className="inline-block" style={{ perspective: '1000px' }}>
            {Array.from(word).map((char, charIndex) => (
              <span
                key={`${wordIndex}-${charIndex}`}
                data-letter
                className="inline-block"
                style={{ transformOrigin: '50% 100%' }}
              >
                {char}
              </span>
            ))}
          </span>
          {wordIndex < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/* ========================================================================
   WORD-BY-WORD REVEAL
   Perfect for: Descriptions, narrative text
   ======================================================================== */

interface WordRevealProps {
  text: string;
  as?: 'h2' | 'h3' | 'h4' | 'p' | 'span';
  className?: string;
  delay?: number;
  stagger?: number;
  id?: string;
}

export const WordReveal: React.FC<WordRevealProps> = ({
  text,
  as: Tag = 'p',
  className = '',
  delay = 0,
  stagger = 0.08,
  id,
}) => {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('[data-word-reveal]');
      
      gsap.fromTo(
        words,
        { 
          opacity: 0, 
          y: 24,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay,
          stagger,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, stagger]);

  const words = text.split(' ');

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((word, index) => (
        <React.Fragment key={`word-${index}`}>
          <span
            data-word-reveal
            className="inline-block"
          >
            {word}
          </span>
          {index < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/* ========================================================================
   LINE REVEAL
   Perfect for: Multi-line paragraphs
   ======================================================================== */

interface LineRevealProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}

export const LineReveal: React.FC<LineRevealProps> = ({
  text,
  className = '',
  delay = 0,
  stagger = 0.12,
}) => {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll('[data-line]');
      
      gsap.fromTo(
        lines,
        { 
          opacity: 0, 
          y: 16,
          clipPath: 'inset(0 0 100% 0)',
        },
        {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.8,
          delay,
          stagger,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 75%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, stagger]);

  const lines = text.split('\n').filter(line => line.trim());

  return (
    <p ref={ref} className={className}>
      {lines.map((line, index) => (
        <span
          key={`line-${index}`}
          data-line
          className="block"
          style={{ clipPath: 'inset(0 0 100% 0)' }}
        >
          {line}
        </span>
      ))}
    </p>
  );
};

/* ========================================================================
   TEXT SCRAMBLE / DECODE
   Perfect for: Technical labels, numbers, skill tags
   ======================================================================== */

const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';

interface TextScrambleProps {
  text: string;
  className?: string;
  speed?: number;
  startDelay?: number;
}

export const TextScramble: React.FC<TextScrambleProps> = ({
  text,
  className = '',
  speed = 30,
  startDelay = 0,
}) => {
  const [displayText, setDisplayText] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isVisible || prefersReducedMotion()) {
      setDisplayText(text);
      return;
    }

    let frame = 0;
    const totalFrames = text.length * 3;
    
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const currentLength = Math.floor(progress * text.length);
        
        const scrambled = text
          .split('')
          .map((char, index) => {
            if (index < currentLength) {
              return char;
            }
            if (char === ' ') return ' ';
            return characters[Math.floor(Math.random() * characters.length)];
          })
          .join('');
        
        setDisplayText(scrambled);
        
        if (frame >= totalFrames) {
          clearInterval(interval);
          setDisplayText(text);
        }
      }, speed);
      
      return () => clearInterval(interval);
    }, startDelay);
    
    return () => clearTimeout(timer);
  }, [text, isVisible, speed, startDelay]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} className={className}>
      {displayText || text}
    </span>
  );
};

/* ========================================================================
   COUNT UP ANIMATION
   Perfect for: Statistics, numbers, years
   ======================================================================== */

interface CountUpProps {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  end,
  duration = 2,
  suffix = '',
  prefix = '',
  className = '',
}) => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!hasStarted || prefersReducedMotion()) {
      setCount(end);
      return;
    }

    const startTime = Date.now();
    const endTime = startTime + duration * 1000;

    const updateCount = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / (duration * 1000), 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(easeOutQuart * end);
      
      setCount(current);
      
      if (now < endTime) {
        requestAnimationFrame(updateCount);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(updateCount);
  }, [end, duration, hasStarted]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [hasStarted]);

  return (
    <span ref={ref} className={className}>
      {prefix}{count}{suffix}
    </span>
  );
};

/* ========================================================================
   SPLIT TEXT WITH CLIP MASK (Editorial Style)
   Perfect for: Section headings, feature titles
   ======================================================================== */

interface SplitTextMaskProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
  id?: string;
}

export const SplitTextMask: React.FC<SplitTextMaskProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  id,
}) => {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('[data-mask-word]');
      
      gsap.fromTo(
        words,
        { 
          yPercent: 100,
        },
        {
          yPercent: 0,
          duration: 0.9,
          delay,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay]);

  const words = text.split(' ');

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((word, index) => (
        <React.Fragment key={`mask-word-${index}`}>
          <span 
            className="inline-block overflow-hidden align-bottom"
            style={{ 
              paddingBlock: '0.1em', 
              marginBlock: '-0.1em',
            }}
          >
            <span
              data-mask-word
              className="inline-block"
            >
              {word}
            </span>
          </span>
          {index < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/* ========================================================================
   INTERACTIVE HOVER TYPOGRAPHY
   Perfect for: Links, buttons, navigation items
   ======================================================================== */

interface HoverTextProps {
  text: string;
  as?: 'span' | 'a' | 'button';
  className?: string;
  href?: string;
  onClick?: () => void;
}

export const HoverText: React.FC<HoverTextProps> = ({
  text,
  as: Tag = 'span',
  className = '',
  href,
  onClick,
}) => {
  const props = {
    className: `${className} group relative inline-block cursor-pointer`,
    ...(Tag === 'a' && href ? { href } : {}),
    ...(Tag === 'button' && onClick ? { onClick } : {}),
  };

  return (
    <Tag {...props}>
      <motion.span
        className="relative inline-block"
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, ease: EASE }}
      >
        {text}
        <motion.span
          className="absolute bottom-0 left-0 h-[2px] w-full bg-current origin-left"
          initial={{ scaleX: 0 }}
          whileHover={{ scaleX: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
        />
      </motion.span>
    </Tag>
  );
};
