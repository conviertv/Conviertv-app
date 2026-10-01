import type { Metadata, Viewport } from 'next';

// SuperAdmin panel is used primarily on desktop/tablet.
// Flexible viewport that adapts to all screen sizes.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'ConvierTV — SuperAdmin',
};

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
