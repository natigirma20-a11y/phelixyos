import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Define the props interface for type safety and reusability
interface MinimalistHeroProps {
  logoText: string;
  navLinks?: { label: string; href: string }[];
  mainText: string;
  readMoreLink: string;
  imageSrc: string;
  imageAlt: string;
  overlayText: {
    part1: string;
    part2: string;
  };
  socialLinks?: { icon: LucideIcon; href: string }[];
  locationText?: string;
  hideHeader?: boolean;
  useShaderBackground?: boolean;
  className?: string;
}

// Helper component for navigation links
const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a
    href={href}
    className="text-sm font-medium tracking-widest text-foreground/60 transition-colors hover:text-foreground"
  >
    {children}
  </a>
);

// Helper component for social media icons
const SocialIcon = ({ href, icon: Icon }: { href: string; icon: LucideIcon }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-foreground/60 transition-colors hover:text-foreground">
    <Icon className="h-5 w-5" />
  </a>
);

// The main reusable Hero Section component
export const MinimalistHero = ({
  logoText,
  navLinks,
  mainText,
  readMoreLink,
  imageSrc,
  imageAlt,
  overlayText,
  socialLinks,
  locationText,
  hideHeader,
  useShaderBackground,
  className,
}: MinimalistHeroProps) => {
  // Shader mode: circle + image + branding + continuous subtle motion
  if (useShaderBackground) {
    return (
      <div className="relative flex h-screen w-full flex-col items-center justify-between overflow-hidden bg-background px-8 pt-20 pb-8 md:px-12 md:pb-12">
        {/* Cyan circle — pops up, then breathes slowly */}
        <div className="absolute inset-0 z-[1] flex items-center justify-center pointer-events-none">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{
              scale: [1, 1.04, 1],
              opacity: 1,
            }}
            transition={{
              scale: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 },
              opacity: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 },
            }}
            className="h-[420px] w-[420px] rounded-full bg-cyan-400/70 md:h-[540px] md:w-[540px] lg:h-[660px] lg:w-[660px]"
          />
        </div>

        {/* udo image — fills hero behind content */}
        <motion.img
          src={imageSrc}
          alt={imageAlt}
          className="absolute inset-0 z-[2] h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.32 }}
          animate={{ opacity: 1, scale: 1.2 }}
          transition={{
            opacity: { duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.4 },
            scale: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.6 },
          }}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = `https://placehold.co/400x600/00E5FF/ffffff?text=Phelixyos`;
          }}
        />

        {/* Bottom fade — smooth transition to page content */}
        <div className="absolute bottom-0 left-0 right-0 z-[15] h-48 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none" />

        {/* Logo — static after entrance */}
        <div className="relative grid w-full max-w-7xl flex-grow grid-cols-1 items-center md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              opacity: { duration: 0.6, delay: 1 },
              y: { duration: 0.6, delay: 1.2 },
            }}
            className="z-20 order-2 md:order-1 flex items-center justify-center md:justify-start"
          >
            <img
              src="/assets/logo/logo.png"
              alt="Phelixyos"
              className="h-auto w-56 md:w-80 lg:w-96"
            />
          </motion.div>
        </div>

        {/* Ornamental "P" text — static glow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
          className="absolute right-2 md:right-8 top-[45%] -translate-y-1/2 z-20"
        >
          <h1 className="flex items-baseline select-none">
            <span className="font-['Playfair_Display'] italic text-[6rem] md:text-[10rem] lg:text-[13rem] font-black text-white/85 leading-none">
              {logoText.charAt(0)}
            </span>
            <span className="font-['Playfair_Display'] italic text-[1.8rem] md:text-[2.6rem] lg:text-[3.5rem] font-bold tracking-[0.15em] text-white/70 leading-none drop-shadow-[0_0_25px_rgba(0,229,255,0.25)]">
              {logoText.slice(1)}
            </span>
          </h1>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex h-screen w-full flex-col items-center justify-between overflow-hidden bg-background px-8 pt-20 pb-8 font-sans md:px-12 md:pb-12',
        className
      )}
    >
      {/* Cyan circle — pops up and stays centered behind udo */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{
            scale: [1, 1.04, 1],
            opacity: 1,
          }}
          transition={{
            scale: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 },
            opacity: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 },
          }}
          className="h-[420px] w-[420px] rounded-full bg-cyan-400/80 md:h-[540px] md:w-[540px] lg:h-[660px] lg:w-[660px]"
        />
      </div>

      {/* Full-cover background image */}
      <div className="absolute inset-0 z-[1]">
        <motion.img
          src={imageSrc}
          alt={imageAlt}
          className="h-full w-full object-cover opacity-95"
          initial={{ opacity: 0, scale: 1.32 }}
          animate={{ opacity: 1, scale: 1.2 }}
          transition={{
            opacity: { duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.4 },
            scale: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.6 },
          }}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = `https://placehold.co/400x600/00E5FF/ffffff?text=Phelixyos`;
          }}
        />
      </div>

      {/* Dark gradient overlay for text readability & bottom fade */}
      <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#0a192f]/60 via-cyan-400/5 to-[#0a192f]/50" />
      <div className="absolute bottom-0 left-0 right-0 z-[2] h-48 bg-gradient-to-t from-[#0a192f] via-[#0a192f]/80 to-transparent" />

      {/* Header */}
      {!hideHeader && (
      <header className="z-30 flex w-full max-w-7xl items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="text-xl font-bold tracking-wider"
        >
          {logoText}
        </motion.div>
        <div className="hidden items-center space-x-8 md:flex">
          {navLinks?.map((link) => (
            <NavLink key={link.label} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </div>
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col space-y-1.5 md:hidden"
          aria-label="Open menu"
        >
          <span className="block h-0.5 w-6 bg-foreground"></span>
          <span className="block h-0.5 w-6 bg-foreground"></span>
          <span className="block h-0.5 w-5 bg-foreground"></span>
        </motion.button>
      </header>
      )}

      {/* Main Content Area */}
      <div className="relative grid w-full max-w-7xl flex-grow grid-cols-1 items-center md:grid-cols-2">
        {/* Left — Big Logo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            opacity: { duration: 0.6, delay: 1 },
            y: { duration: 0.6, delay: 1.2 },
          }}
          className="z-20 order-2 md:order-1 flex items-center justify-center md:justify-start"
        >
          <img
            src="/assets/logo/logo.png"
            alt="Phelixyos"
            className="h-auto w-56 md:w-80 lg:w-96"
          />
        </motion.div>
      </div>

      {/* Right — Phelixyos with big ornamental P, far right edge of hero */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
        className="absolute right-2 md:right-8 top-[45%] -translate-y-1/2 z-20"
      >
        <h1 className="flex items-baseline select-none">
          <span className="font-['Playfair_Display'] italic text-[6rem] md:text-[10rem] lg:text-[13rem] font-black text-white/85 leading-none">
            {logoText.charAt(0)}
          </span>
          <span
            className="font-['Playfair_Display'] italic text-[1.8rem] md:text-[2.6rem] lg:text-[3.5rem]
              font-bold tracking-[0.15em] text-white/70 leading-none drop-shadow-[0_0_25px_rgba(0,229,255,0.25)]"
          >
            {logoText.slice(1)}
          </span>
        </h1>
      </motion.div>

      {/* Footer Elements */}
      <footer className="z-30 flex w-full max-w-7xl items-center justify-between">
        {socialLinks && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.2 }}
          className="flex items-center space-x-4"
        >
          {socialLinks.map((link, index) => (
            <SocialIcon key={index} href={link.href} icon={link.icon} />
          ))}
        </motion.div>
        )}
        {locationText && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.3 }}
          className="text-sm font-medium text-foreground/80"
        >
          {locationText}
        </motion.div>
        )}
      </footer>
    </div>
  );
};
