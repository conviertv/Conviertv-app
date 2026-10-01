import type { Metadata, Viewport } from 'next';

// Admin panel is used on phones, tablets (iPad), and desktop PCs.
// Flexible viewport that adapts to all screen sizes without constraints.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'ConvierTV — Panel Admin',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
