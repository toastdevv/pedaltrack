"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Bicycle, MapPin } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StationDetailModal } from "@/components/stations/station-detail-modal";
import type { StationItem, StationsApiResponse } from "@/lib/types";

interface StationsDirectoryClientProps {
  bannerImage: string;
}

export function StationsDirectoryClient({
  bannerImage,
}: StationsDirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [stations, setStations] = useState<StationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stations", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch stations");
      const data = (await res.json()) as StationsApiResponse;
      setStations(data.stations);
    } catch {
      setError("Could not load pickup stations right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/stations", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch stations");
        return res.json();
      })
      .then((data: StationsApiResponse) => {
        if (active) setStations(data.stations);
      })
      .catch(() => {
        if (active) {
          setError("Could not load pickup stations right now. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stationParam = searchParams.get("station");
  const activeSiteId = stationParam ? Number(stationParam) : NaN;

  const activeStation = useMemo(() => {
    if (!Number.isInteger(activeSiteId) || activeSiteId <= 0) return null;
    return stations.find((s) => s.siteId === activeSiteId) ?? null;
  }, [activeSiteId, stations]);

  const openStationModal = (siteId: number) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set("station", String(siteId));
    router.replace(`/stations?${next.toString()}`, { scroll: false });
  };

  const closeStationModal = useCallback(() => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("station");
    const qs = next.toString();
    router.replace(`/stations${qs ? `?${qs}` : ""}`, { scroll: false });
  }, [router, searchParams]);

  return (
    <div className="min-h-screen pb-20">
      {/* Top Hero Banner */}
      <section className="relative h-64 w-full overflow-hidden sm:h-72 lg:h-80">
        <Image
          src={bannerImage}
          alt="PedalTrack bicycle pickup station"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-black/30" />

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Stations
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/80 sm:text-base">
            Explore our registered pickup sites, inspect docked bicycles, and
            jump straight into reserving your next ride.
          </p>
        </div>
      </section>

      {/* Stations Directory Grid */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-border/60 bg-muted/60"
              />
            ))}
          </div>
        ) : error ? (
          <div className="tactile-card rounded-2xl p-10 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              type="button"
              onClick={() => void fetchStations()}
              className="mt-4 rounded-xl"
            >
              Retry
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stations.map((station) => (
              <button
                key={station.siteId}
                type="button"
                onClick={() => openStationModal(station.siteId)}
                className="group cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full gap-0 rounded-2xl py-0 transition-all duration-300 group-hover:-translate-y-1">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-2xl bg-muted">
                    <Image
                      src={station.image}
                      alt={station.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15" />

                    <div className="absolute top-3 right-3">
                      <Badge className="border border-white/20 bg-black/55 text-[#75FF98] backdrop-blur-md">
                        <span className="size-1.5 rounded-full bg-[#31FF65]" />
                        {station.availableCount} available
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <h2 className="font-heading text-lg font-bold text-foreground">
                        {station.name}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin
                          weight="duotone"
                          className="size-3.5 shrink-0 text-primary-deep dark:text-primary"
                        />
                        <span className="truncate">{station.address}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Bicycle
                          weight="duotone"
                          className="size-4 text-primary-deep dark:text-primary"
                        />
                        <span>
                          {station.totalCount} / {station.maxCapacity} bikes
                        </span>
                      </span>
                      <span className="font-semibold text-primary-deep transition-transform group-hover:translate-x-0.5 dark:text-primary">
                        View bikes →
                      </span>
                    </div>
                  </div>
                </Card>
              </button>
            ))}
          </div>
        )}
      </section>

      <StationDetailModal station={activeStation} onClose={closeStationModal} />
    </div>
  );
}
