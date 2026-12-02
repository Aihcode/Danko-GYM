'use client';

import Image from 'next/image';

interface DankoLogoProps {
  variant?: 'nav' | 'hero' | 'footer';
  alt?: string;
}

const CLIENT_LOGO_SRC =
  '/assets/aistudio/Gemini_Generated_Image_8lpopq8lpopq8lpo_cc2ee55b.jpeg';

export default function DankoLogo({
  variant = 'nav',
  alt = 'DANKO GYM - Fitness Center Logo',
}: DankoLogoProps) {
  if (variant === 'hero') {
    return (
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(225,6,0,0.5)_0%,rgba(255,59,31,0.2)_45%,rgba(5,5,5,0)_74%)] blur-2xl pointer-events-none"
        />
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-2xl overflow-hidden bg-[#000000] border border-[#E10600]/45 shadow-[0_0_65px_rgba(225,6,0,0.4)] p-2">
          <Image
            src={CLIENT_LOGO_SRC}
            alt={alt}
            fill
            sizes="(max-width: 768px) 288px, 320px"
            priority
            referrerPolicy="no-referrer"
            className="object-contain"
          />
        </div>
      </div>
    );
  }

  const sizeClass = variant === 'footer' ? 'w-12 h-12 rounded-lg' : 'w-10 h-10 rounded-md';

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#000000] border border-[#27272C] shadow-[0_0_18px_rgba(225,6,0,0.28)] ${sizeClass}`}
    >
      <Image
        src={CLIENT_LOGO_SRC}
        alt={alt}
        fill
        sizes="48px"
        priority={variant === 'nav'}
        referrerPolicy="no-referrer"
        className="object-contain"
      />
    </div>
  );
}
