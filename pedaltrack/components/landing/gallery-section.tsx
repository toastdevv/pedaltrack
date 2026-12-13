"use client";

import { useMemo, useState } from "react";
import CurvedLoop from "@/components/CurvedLoop";
import Masonry, { type MasonryItem } from "@/components/Masonry";
import { useTheme } from "@/components/theme-provider";
import {
  PLACEHOLDER_BIKES,
  type BikeModelShowcase,
} from "@/lib/placeholder-bikes";
import { BikeDetailModal } from "@/components/landing/bike-detail-modal";

export function GallerySection() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [selectedBike, setSelectedBike] = useState<BikeModelShowcase | null>(
    null
  );

  const masonryItems: MasonryItem[] = useMemo(
    () =>
      PLACEHOLDER_BIKES.map((bike) => ({
        id: bike.id,
        img: bike.image,
        width: 600,
        height: bike.height,
        title: bike.name,
        description: `${bike.category} • ${bike.hourlyRateMad} MAD/hr`,
        alt: `${bike.name} — ${bike.category} bike`,
      })),
    []
  );

  const handleItemClick = (item: MasonryItem) => {
    const match = PLACEHOLDER_BIKES.find((b) => b.id === String(item.id));
    if (match) setSelectedBike(match);
  };

  return (
    <section
      aria-labelledby="gallery-heading"
      className="relative py-16 sm:py-24"
    >
      <h2 id="gallery-heading" className="sr-only">
        Bike Models Gallery
      </h2>

      {/* Upward-curved "Gallery ✦" marquee header */}
      <div className="mb-8 overflow-x-clip py-4 text-foreground sm:mb-12">
        <CurvedLoop
          marqueeText="Gallery"
          separator="✦"
          separatorColor={isDark ? "#31FF65" : "#009930"}
          curveAmount={-95}
          speed={1.2}
          direction="left"
          interactive={true}
          pauseOnHover={true}
          edgeFade={0.22}
          fontSize={86}
          fontWeight={700}
          letterSpacing={2}
          className="font-heading"
        />
      </div>

      {/* Masonry Grid */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Masonry
          items={masonryItems}
          columns="auto"
          columnWidth={260}
          gap={18}
          radius={16}
          animateFrom="bottom"
          stagger={0.04}
          hoverEffect="zoom"
          captions="hover"
          lightbox={false}
          revealOnScroll={true}
          onItemClick={handleItemClick}
        />
      </div>

      {/* ReflectiveCard Detail Modal */}
      <BikeDetailModal
        bike={selectedBike}
        onClose={() => setSelectedBike(null)}
      />
    </section>
  );
}
