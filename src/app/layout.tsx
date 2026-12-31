import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/lib/theme';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'ConvierTV — Cartelería Digital Inteligente y Catálogo QR',
  description:
    'Convierte cualquier Smart TV con internet en una pantalla interactiva de comunicación y ventas. Catálogo dinámico, videos, videowalls de hasta 4 pantallas y menú QR. Prueba 14 días gratis.',
};

// Script inline anti-FOUC: aplica el tema guardado antes del primer pintado del navegador
const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('conviertv_theme') || localStorage.getItem('pantallatv_theme');
    if (t !== 'light' && t !== 'dark') {
      t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    var r = document.documentElement;
    r.classList.remove('light', 'dark');
    r.classList.add(t);
    r.setAttribute('data-theme', t);
    r.style.colorScheme = t;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
