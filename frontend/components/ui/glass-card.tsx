'use client';

import * as React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  variant?: 'default' | 'dark' | 'light' | 'colored' | 'aurora';
  hover?: 'lift' | 'glow' | 'tilt' | 'none';
  animated?: boolean;
  glowColor?: 'primary' | 'secondary' | 'none';
  showAuroraGlow?: boolean;
  auroraColor?: 'emerald' | 'amber' | 'sunset' | 'cyan';
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ 
    children, 
    className, 
    variant = 'default', 
    hover = 'lift',
    animated = true,
    glowColor = 'none',
    showAuroraGlow = false,
    auroraColor = 'emerald',
    ...props 
  }, ref) => {
    const baseStyles = 'relative overflow-hidden rounded-2xl border transition-all duration-300';
    
    const variantStyles = {
      default: 'glass-card',
      dark: 'glass-dark',
      light: 'glass',
      colored: 'bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10 backdrop-blur-xl border-primary/20',
      aurora: 'glass-strong border-white/20',
    };
    
    const hoverStyles = {
      lift: 'hover:translate-y-[-4px] hover:shadow-xl',
      glow: 'hover:shadow-[0_0_30px_rgba(13,124,102,0.3)]',
      tilt: 'card-3d-tilt',
      none: '',
    };
    
    const glowStyles = {
      primary: 'hover:shadow-[0_0_30px_rgba(13,124,102,0.25)]',
      secondary: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.25)]',
      none: '',
    };

    const auroraGlowColors = {
      emerald: 'rgba(13, 124, 102, 0.3)',
      amber: 'rgba(245, 158, 11, 0.3)',
      sunset: 'rgba(220, 20, 60, 0.25)',
      cyan: 'rgba(6, 182, 212, 0.25)',
    };

    return (
      <motion.div
        ref={ref}
        initial={animated ? { opacity: 0, y: 20 } : false}
        animate={animated ? { opacity: 1, y: 0 } : false}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className={cn(
          baseStyles,
          variantStyles[variant],
          hoverStyles[hover],
          glowStyles[glowColor],
          className
        )}
        {...props}
      >
        {/* Aurora glow behind card */}
        {showAuroraGlow && (
          <div 
            className="absolute inset-0 -z-10 blur-3xl opacity-50"
            style={{
              background: `radial-gradient(ellipse at center, ${auroraGlowColors[auroraColor]} 0%, transparent 70%)`,
            }}
          />
        )}
        
        {/* Subtle gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-black/5 pointer-events-none" />
        
        {/* Inner glow for aurora variant */}
        {variant === 'aurora' && (
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5 pointer-events-none" />
        )}
        
        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';

export { GlassCard };
export type { GlassCardProps };
