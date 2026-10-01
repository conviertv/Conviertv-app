import type { Metadata, Viewport } from 'next';

// TV pages render on Smart TVs and monitors at full 1080p resolution.
// No mobile scaling limitations — let the TV browser render at full device width.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // No maximumScale limitation — TVs should render at full resolution
};

export const metadata: Metadata = {
  title: 'ConvierTV — Pantalla Digital',
};

export default function TvLayout({ children }: { children: React.ReactNode }) {
  return <div className="tv-theme min-h-screen w-full">{children}</div>;
}
