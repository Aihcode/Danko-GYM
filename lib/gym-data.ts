export type Language = 'es' | 'en' | 'fr' | 'ht';

export type PlanId = 'basic' | 'pro' | 'vip' | 'trial';

export interface LanguageOption {
  code: Language;
  shortLabel: string;
  name: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'es', shortLabel: 'ES', name: 'Español' },
  { code: 'en', shortLabel: 'EN', name: 'English' },
  { code: 'fr', shortLabel: 'FR', name: 'Français' },
  { code: 'ht', shortLabel: 'HT', name: 'Kreyòl Ayisyen' },
];

export const LANGUAGE_STORAGE_KEY = 'danko_gym_lang';

export function isValidLanguage(value: unknown): value is Language {
  return value === 'es' || value === 'en' || value === 'fr' || value === 'ht';
}

export function resolveStoredLanguage(raw: string | null | undefined): Language {
  if (isValidLanguage(raw)) {
    return raw;
  }
  return 'es';
}

export interface ProgramTranslation {
  id: 'hypertrophy' | 'powerlifting' | 'hiit' | 'coaching';
  index: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
}

export interface PlanTranslation {
  id: Exclude<PlanId, 'trial'>;
  name: string;
  price: string;
  period: string;
  badge?: string;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

export interface ScheduleRow {
  days: string;
  hours: string;
}

export interface GymTranslation {
  nav: {
    home: string;
    programs: string;
    memberships: string;
    schedule: string;
    contact: string;
    joinCta: string;
    languageLabel: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    emblemCaption: string;
    stats: {
      areaValue: string;
      areaLabel: string;
      openValue: string;
      openLabel: string;
      equipValue: string;
      equipLabel: string;
    };
  };
  programs: {
    sectionKicker: string;
    sectionTitle: string;
    sectionSubtitle: string;
    items: ProgramTranslation[];
  };
  memberships: {
    sectionKicker: string;
    sectionTitle: string;
    sectionSubtitle: string;
    plans: PlanTranslation[];
    trialOptionLabel: string;
  };
  scheduleContact: {
    sectionKicker: string;
    sectionTitle: string;
    sectionSubtitle: string;
    hoursTitle: string;
    hoursRows: ScheduleRow[];
    locationTitle: string;
    addressLabel: string;
    addressValue: string;
    phoneLabel: string;
    phoneValue: string;
    emailLabel: string;
    emailValue: string;
    trialBannerTitle: string;
    trialBannerDesc: string;
    formTitle: string;
    formSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneInputLabel: string;
    phoneInputPlaceholder: string;
    planLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitCta: string;
    errors: {
      nameRequired: string;
      nameMinLength: string;
      phoneRequired: string;
      phoneInvalid: string;
      messageRequired: string;
    };
    confirmation: {
      title: string;
      subtitle: string;
      nameField: string;
      phoneField: string;
      planField: string;
      messageField: string;
      resetCta: string;
    };
  };
  footer: {
    tagline: string;
    rights: string;
    quickLinksTitle: string;
    addressShort: string;
  };
}

export const TRANSLATIONS: Record<Language, GymTranslation> = {
  es: {
    nav: {
      home: 'Inicio',
      programs: 'Programas',
      memberships: 'Membresías',
      schedule: 'Horarios',
      contact: 'Contacto',
      joinCta: 'Únete Hoy',
      languageLabel: 'Idioma',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
    },
    hero: {
      kicker: 'DANKO GYM · FITNESS CENTER',
      headline: 'FORJA TU MEJOR VERSIÓN',
      subheadline:
        'Entrena sin excusas en instalaciones diseñadas para resultados reales. Biomecánica de élite, zona de fuerza calibrada y coaches dedicados a tu progreso diario.',
      primaryCta: 'Ver Membresías',
      secondaryCta: 'Clase de Prueba Gratis',
      emblemCaption: 'Centro de Alto Rendimiento',
      stats: {
        areaValue: '+1,200 m²',
        areaLabel: 'Piso de entrenamiento equipado',
        openValue: '5:30 AM',
        openLabel: 'Apertura de lunes a viernes',
        equipValue: '100%',
        equipLabel: 'Equipo Pro calibrado',
      },
    },
    programs: {
      sectionKicker: 'ÁREAS DE ENTRENAMIENTO',
      sectionTitle: 'DISCIPLINAS DISEÑADAS PARA RESULTADOS',
      sectionSubtitle:
        'Cuatro zonas especializadas con equipamiento comercial de grado competitivo para construir masa muscular, fuerza máxima y resistencia.',
      items: [
        {
          id: 'hypertrophy',
          index: '01',
          title: 'Musculación & Hipertrofia',
          subtitle: 'Biomecánica de precisión',
          description:
            'Máquinas convergentes de placas, poleas duales y mancuernas de 2 a 60 kg diseñadas para aislar y desarrollar cada grupo muscular.',
          cta: 'Consultar programa',
        },
        {
          id: 'powerlifting',
          index: '02',
          title: 'Fuerza & Powerlifting',
          subtitle: 'Plataformas y racks oficiales',
          description:
            'Jaulas de potencia reforzadas, barras olímpicas de competencia y discos calibrados para progresar en sentadilla, press y peso muerto.',
          cta: 'Consultar programa',
        },
        {
          id: 'hiit',
          index: '03',
          title: 'Acondicionamiento & HIIT',
          subtitle: 'Césped técnico y metabolismo',
          description:
            'Pista de turf de 25 metros con trineos de empuje, cuerdas de batalla, kettlebells y circuitos metabólicos de alta intensidad.',
          cta: 'Consultar programa',
        },
        {
          id: 'coaching',
          index: '04',
          title: 'Asesoría Personalizada',
          subtitle: 'Planificación 1 a 1',
          description:
            'Evaluación corporal inicial, programación semanal por objetivos y corrección técnica presencial junto a nuestros entrenadores certificados.',
          cta: 'Agendar evaluación',
        },
      ],
    },
    memberships: {
      sectionKicker: 'MEMBRESÍAS Y PLANES',
      sectionTitle: 'ELIGE TU NIVEL DE COMPROMISO',
      sectionSubtitle:
        'Planes transparentes sin contratos ocultos. Selecciona tu membresía y reserva tu cupo hoy mismo.',
      trialOptionLabel: 'Clase de Prueba Gratis ($0)',
      plans: [
        {
          id: 'basic',
          name: 'Plan Básico',
          price: '$25',
          period: '/mes',
          description: 'Acceso esencial a sala de musculación y cardio en horario regular.',
          features: [
            'Acceso total a zona de musculación y pesas libres',
            'Zona cardiovascular con cintas y remos',
            'Vestuarios con duchas y casilleros diarios',
            'Evaluación física inicial de bienvenida',
          ],
          cta: 'Elegir Plan Básico',
        },
        {
          id: 'pro',
          name: 'Plan Pro',
          price: '$40',
          period: '/mes',
          badge: 'Más Popular',
          highlighted: true,
          description: 'Nuestra membresía completa con fuerza, HIIT y seguimiento mensual.',
          features: [
            'Todo lo incluido en el Plan Básico sin restricción horaria',
            'Acceso completo a zona Powerlifting y pista HIIT',
            'Sesiones grupales de acondicionamiento metabólico',
            'Rutina personalizada actualizada cada 4 semanas',
            '2 pases de invitado al mes para entrenar acompañado',
          ],
          cta: 'Elegir Plan Pro',
        },
        {
          id: 'vip',
          name: 'Plan VIP Elite',
          price: '$65',
          period: '/mes',
          description: 'Experiencia integral con coaching dedicado, nutrición y recuperación.',
          features: [
            'Todo lo incluido en el Plan Pro con acceso prioritario',
            '4 sesiones mensuales de entrenamiento 1 a 1 con coach',
            'Guía nutricional adaptada a tu composición corporal',
            'Casillero privado fijo y servicio de toallas',
            'Pases ilimitados para invitados los fines de semana',
          ],
          cta: 'Elegir Plan VIP Elite',
        },
      ],
    },
    scheduleContact: {
      sectionKicker: 'HORARIOS Y CONTACTO',
      sectionTitle: 'VISÍTANOS O RESERVA TU PRUEBA',
      sectionSubtitle:
        'Abiertos los 7 días de la semana. Déjanos tus datos y nuestro equipo te contactará por WhatsApp en minutos.',
      hoursTitle: 'Horarios de Atención',
      hoursRows: [
        { days: 'Lunes a Viernes', hours: '5:30 AM – 10:30 PM' },
        { days: 'Sábados', hours: '7:00 AM – 8:00 PM' },
        { days: 'Domingos y Festivos', hours: '8:00 AM – 3:00 PM' },
      ],
      locationTitle: 'Ubicación y Contacto Directo',
      addressLabel: 'Dirección',
      addressValue: 'Av. Independencia #420, Plaza Central, Nivel 1',
      phoneLabel: 'Teléfono / WhatsApp',
      phoneValue: '+1 (809) 555-0194',
      emailLabel: 'Correo',
      emailValue: 'contacto@dankogym.com',
      trialBannerTitle: 'Primera sesión sin costo',
      trialBannerDesc:
        'Ven a conocer nuestras instalaciones, prueba los racks y entrena un día gratis con asesoría inicial.',
      formTitle: 'Solicitar Información o Inscripción',
      formSubtitle: 'Completa el formulario y asegura tu clase de prueba o membresía.',
      nameLabel: 'Nombre completo',
      namePlaceholder: 'Ej. Carlos Mendoza',
      phoneInputLabel: 'Teléfono / WhatsApp',
      phoneInputPlaceholder: 'Ej. +1 809 555 0142',
      planLabel: 'Plan de interés',
      messageLabel: 'Mensaje u objetivo',
      messagePlaceholder: 'Cuéntanos tu horario preferido o meta de entrenamiento...',
      submitCta: 'Enviar Solicitud',
      errors: {
        nameRequired: 'Por favor ingresa tu nombre completo.',
        nameMinLength: 'El nombre debe tener al menos 2 caracteres.',
        phoneRequired: 'Por favor ingresa tu número de teléfono o WhatsApp.',
        phoneInvalid: 'Ingresa un número válido de al menos 7 dígitos.',
        messageRequired: 'Por favor escribe un breve mensaje o consulta.',
      },
      confirmation: {
        title: 'Solicitud recibida con éxito',
        subtitle:
          'Gracias por comunicarte con DANKO GYM. Un asesor revisará tu solicitud y te escribirá por WhatsApp muy pronto.',
        nameField: 'Nombre',
        phoneField: 'Teléfono / WhatsApp',
        planField: 'Plan seleccionado',
        messageField: 'Mensaje',
        resetCta: 'Enviar otra solicitud',
      },
    },
    footer: {
      tagline: 'Fuerza, disciplina y equipamiento profesional en un solo lugar.',
      rights: '© 2026 DANKO GYM - Fitness Center. Todos los derechos reservados.',
      quickLinksTitle: 'Navegación',
      addressShort: 'Av. Independencia #420 · Abierto desde 5:30 AM',
    },
  },
  en: {
    nav: {
      home: 'Home',
      programs: 'Programs',
      memberships: 'Memberships',
      schedule: 'Schedule',
      contact: 'Contact',
      joinCta: 'Join Today',
      languageLabel: 'Language',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      kicker: 'DANKO GYM · FITNESS CENTER',
      headline: 'FORGE YOUR BEST SELF',
      subheadline:
        'Train without excuses in a facility engineered for real progress. Elite biomechanics, calibrated strength zones, and dedicated coaches every day.',
      primaryCta: 'View Memberships',
      secondaryCta: 'Free Trial Class',
      emblemCaption: 'High Performance Center',
      stats: {
        areaValue: '+1,200 m²',
        areaLabel: 'Equipped training floor',
        openValue: '5:30 AM',
        openLabel: 'Daily weekday opening',
        equipValue: '100%',
        equipLabel: 'Calibrated Pro Equipment',
      },
    },
    programs: {
      sectionKicker: 'TRAINING ZONES',
      sectionTitle: 'DISCIPLINES BUILT FOR RESULTS',
      sectionSubtitle:
        'Four specialized training zones with competition-grade equipment to build muscle, peak strength, and conditioning.',
      items: [
        {
          id: 'hypertrophy',
          index: '01',
          title: 'Bodybuilding & Hypertrophy',
          subtitle: 'Precision biomechanics',
          description:
            'Plate-loaded converging machines, dual cable stations, and dumbbells from 2 to 60 kg designed to sculpt every muscle group.',
          cta: 'Ask about program',
        },
        {
          id: 'powerlifting',
          index: '02',
          title: 'Strength & Powerlifting',
          subtitle: 'Official racks & platforms',
          description:
            'Heavy-duty power racks, competition Olympic bars, and calibrated steel plates to push your squat, bench, and deadlift numbers.',
          cta: 'Ask about program',
        },
        {
          id: 'hiit',
          index: '03',
          title: 'Conditioning & HIIT',
          subtitle: 'Turf track & metabolic work',
          description:
            '25-meter indoor turf track with push sleds, battle ropes, cast-iron kettlebells, and high-intensity metabolic circuits.',
          cta: 'Ask about program',
        },
        {
          id: 'coaching',
          index: '04',
          title: 'Personal Coaching',
          subtitle: '1-on-1 programming',
          description:
            'Initial body composition assessment, goal-driven weekly programming, and live technique feedback with certified coaches.',
          cta: 'Book assessment',
        },
      ],
    },
    memberships: {
      sectionKicker: 'MEMBERSHIPS & PLANS',
      sectionTitle: 'CHOOSE YOUR COMMITMENT',
      sectionSubtitle:
        'Transparent pricing with zero hidden contracts. Select your plan and lock in your spot today.',
      trialOptionLabel: 'Free Trial Class ($0)',
      plans: [
        {
          id: 'basic',
          name: 'Basic Plan',
          price: '$25',
          period: '/mo',
          description: 'Essential access to the strength floor and cardio deck during regular hours.',
          features: [
            'Full access to hypertrophy machines and free weights',
            'Cardio deck with treadmills and ergometers',
            'Locker rooms with showers and day lockers',
            'Initial welcome physical assessment',
          ],
          cta: 'Select Basic Plan',
        },
        {
          id: 'pro',
          name: 'Pro Plan',
          price: '$40',
          period: '/mo',
          badge: 'Most Popular',
          highlighted: true,
          description: 'Our complete membership with strength zones, HIIT, and monthly check-ins.',
          features: [
            'Everything in Basic Plan with unrestricted access hours',
            'Full access to Powerlifting racks and HIIT turf zone',
            'Group metabolic conditioning sessions included',
            'Custom training split updated every 4 weeks',
            '2 monthly guest passes to train with a partner',
          ],
          cta: 'Select Pro Plan',
        },
        {
          id: 'vip',
          name: 'VIP Elite Plan',
          price: '$65',
          period: '/mo',
          description: 'All-inclusive performance experience with dedicated 1-on-1 coaching.',
          features: [
            'Everything in Pro Plan with priority scheduling',
            '4 monthly 1-on-1 private coaching sessions',
            'Nutrition guide tailored to your body composition',
            'Dedicated private locker and towel service',
            'Unlimited weekend guest passes',
          ],
          cta: 'Select VIP Elite Plan',
        },
      ],
    },
    scheduleContact: {
      sectionKicker: 'HOURS & CONTACT',
      sectionTitle: 'VISIT US OR BOOK YOUR TRIAL',
      sectionSubtitle:
        'Open 7 days a week. Send us your details and our team will reach out via WhatsApp within minutes.',
      hoursTitle: 'Opening Hours',
      hoursRows: [
        { days: 'Monday to Friday', hours: '5:30 AM – 10:30 PM' },
        { days: 'Saturdays', hours: '7:00 AM – 8:00 PM' },
        { days: 'Sundays & Holidays', hours: '8:00 AM – 3:00 PM' },
      ],
      locationTitle: 'Location & Direct Contact',
      addressLabel: 'Address',
      addressValue: 'Av. Independencia #420, Plaza Central, Level 1',
      phoneLabel: 'Phone / WhatsApp',
      phoneValue: '+1 (809) 555-0194',
      emailLabel: 'Email',
      emailValue: 'contacto@dankogym.com',
      trialBannerTitle: 'First session on us',
      trialBannerDesc:
        'Tour our floor, test the calibrated racks, and enjoy a full free trial workout with coach guidance.',
      formTitle: 'Request Info or Join Today',
      formSubtitle: 'Fill out the form below to reserve your free trial or selected membership.',
      nameLabel: 'Full name',
      namePlaceholder: 'e.g. Alex Carter',
      phoneInputLabel: 'Phone / WhatsApp',
      phoneInputPlaceholder: 'e.g. +1 809 555 0142',
      planLabel: 'Selected plan',
      messageLabel: 'Message or goal',
      messagePlaceholder: 'Share your preferred training time or fitness goal...',
      submitCta: 'Send Request',
      errors: {
        nameRequired: 'Please enter your full name.',
        nameMinLength: 'Name must be at least 2 characters.',
        phoneRequired: 'Please enter your phone or WhatsApp number.',
        phoneInvalid: 'Please enter a valid number with at least 7 digits.',
        messageRequired: 'Please enter a short message or inquiry.',
      },
      confirmation: {
        title: 'Request received successfully',
        subtitle:
          'Thank you for contacting DANKO GYM. An advisor will review your details and message you on WhatsApp shortly.',
        nameField: 'Name',
        phoneField: 'Phone / WhatsApp',
        planField: 'Selected Plan',
        messageField: 'Message',
        resetCta: 'Send another request',
      },
    },
    footer: {
      tagline: 'Strength, discipline, and pro-grade equipment under one roof.',
      rights: '© 2026 DANKO GYM - Fitness Center. All rights reserved.',
      quickLinksTitle: 'Navigation',
      addressShort: 'Av. Independencia #420 · Open from 5:30 AM',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      programs: 'Programmes',
      memberships: 'Abonnements',
      schedule: 'Horaires',
      contact: 'Contact',
      joinCta: 'Rejoindre',
      languageLabel: 'Langue',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
    },
    hero: {
      kicker: 'DANKO GYM · FITNESS CENTER',
      headline: 'FORGEZ VOTRE MEILLEURE VERSION',
      subheadline:
        'Entraînez-vous sans excuses dans un espace conçu pour de vrais résultats. Biomécanique d’élite, zone de force calibrée et coachs dédiés.',
      primaryCta: 'Voir les Abonnements',
      secondaryCta: 'Séance d’Essai Gratuite',
      emblemCaption: 'Centre de Haute Performance',
      stats: {
        areaValue: '+1,200 m²',
        areaLabel: 'Surface d’entraînement équipée',
        openValue: '5:30 AM',
        openLabel: 'Ouverture en semaine',
        equipValue: '100%',
        equipLabel: 'Équipement Pro calibré',
      },
    },
    programs: {
      sectionKicker: 'ESPACES D’ENTRAÎNEMENT',
      sectionTitle: 'DES DISCIPLINES POUR VOS RÉSULTATS',
      sectionSubtitle:
        'Quatre zones spécialisées avec équipement professionnel de compétition pour développer muscle, force et endurance.',
      items: [
        {
          id: 'hypertrophy',
          index: '01',
          title: 'Musculation & Hypertrophie',
          subtitle: 'Biomécanique de précision',
          description:
            'Machines convergentes, doubles poulies et haltères de 2 à 60 kg conçus pour cibler et développer chaque groupe musculaire.',
          cta: 'Info programme',
        },
        {
          id: 'powerlifting',
          index: '02',
          title: 'Force & Powerlifting',
          subtitle: 'Racks et plateformes officiels',
          description:
            'Cages à squat renforcées, barres olympiques de compétition et disques calibrés pour progresser au squat, développé couché et soulevé de terre.',
          cta: 'Info programme',
        },
        {
          id: 'hiit',
          index: '03',
          title: 'Conditionnement & HIIT',
          subtitle: 'Piste turf et métabolisme',
          description:
            'Piste de 25 mètres avec traîneaux de poussée, cordes ondulatoires, kettlebells et circuits métaboliques haute intensité.',
          cta: 'Info programme',
        },
        {
          id: 'coaching',
          index: '04',
          title: 'Coaching Personnalisé',
          subtitle: 'Suivi individuel 1 à 1',
          description:
            'Bilan physique initial, programmation hebdomadaire sur mesure et correction technique en direct avec nos coachs certifiés.',
          cta: 'Réserver un bilan',
        },
      ],
    },
    memberships: {
      sectionKicker: 'ABONNEMENTS ET TARIFS',
      sectionTitle: 'CHOISISSEZ VOTRE ENGAGEMENT',
      sectionSubtitle:
        'Des formules transparentes sans frais cachés. Sélectionnez votre abonnement et réservez dès aujourd’hui.',
      trialOptionLabel: 'Séance d’Essai Gratuite (0 $)',
      plans: [
        {
          id: 'basic',
          name: 'Plan Basique',
          price: '$25',
          period: '/mois',
          description: 'Accès essentiel au plateau de musculation et cardio aux heures régulières.',
          features: [
            'Accès complet aux machines guidées et poids libres',
            'Espace cardio avec tapis de course et rameurs',
            'Vestiaires avec douches et casiers journaliers',
            'Évaluation physique initiale de bienvenue',
          ],
          cta: 'Choisir Plan Basique',
        },
        {
          id: 'pro',
          name: 'Plan Pro',
          price: '$40',
          period: '/mois',
          badge: 'Plus Populaire',
          highlighted: true,
          description: 'Notre formule complète avec force, zone HIIT et suivi mensuel.',
          features: [
            'Tout le Plan Basique sans restriction horaire',
            'Accès complet aux racks Powerlifting et piste HIIT',
            'Séances collectives de conditionnement métabolique',
            'Programme personnalisé mis à jour toutes les 4 semaines',
            '2 passes invité par mois pour s’entraîner à deux',
          ],
          cta: 'Choisir Plan Pro',
        },
        {
          id: 'vip',
          name: 'Plan VIP Élite',
          price: '$65',
          period: '/mois',
          description: 'Expérience tout compris avec coaching individuel et nutrition.',
          features: [
            'Tout le Plan Pro avec accès prioritaire',
            '4 séances mensuelles de coaching privé 1 à 1',
            'Guide nutritionnel adapté à votre composition corporelle',
            'Casier privé attitré et service de serviettes',
            'Passes invité illimitées le week-end',
          ],
          cta: 'Choisir Plan VIP Élite',
        },
      ],
    },
    scheduleContact: {
      sectionKicker: 'HORAIRES ET CONTACT',
      sectionTitle: 'VISITEZ-NOUS OU RÉSERVEZ',
      sectionSubtitle:
        'Ouvert 7 jours sur 7. Laissez vos coordonnées et notre équipe vous contactera sur WhatsApp en quelques minutes.',
      hoursTitle: 'Heures d’Ouverture',
      hoursRows: [
        { days: 'Lundi au Vendredi', hours: '5:30 AM – 10:30 PM' },
        { days: 'Samedis', hours: '7:00 AM – 8:00 PM' },
        { days: 'Dimanches et Jours Fériés', hours: '8:00 AM – 3:00 PM' },
      ],
      locationTitle: 'Adresse et Contact Direct',
      addressLabel: 'Adresse',
      addressValue: 'Av. Independencia #420, Plaza Central, Niveau 1',
      phoneLabel: 'Téléphone / WhatsApp',
      phoneValue: '+1 (809) 555-0194',
      emailLabel: 'E-mail',
      emailValue: 'contacto@dankogym.com',
      trialBannerTitle: 'Première séance offerte',
      trialBannerDesc:
        'Découvrez nos installations, testez nos équipements calibrés et profitez d’une séance gratuite avec un coach.',
      formTitle: 'Demander des Infos ou S’inscrire',
      formSubtitle: 'Remplissez le formulaire pour réserver votre essai gratuit ou votre abonnement.',
      nameLabel: 'Nom complet',
      namePlaceholder: 'Ex. Marc Laurent',
      phoneInputLabel: 'Téléphone / WhatsApp',
      phoneInputPlaceholder: 'Ex. +1 809 555 0142',
      planLabel: 'Abonnement souhaité',
      messageLabel: 'Message ou objectif',
      messagePlaceholder: 'Indiquez votre horaire préféré ou votre objectif sportif...',
      submitCta: 'Envoyer la Demande',
      errors: {
        nameRequired: 'Veuillez saisir votre nom complet.',
        nameMinLength: 'Le nom doit contenir au moins 2 caractères.',
        phoneRequired: 'Veuillez saisir votre numéro de téléphone ou WhatsApp.',
        phoneInvalid: 'Saisissez un numéro valide d’au moins 7 chiffres.',
        messageRequired: 'Veuillez écrire un bref message.',
      },
      confirmation: {
        title: 'Demande envoyée avec succès',
        subtitle:
          'Merci d’avoir contacté DANKO GYM. Un conseiller examinera votre demande et vous écrira sur WhatsApp très bientôt.',
        nameField: 'Nom',
        phoneField: 'Téléphone / WhatsApp',
        planField: 'Formule choisie',
        messageField: 'Message',
        resetCta: 'Envoyer une autre demande',
      },
    },
    footer: {
      tagline: 'Force, discipline et équipement professionnel sous un même toit.',
      rights: '© 2026 DANKO GYM - Fitness Center. Tous droits réservés.',
      quickLinksTitle: 'Navigation',
      addressShort: 'Av. Independencia #420 · Ouvert dès 5:30 AM',
    },
  },
  ht: {
    nav: {
      home: 'Akèy',
      programs: 'Pwogram',
      memberships: 'Abònman',
      schedule: 'Orè',
      contact: 'Kontak',
      joinCta: 'Antre Jodi a',
      languageLabel: 'Lang',
      openMenu: 'Louvri meni',
      closeMenu: 'Fèmen meni',
    },
    hero: {
      kicker: 'DANKO GYM · FITNESS CENTER',
      headline: 'FÒJE PI BON VÈSYON OU',
      subheadline:
        'Antrene san eskiz nan yon espas ki fèt pou rezilta reyèl. Ekipman biyomekanik elit, zòn fòs kalibre ak antrenè ki devwe pou pwogrè ou.',
      primaryCta: 'Gade Abònman yo',
      secondaryCta: 'Sesyon Esè Gratis',
      emblemCaption: 'Sant Pèfòmans Wo Nivo',
      stats: {
        areaValue: '+1,200 m²',
        areaLabel: 'Espas antrennman ekipe',
        openValue: '5:30 AM',
        openLabel: 'Ouvèti lendi rive vandredi',
        equipValue: '100%',
        equipLabel: 'Ekipman Pro kalibre',
      },
    },
    programs: {
      sectionKicker: 'ZÒN ANTRENNMAN YO',
      sectionTitle: 'DISIPLIN KI FÈT POU REZILTA',
      sectionSubtitle:
        'Kat zòn espesyalize ak ekipman pwofesyonèl nivo konpetisyon pou devlope misk, fòs maksimòm ak andirans.',
      items: [
        {
          id: 'hypertrophy',
          index: '01',
          title: 'Miskilasyon & Ipètrofi',
          subtitle: 'Biyomekanik presizyon',
          description:
            'Machin konvèjan ak plak, doub pouli ak altè soti 2 rive 60 kg ki fèt pou travay chak gwoup misk avèk presizyon.',
          cta: 'Mande enfòmasyon',
        },
        {
          id: 'powerlifting',
          index: '02',
          title: 'Fòs & Powerlifting',
          subtitle: 'Platfòm ak rak ofisyèl',
          description:
            'Rak fòs ranfòse, ba olenpik konpetisyon ak plak kalibre pou pwogrese nan squat, bench ak deadlift.',
          cta: 'Mande enfòmasyon',
        },
        {
          id: 'hiit',
          index: '03',
          title: 'Kondisyònman & HIIT',
          subtitle: 'Pis gazon ak metabolis',
          description:
            'Pis 25 mèt ak treno pou pouse, kòd batay, kettlebell ak sikwi metabolik gwo entansite.',
          cta: 'Mande enfòmasyon',
        },
        {
          id: 'coaching',
          index: '04',
          title: 'Konsèy Pèsonalize',
          subtitle: 'Planifikasyon 1 sou 1',
          description:
            'Evalyasyon kò nan kòmansman, pwogramasyon chak semèn selon objektif ou ak koreksyon teknik ak antrenè sètifye.',
          cta: 'Pran randevou',
        },
      ],
    },
    memberships: {
      sectionKicker: 'ABÒNMAN AK PLAN YO',
      sectionTitle: 'CHWAZI NIVO ANGAJMAN OU',
      sectionSubtitle:
        'Plan klè san kontra kache. Chwazi abònman ou epi rezève plas ou jodi a menm.',
      trialOptionLabel: 'Sesyon Esè Gratis ($0)',
      plans: [
        {
          id: 'basic',
          name: 'Plan Bazik',
          price: '$25',
          period: '/mwa',
          description: 'Aksè esansyèl nan sal miskilasyon ak kadyo nan lè regilye yo.',
          features: [
            'Aksè konplè nan zòn miskilasyon ak pwa lib',
            'Zòn kadyo ak tapi kous ak machin rame',
            'Vestyè ak douch epi kazye chak jou',
            'Evalyasyon fizik inisyal pou akeyi ou',
          ],
          cta: 'Chwazi Plan Bazik',
        },
        {
          id: 'pro',
          name: 'Plan Pro',
          price: '$40',
          period: '/mwa',
          badge: 'Pi Popilè',
          highlighted: true,
          description: 'Abònman konplè nou an ak zòn fòs, HIIT ak swivi chak mwa.',
          features: [
            'Tout sa ki nan Plan Bazik san limit lè',
            'Aksè konplè nan zòn Powerlifting ak pis HIIT',
            'Sesyon gwoup kondisyònman metabolik enkli',
            'Woutin pèsonalize ki mete ajou chak 4 semèn',
            '2 pas envite chak mwa pou antrene ak yon zanmi',
          ],
          cta: 'Chwazi Plan Pro',
        },
        {
          id: 'vip',
          name: 'Plan VIP Elit',
          price: '$65',
          period: '/mwa',
          description: 'Eksperyans konplè ak coaching devwe, nitrisyon ak rekiperasyon.',
          features: [
            'Tout sa ki nan Plan Pro ak aksè priyoritè',
            '4 sesyon coaching prive 1 sou 1 chak mwa',
            'Gid nitrisyon adapte ak konpozisyon kò ou',
            'Kazye prive fiks ak sèvis sèvyèt',
            'Pas envite san limit chak wikenn',
          ],
          cta: 'Chwazi Plan VIP Elit',
        },
      ],
    },
    scheduleContact: {
      sectionKicker: 'ORÈ AK KONTAK',
      sectionTitle: 'VIZITE NOU OSWA REZÈVE ESÈ OU',
      sectionSubtitle:
        'Nou louvri 7 jou sou 7. Kite enfòmasyon ou epi ekip nou an ap kontakte ou sou WhatsApp nan kèk minit.',
      hoursTitle: 'Orè Ouvèti',
      hoursRows: [
        { days: 'Lendi rive Vandredi', hours: '5:30 AM – 10:30 PM' },
        { days: 'Samdi', hours: '7:00 AM – 8:00 PM' },
        { days: 'Dimanch ak Jou Ferye', hours: '8:00 AM – 3:00 PM' },
      ],
      locationTitle: 'Adrès ak Kontak Dirèk',
      addressLabel: 'Adrès',
      addressValue: 'Av. Independencia #420, Plaza Central, Nivo 1',
      phoneLabel: 'Telefòn / WhatsApp',
      phoneValue: '+1 (809) 555-0194',
      emailLabel: 'Imèl',
      emailValue: 'contacto@dankogym.com',
      trialBannerTitle: 'Premye sesyon gratis',
      trialBannerDesc:
        'Vin dekouvri sal nou an, teste ekipman kalibre yo epi fè yon jounen antrennman gratis ak konsèy antrenè.',
      formTitle: 'Mande Enfòmasyon oswa Enskri',
      formSubtitle: 'Ranpli fòm nan pou rezève sesyon esè gratis oswa plan ou chwazi a.',
      nameLabel: 'Non konplè',
      namePlaceholder: 'Egz. Jean Baptiste',
      phoneInputLabel: 'Telefòn / WhatsApp',
      phoneInputPlaceholder: 'Egz. +1 809 555 0142',
      planLabel: 'Plan ou enterese',
      messageLabel: 'Mesaj oswa objektif',
      messagePlaceholder: 'Di nou ki lè ou pito oswa ki objektif antrennman ou...',
      submitCta: 'Voye Demann',
      errors: {
        nameRequired: 'Tanpri antre non konplè ou.',
        nameMinLength: 'Non an dwe gen omwen 2 karaktè.',
        phoneRequired: 'Tanpri antre nimewo telefòn oswa WhatsApp ou.',
        phoneInvalid: 'Antre yon nimewo ki valab ak omwen 7 chif.',
        messageRequired: 'Tanpri ekri yon ti mesaj oswa kesyon.',
      },
      confirmation: {
        title: 'Demann ou an resevwa avèk siksè',
        subtitle:
          'Mèsi paske ou kontakte DANKO GYM. Yon konseye ap revize demann ou epi l ap ekri ou sou WhatsApp talè konsa.',
        nameField: 'Non',
        phoneField: 'Telefòn / WhatsApp',
        planField: 'Plan chwazi',
        messageField: 'Mesaj',
        resetCta: 'Voye yon lòt demann',
      },
    },
    footer: {
      tagline: 'Fòs, disiplin ak ekipman pwofesyonèl anba yon sèl do-kay.',
      rights: '© 2026 DANKO GYM - Fitness Center. Tout dwa rezève.',
      quickLinksTitle: 'Navigasyon',
      addressShort: 'Av. Independencia #420 · Louvri depi 5:30 AM',
    },
  },
};

export interface ContactFormValues {
  name: string;
  phone: string;
  plan: PlanId;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  phone?: string;
  message?: string;
}

export function getPlanDisplayLabel(planId: PlanId, language: Language): string {
  const dict = TRANSLATIONS[language];
  if (planId === 'trial') {
    return dict.memberships.trialOptionLabel;
  }
  const found = dict.memberships.plans.find((p) => p.id === planId);
  if (!found) {
    return dict.memberships.plans[1].name;
  }
  return `${found.name} (${found.price}${found.period})`;
}

export function validateContactForm(
  values: ContactFormValues,
  language: Language
): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const t = TRANSLATIONS[language].scheduleContact.errors;

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = t.nameRequired;
  } else if (trimmedName.length < 2) {
    errors.name = t.nameMinLength;
  }

  const trimmedPhone = values.phone.trim();
  const digitCount = trimmedPhone.replace(/\D/g, '').length;
  if (!trimmedPhone) {
    errors.phone = t.phoneRequired;
  } else if (digitCount < 7) {
    errors.phone = t.phoneInvalid;
  }

  const trimmedMessage = values.message.trim();
  if (!trimmedMessage) {
    errors.message = t.messageRequired;
  }

  return errors;
}

export function hasValidationErrors(errors: ContactFormErrors): boolean {
  return Boolean(errors.name || errors.phone || errors.message);
}
