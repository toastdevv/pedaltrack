"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowCounterClockwise,
  Bicycle,
  MagnifyingGlass,
  MapPin,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ModelReservationModal } from "@/components/models/model-reservation-modal";
import { ReservationSuccessModal } from "@/components/models/reservation-success-modal";
import { ReservationLookupModal } from "@/components/site/reservation-lookup-modal";
import { formatRateShort } from "@/lib/format";
import type {
  CreateReservationResponse,
  ModelCatalogItem,
  ModelsApiResponse,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface ModelsCatalogClientProps {
  bannerImage: string;
}

export function ModelsCatalogClient({ bannerImage }: ModelsCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Filter options loaded from DB
  const [categories, setCategories] = useState<
    Array<{ catId: number; catName: string }>
  >([]);
  const [stations, setStations] = useState<
    Array<{ siteId: number; siteName: string; siteAddress: string }>
  >([]);
  const [rateBounds, setRateBounds] = useState<{ min: number; max: number }>({
    min: 0,
    max: 100,
  });

  // Active filters
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [rateRange, setRateRange] = useState<[number, number] | null>(null);

  // Catalog data
  const [models, setModels] = useState<ModelCatalogItem[]>([]);
  const [allModelsCache, setAllModelsCache] = useState<ModelCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Success & lookup modal state
  const [successReservation, setSuccessReservation] =
    useState<CreateReservationResponse | null>(null);
  const [lookupPrefill, setLookupPrefill] = useState<{
    open: boolean;
    rentId: string;
    phone: string;
  }>({ open: false, rentId: "", phone: "" });

  const didLoadBoundsRef = useRef(false);

  // Keep a full copy for instant modal opening from ?model=X even when filtered
  const fetchAllModels = useCallback(async () => {
    try {
      const res = await fetch("/api/models", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as ModelsApiResponse;
      setAllModelsCache(data.models);
      setCategories(data.categories);
      setStations(data.stations);
      if (!didLoadBoundsRef.current) {
        didLoadBoundsRef.current = true;
        setRateBounds(data.rateBounds);
        setRateRange([data.rateBounds.min, data.rateBounds.max]);
      }
    } catch {
      // Handled by main fetch
    }
  }, []);

  const fetchFilteredModels = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const params = new URLSearchParams();
      if (selectedCategory) params.set("category", selectedCategory);
      if (searchText.trim()) params.set("model", searchText.trim());
      if (selectedSite) params.set("site", selectedSite);
      if (rateRange) {
        if (rateRange[0] > rateBounds.min) {
          params.set("minRate", String(rateRange[0]));
        }
        if (rateRange[1] < rateBounds.max) {
          params.set("maxRate", String(rateRange[1]));
        }
      }

      const qs = params.toString();
      const res = await fetch(`/api/models${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch models");
      const data = (await res.json()) as ModelsApiResponse;
      setModels(data.models);
      if (!qs) {
        setAllModelsCache(data.models);
      }
      setCategories(data.categories);
      setStations(data.stations);
      if (!didLoadBoundsRef.current) {
        didLoadBoundsRef.current = true;
        setRateBounds(data.rateBounds);
        setRateRange([data.rateBounds.min, data.rateBounds.max]);
      }
    } catch {
      if (!silent) {
        setError("Could not load bicycle models right now. Please try again.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [selectedCategory, searchText, selectedSite, rateRange, rateBounds]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchFilteredModels();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchFilteredModels]);

  // URL-synced modal state (?model=<mod_id>&site=<site_id>)
  const modelParam = searchParams.get("model");
  const siteParam = searchParams.get("site");
  const activeModelId = modelParam ? Number(modelParam) : NaN;
  const preferredSiteId = siteParam ? Number(siteParam) : NaN;

  const activeModel = useMemo(() => {
    if (!Number.isInteger(activeModelId) || activeModelId <= 0) return null;
    return (
      allModelsCache.find((m) => m.modId === activeModelId) ??
      models.find((m) => m.modId === activeModelId) ??
      null
    );
  }, [activeModelId, allModelsCache, models]);

  // Ensure full cache is loaded if user deep-linked directly to /models?model=X
  useEffect(() => {
    if (
      !Number.isInteger(activeModelId) ||
      activeModelId <= 0 ||
      allModelsCache.length > 0
    ) {
      return;
    }
    let active = true;
    fetch("/api/models", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ModelsApiResponse | null) => {
        if (!active || !data) return;
        setAllModelsCache(data.models);
        setCategories(data.categories);
        setStations(data.stations);
        if (!didLoadBoundsRef.current) {
          didLoadBoundsRef.current = true;
          setRateBounds(data.rateBounds);
          setRateRange([data.rateBounds.min, data.rateBounds.max]);
        }
      })
      .catch(() => {
        // Handled by main fetch
      });
    return () => {
      active = false;
    };
  }, [activeModelId, allModelsCache.length]);

  const openModelModal = (modId: number) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set("model", String(modId));
    if (selectedSite) {
      next.set("site", selectedSite);
    }
    router.replace(`/models?${next.toString()}`, { scroll: false });
  };

  const closeModelModal = useCallback(() => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("model");
    next.delete("site");
    const qs = next.toString();
    router.replace(`/models${qs ? `?${qs}` : ""}`, { scroll: false });
  }, [router, searchParams]);

  const handleResetFilters = () => {
    setSearchText("");
    setSelectedCategory("");
    setSelectedSite("");
    setRateRange([rateBounds.min, rateBounds.max]);
  };

  const hasActiveFilters = Boolean(
    searchText.trim() ||
      selectedCategory ||
      selectedSite ||
      (rateRange &&
        (rateRange[0] > rateBounds.min || rateRange[1] < rateBounds.max))
  );

  const handleReservationCreated = (created: CreateReservationResponse) => {
    setSuccessReservation(created);
    void fetchFilteredModels(true);
    void fetchAllModels();
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Top Hero Banner */}
      <section className="relative h-64 w-full overflow-hidden sm:h-72 lg:h-80">
        <Image
          src={bannerImage}
          alt="PedalTrack bicycle fleet"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-black/30" />

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Models
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/80 sm:text-base">
            Browse every bicycle model across our fleet, compare station
            availability, and reserve in minutes.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="relative z-20 mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="tactile-card rounded-2xl bg-card/95 p-4 backdrop-blur-xl sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:items-end">
            {/* Model Search */}
            <div className="space-y-1.5 lg:col-span-3">
              <Label htmlFor="filter-model" className="text-xs font-semibold">
                Model
              </Label>
              <div className="relative">
                <MagnifyingGlass
                  weight="bold"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="filter-model"
                  type="search"
                  placeholder="Search brand or model..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="h-9 rounded-xl bg-background/70 pl-9 text-sm"
                />
              </div>
            </div>

            {/* Category Select */}
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="filter-category" className="text-xs font-semibold">
                Category
              </Label>
              <select
                id="filter-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-xl border border-input bg-background/70 px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">All categories</option>
                {categories.map((cat) => (
                  <option key={cat.catId} value={cat.catId}>
                    {cat.catName}
                  </option>
                ))}
              </select>
            </div>

            {/* Station ("Pickup site") Select */}
            <div className="space-y-1.5 lg:col-span-3">
              <Label htmlFor="filter-site" className="text-xs font-semibold">
                Pickup Site
              </Label>
              <select
                id="filter-site"
                value={selectedSite}
                onChange={(e) => setSelectedSite(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-xl border border-input bg-background/70 px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">All pickup sites</option>
                {stations.map((site) => (
                  <option key={site.siteId} value={site.siteId}>
                    {site.siteName}
                  </option>
                ))}
              </select>
            </div>

            {/* Hourly Rate Double Slider */}
            <div className="space-y-2.5 lg:col-span-3">
              <div className="flex items-center justify-between text-xs">
                <Label className="font-semibold">Hourly Rate</Label>
                <span className="font-heading font-semibold text-primary-deep dark:text-primary">
                  {rateRange
                    ? `${rateRange[0]} – ${rateRange[1]} MAD/h`
                    : `${rateBounds.min} – ${rateBounds.max} MAD/h`}
                </span>
              </div>
              <div className="px-1 py-1">
                <Slider
                  min={rateBounds.min}
                  max={Math.max(rateBounds.max, rateBounds.min + 1)}
                  step={1}
                  value={rateRange ?? [rateBounds.min, rateBounds.max]}
                  onValueChange={(value) => {
                    if (Array.isArray(value) && value.length === 2) {
                      setRateRange([value[0], value[1]]);
                    }
                  }}
                  aria-label="Hourly rate range"
                />
              </div>
            </div>

            {/* Reset button */}
            <div className="lg:col-span-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasActiveFilters}
                onClick={handleResetFilters}
                className="h-9 w-full gap-1.5 rounded-xl text-xs font-medium"
              >
                <ArrowCounterClockwise weight="bold" className="size-3.5" />
                <span>Reset</span>
              </Button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
            <span>
              Showing{" "}
              <strong className="font-semibold text-foreground">
                {models.length}
              </strong>{" "}
              {models.length === 1 ? "model" : "models"}
            </span>
            <span>Click any bike card for specs & reservation</span>
          </div>
        </div>
      </section>

      {/* Homogeneous Models Grid */}
      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-border/60 bg-muted/60"
              />
            ))}
          </div>
        ) : error ? (
          <div className="tactile-card rounded-2xl p-10 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              type="button"
              onClick={() => void fetchFilteredModels()}
              className="mt-4 rounded-xl"
            >
              Retry
            </Button>
          </div>
        ) : models.length === 0 ? (
          <div className="tactile-card flex flex-col items-center rounded-2xl p-12 text-center">
            <Bicycle
              weight="duotone"
              className="mb-3 size-12 text-muted-foreground/70"
            />
            <h2 className="font-heading text-lg font-bold text-foreground">
              No models match your filters
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try widening your hourly rate range or clearing the station filter.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={handleResetFilters}
              className="mt-4 rounded-xl"
            >
              Reset all filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((bike) => {
              const hasRepair = bike.bikes.some((u) => u.underRepair);
              const unavailableLabel =
                bike.availableCount === 0
                  ? hasRepair
                    ? "Under Repair"
                    : "Damaged"
                  : null;

              return (
                <button
                  key={bike.modId}
                  type="button"
                  onClick={() => openModelModal(bike.modId)}
                  className="group cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="h-full gap-0 rounded-2xl py-0 transition-all duration-300 group-hover:-translate-y-1">
                    {/* Uniform Aspect Photo */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-muted">
                      <Image
                        src={bike.image}
                        alt={`${bike.brand} ${bike.name}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={cn(
                          "object-cover transition-transform duration-500 group-hover:scale-105",
                          bike.availableCount === 0 && "grayscale-[35%]"
                        )}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15" />

                      <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                        <Badge className="border border-white/20 bg-black/55 text-white backdrop-blur-md">
                          {bike.category}
                        </Badge>
                        {unavailableLabel ? (
                          <Badge className="border border-red-400/40 bg-red-600/85 text-white backdrop-blur-md">
                            {unavailableLabel}
                          </Badge>
                        ) : (
                          <Badge className="border border-white/20 bg-black/55 text-[#75FF98] backdrop-blur-md">
                            <span className="size-1.5 rounded-full bg-[#31FF65]" />
                            {bike.availableCount} ready
                          </Badge>
                        )}
                      </div>

                      <div className="absolute right-3 bottom-3">
                        <span className="rounded-full bg-[#31FF65] px-2.5 py-0.5 font-heading text-xs font-bold text-[#06140c] shadow-sm">
                          {formatRateShort(
                            bike.hourlyRateMin,
                            bike.hourlyRateMax
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Homogeneous Card Body */}
                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div>
                        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                          {bike.brand}
                        </p>
                        <h2 className="mt-0.5 truncate font-heading text-lg font-bold text-foreground">
                          {bike.name}
                        </h2>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {bike.tagline}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                        <MapPin
                          weight="duotone"
                          className="size-3.5 shrink-0 text-primary-deep dark:text-primary"
                        />
                        <span className="truncate">
                          {bike.stations.length > 0
                            ? bike.stations.join(" • ")
                            : "No stations assigned"}
                        </span>
                      </div>
                    </div>
                  </Card>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2-Phase Slide Reservation Modal */}
      <ModelReservationModal
        model={activeModel}
        preferredSiteId={
          Number.isInteger(preferredSiteId) && preferredSiteId > 0
            ? preferredSiteId
            : null
        }
        onClose={closeModelModal}
        onReservationCreated={handleReservationCreated}
      />

      {/* Hooray! Confirmation Modal */}
      <ReservationSuccessModal
        reservation={successReservation}
        onClose={() => setSuccessReservation(null)}
        onManageReservation={(rentId, phone) => {
          setLookupPrefill({
            open: true,
            rentId: String(rentId),
            phone,
          });
        }}
      />

      {/* Optional Prefilled Reservation Lookup Modal */}
      <ReservationLookupModal
        open={lookupPrefill.open}
        initialRentId={lookupPrefill.rentId}
        initialPhone={lookupPrefill.phone}
        onClose={() => setLookupPrefill((prev) => ({ ...prev, open: false }))}
        onReservationChanged={() => {
          void fetchFilteredModels(true);
          void fetchAllModels();
        }}
      />
    </div>
  );
}
