'use client';

import {
  Activity,
  ArrowRight,
  Award,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  Send,
  Shield,
  Sparkles,
  Target,
  Trophy,
  UserCheck,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { LandingIconKey } from '@/lib/site-content';

const ICON_COMPONENTS: Record<LandingIconKey, LucideIcon> = {
  arrowRight: ArrowRight,
  calendarCheck: CalendarCheck,
  dumbbell: Dumbbell,
  shield: Shield,
  flame: Flame,
  userCheck: UserCheck,
  check: Check,
  checkCircle: CheckCircle2,
  clock: Clock,
  mapPin: MapPin,
  phone: Phone,
  mail: Mail,
  send: Send,
  trophy: Trophy,
  zap: Zap,
  heartPulse: HeartPulse,
  target: Target,
  award: Award,
  activity: Activity,
  sparkles: Sparkles,
};

export interface SiteIconOption {
  key: LandingIconKey;
  label: string;
}

export const SITE_ICON_OPTIONS: SiteIconOption[] = [
  { key: 'dumbbell', label: 'Mancuerna' },
  { key: 'flame', label: 'Fuego HIIT' },
  { key: 'shield', label: 'Escudo Fuerza' },
  { key: 'userCheck', label: 'Coach 1 a 1' },
  { key: 'trophy', label: 'Trofeo' },
  { key: 'zap', label: 'Energía' },
  { key: 'heartPulse', label: 'Cardio' },
  { key: 'target', label: 'Objetivo' },
  { key: 'award', label: 'Medalla' },
  { key: 'activity', label: 'Rendimiento' },
  { key: 'calendarCheck', label: 'Calendario' },
  { key: 'check', label: 'Check' },
  { key: 'checkCircle', label: 'Verificado' },
  { key: 'arrowRight', label: 'Flecha' },
  { key: 'clock', label: 'Reloj' },
  { key: 'mapPin', label: 'Ubicación' },
  { key: 'phone', label: 'Teléfono' },
  { key: 'mail', label: 'Correo' },
  { key: 'send', label: 'Enviar' },
  { key: 'sparkles', label: 'Destacado' },
];

export default function SiteIcon({
  iconKey,
  className,
}: {
  iconKey: LandingIconKey;
  className?: string;
}) {
  const Icon = ICON_COMPONENTS[iconKey] ?? Dumbbell;
  return <Icon className={className} aria-hidden="true" />;
}
