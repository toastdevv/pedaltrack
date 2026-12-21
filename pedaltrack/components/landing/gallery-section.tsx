"use client";

import { useEffect, useMemo, useState } from "react";
import CurvedLoop from "@/components/CurvedLoop";
import Masonry, { type MasonryItem } from "@/components/Masonry";
import { useTheme } from "@/components/theme-provider";
import { BikeDetailModal } from "@/components/landing/bike-detail-modal";
import { formatRateShort } from "@/lib/format";
import type { ModelCatalogItem, ModelsApiResponse } from "@/lib/types";

export function GallerySection() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [bikes, setBikes] = useState<ModelCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBike, setSelectedBike] = useState<ModelCatalogItem | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/models?gallery=true", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load gallery");
        return res.json();
      })
      .then((data: ModelsApiResponse) => {
        if (!active) return;
        setBikes(data.models.slice(0, 8));
      })
      .catch(() => {
        if (active) setError("Could not load bike gallery right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const masonryItems: MasonryItem[] = useMemo(
    () =>
      bikes.map((bike) => ({
        id: String(bike.modId),
        img: bike.image,
        width: 600,
        height: bike.masonryHeight,
        title: `${bike.brand} ${bike.name}`,
        description: `${bike.category} • ${formatRateShort(
          bike.hourlyRateMin,
          bike.hourlyRateMax
        )}`,
        alt: `${bike.brand} ${bike.name} — ${bike.category} bike`,
      })),
    [bikes]
  );

  const handleItemClick = (item: MasonryItem) => {
    const match = bikes.find((b) => String(b.modId) === String(item.id));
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
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-border/60 bg-muted/60"
              />
            ))}
          </div>
        ) : error ? (
          <p className="rounded-2xl border border-border bg-card/70 px-5 py-10 text-center text-sm text-muted-foreground">
            {error}
          </p>
        ) : (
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
        )}
      </div>

      {/* ReflectiveCard Detail Modal */}
      <BikeDetailModal
        bike={selectedBike}
        onClose={() => setSelectedBike(null)}
      />
    </section>
  );
}
