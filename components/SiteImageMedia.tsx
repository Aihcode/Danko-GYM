'use client';

import Image, { type StaticImageData } from 'next/image';
import heroGymImg from '@/src/assets/images/hero_gym_interior_1796214101218.jpg';
import hypertrophyImg from '@/src/assets/images/program_hypertrophy_1796214101203.jpg';
import powerliftingImg from '@/src/assets/images/program_powerlifting_1796214101623.jpg';
import hiitImg from '@/src/assets/images/program_hiit_1796214102574.jpg';
import wheyImg from '@/src/assets/images/store_whey_protein_1796214525051.jpg';
import beltImg from '@/src/assets/images/store_lifting_belt_1796214526021.jpg';
import hoodieImg from '@/src/assets/images/store_training_hoodie_1796214525257.jpg';
import shakerImg from '@/src/assets/images/store_preworkout_shaker_1796214525238.jpg';
import type { LandingPresetImageKey } from '@/lib/site-content';

const DANKO_LOGO_PUBLIC =
  '/assets/aistudio/Gemini_Generated_Image_8lpopq8lpopq8lpo_cc2ee55b.jpeg';

const PRESET_SRC_MAP: Record<LandingPresetImageKey, StaticImageData | string> = {
  hero_gym: heroGymImg,
  hypertrophy: hypertrophyImg,
  powerlifting: powerliftingImg,
  hiit: hiitImg,
  danko_logo: DANKO_LOGO_PUBLIC,
  store_whey: wheyImg,
  store_belt: beltImg,
  store_hoodie: hoodieImg,
  store_shaker: shakerImg,
};

export interface SiteImagePresetOption {
  value: `preset:${LandingPresetImageKey}`;
  label: string;
  src: StaticImageData | string;
}

export const SITE_IMAGE_PRESETS: SiteImagePresetOption[] = [
  { value: 'preset:hero_gym', label: 'Sala Principal', src: heroGymImg },
  { value: 'preset:hypertrophy', label: 'Musculación & Pesas', src: hypertrophyImg },
  { value: 'preset:powerlifting', label: 'Racks Powerlifting', src: powerliftingImg },
  { value: 'preset:hiit', label: 'Pista HIIT & Turf', src: hiitImg },
  { value: 'preset:danko_logo', label: 'Emblema Oficial Danko', src: DANKO_LOGO_PUBLIC },
  { value: 'preset:store_whey', label: 'Suplementos Pro', src: wheyImg },
  { value: 'preset:store_belt', label: 'Cinturón de Fuerza', src: beltImg },
  { value: 'preset:store_hoodie', label: 'Indumentaria Danko', src: hoodieImg },
  { value: 'preset:store_shaker', label: 'Accesorios Gym', src: shakerImg },
];

export function resolveMediaSrc(value: string): StaticImageData | string | null {
  if (!value || value === 'none') {
    return null;
  }
  if (value.startsWith('preset:')) {
    const key = value.slice('preset:'.length) as LandingPresetImageKey;
    return PRESET_SRC_MAP[key] ?? null;
  }
  if (
    value.startsWith('data:image/') ||
    value.startsWith('https://picsum.photos/')
  ) {
    return value;
  }
  return null;
}

export default function SiteImageMedia({
  value,
  alt,
  sizes,
  priority = false,
  className = 'object-cover',
}: {
  value: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const src = resolveMediaSrc(value);
  if (!src) {
    return null;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}
