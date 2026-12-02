import type { Metadata } from 'next';
import { Oswald, DM_Sans } from 'next/font/google';
import ErrorBoundary from '@/components/ErrorBoundary';
import FirebaseProvider from '@/components/FirebaseProvider';
import './globals.css';

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DANKO GYM - Fitness Center | Forja Tu Mejor Versión',
  description:
    'Centro de entrenamiento de alto rendimiento en +1,200 m² con equipamiento profesional, portal de miembros, pagos con Google Pay y tienda oficial.',
  openGraph: {
    title: 'DANKO GYM - Fitness Center | Forja Tu Mejor Versión',
    description:
      'Centro de entrenamiento de alto rendimiento: musculación, powerlifting, HIIT, dietas semanales, Google Pay y tienda para miembros.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DANKO GYM - Fitness Center',
    description:
      'Forja tu mejor versión en +1,200 m² de equipamiento profesional. Apertura 5:30 AM.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${oswald.variable} ${dmSans.variable} scroll-smooth`}>
      <body
        suppressHydrationWarning
        className="bg-[#050505] text-[#FFFFFF] font-sans antialiased selection:bg-[#E10600] selection:text-white overflow-x-hidden"
      >
        <ErrorBoundary>
          <FirebaseProvider>{children}</FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
