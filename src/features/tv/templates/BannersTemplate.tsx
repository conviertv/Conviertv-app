'use client';

import React from 'react';
import type { PromoBanner, ScreenOrientation } from '@/lib/types';
import { BannerCarousel } from '@/features/tv/components/BannerCarousel';

interface BannersTemplateProps {
  banners: PromoBanner[];
  orientation: ScreenOrientation;
  bannerIndex: number;
}

export function BannersTemplate({ banners, orientation, bannerIndex }: BannersTemplateProps) {
  const matching = banners.filter((b) => b.orientation === orientation);
  const displayList = matching.length > 0 ? matching : banners;

  return (
    <div className="flex-1 min-h-0 w-full relative">
      <BannerCarousel banners={displayList} activeIndex={bannerIndex} className="w-full h-full" />
    </div>
  );
}
