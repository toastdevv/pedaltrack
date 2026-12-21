"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bicycle,
  CheckCircle,
  MapPin,
  X,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { attachDialogLightDismiss, formatMad } from "@/lib/format";
import type { StationBikeItem, StationItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StationDetailModalProps {
  station: StationItem | null;
  onClose: () => void;
}

function getBikeBadge(bike: StationBikeItem) {
  if (bike.underRepair) {
    return {
      label: "Under Repair",
      className:
        "border-red-500/35 bg-red-500/15 text-red-700 dark:text-red-300",
      dotClass: "bg-red-500",
    };
  }
  if (bike.condition === "damaged") {
    return {
      label: "Damaged",
      className: "border-destructive/35 bg-destructive/15 text-destructive",
      dotClass: "bg-destructive",
    };
  }
  if (bike.condition === "scuffed") {
    return {
      label: "Scuffed",
      className:
        "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300",
      dotClass: "bg-amber-500",
    };
  }
  return {
    label: "Good",
    className:
      "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
  };
}

export function StationDetailModal({
  station,
  onClose,
}: StationDetailModalProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const navigatingRef = useRef(false);
  const [selectedBikeId, setSelectedBikeId] = useState<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (station && !dialog.open) {
      navigatingRef.current = false;
      dialog.showModal();
    } else if (!station && dialog.open) {
      dialog.close();
    }
  }, [station]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setSelectedBikeId(null);
      if (navigatingRef.current) {
        navigatingRef.current = false;
        return;
      }
      onClose();
    };

    dialog.addEventListener("close", handleClose);
    const cleanupBackdrop = attachDialogLightDismiss(dialog);

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupBackdrop();
    };
  }, [onClose]);

  const selectedBike = station?.bikes.find(
    (b) => b.bikeId === selectedBikeId && b.rentable
  );

  const handleRentSelected = () => {
    if (!station || !selectedBike) return;
    navigatingRef.current = true;
    dialogRef.current?.close();
    router.push(`/models?model=${selectedBike.modelId}&site=${station.siteId}`);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={station ? "station-modal-title" : undefined}
      closedby="any"
      className="m-auto max-h-[90dvh] w-[min(94vw,760px)] overflow-hidden rounded-2xl border-0 bg-transparent p-0 backdrop:bg-black/65 backdrop:backdrop-blur-md focus:outline-none"
    >
      {station && (
        <div className="tactile-card flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl bg-card text-card-foreground">
          {/* Station Photo Header */}
          <div className="relative h-44 w-full shrink-0 overflow-hidden sm:h-52">
            <Image
              src={station.image}
              alt={station.name}
              fill
              sizes="(max-width: 768px) 94vw, 760px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close station details"
              className="absolute top-3.5 right-3.5 grid size-8 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X weight="bold" className="size-4" />
            </button>

            <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-3 text-white">
              <div>
                <h2
                  id="station-modal-title"
                  className="font-heading text-2xl font-bold leading-tight sm:text-3xl"
                >
                  {station.name}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85 sm:text-sm">
                  <MapPin weight="duotone" className="size-4 text-[#31FF65]" />
                  <span>{station.address}</span>
                </p>
              </div>
              <Badge className="border border-white/20 bg-black/55 px-3 py-1 text-white backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-[#31FF65]" />
                {station.availableCount} available • {station.totalCount} /{" "}
                {station.maxCapacity} bikes
              </Badge>
            </div>
          </div>

          {/* Bike List Body */}
          <div className="flex-1 overflow-y-auto p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Bikes at this station ({station.bikes.length})
              </p>
              <p className="text-xs text-muted-foreground">
                Select an available bike to continue
              </p>
            </div>

            {station.bikes.length === 0 ? (
              <div className="tactile-surface flex flex-col items-center rounded-xl bg-background/60 p-8 text-center">
                <Bicycle
                  weight="duotone"
                  className="mb-2 size-10 text-muted-foreground/70"
                />
                <p className="text-sm font-medium text-foreground">
                  No bikes currently docked at this station
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {station.bikes.map((bike) => {
                  const badge = getBikeBadge(bike);
                  const isSelected = selectedBike?.bikeId === bike.bikeId;
                  return (
                    <button
                      key={bike.bikeId}
                      type="button"
                      disabled={!bike.rentable}
                      onClick={() => setSelectedBikeId(bike.bikeId)}
                      className={cn(
                        "tactile-surface flex items-center gap-3 rounded-xl bg-background/60 p-2.5 text-left transition-all",
                        bike.rentable
                          ? "cursor-pointer hover:-translate-y-0.5 hover:border-primary/60"
                          : "cursor-not-allowed opacity-60",
                        isSelected &&
                          "border-primary bg-primary/10 ring-2 ring-primary/45"
                      )}
                    >
                      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image
                          src={bike.image}
                          alt={`${bike.brand} ${bike.modelName}`}
                          fill
                          sizes="96px"
                          className={cn(
                            "object-cover",
                            !bike.rentable && "grayscale-[45%]"
                          )}
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                            {bike.category} • #{bike.bikeId}
                          </span>
                          {isSelected && (
                            <CheckCircle
                              weight="fill"
                              className="size-4 shrink-0 text-primary-deep dark:text-primary"
                            />
                          )}
                        </div>
                        <p className="truncate font-heading text-sm font-bold text-foreground">
                          {bike.brand} {bike.modelName}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-primary-deep dark:text-primary">
                            {formatMad(bike.hourlyRate)}/hr
                          </span>
                          <Badge className={`border text-[10px] ${badge.className}`}>
                            <span
                              className={`size-1.5 rounded-full ${badge.dotClass}`}
                            />
                            {badge.label}
                          </Badge>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sticky Bottom CTA */}
          <div className="flex flex-col items-stretch justify-between gap-3 border-t border-border/70 bg-background/80 px-5 py-4 backdrop-blur-md sm:flex-row sm:items-center">
            <div className="text-xs text-muted-foreground">
              {selectedBike ? (
                <span>
                  Selected:{" "}
                  <strong className="font-semibold text-foreground">
                    {selectedBike.brand} {selectedBike.modelName} (#
                    {selectedBike.bikeId})
                  </strong>
                </span>
              ) : (
                <span>Click any available bike above to light up booking.</span>
              )}
            </div>

            <Button
              type="button"
              disabled={!selectedBike}
              onClick={handleRentSelected}
              className={cn(
                "h-10 gap-2 rounded-xl px-5 font-semibold transition-all",
                selectedBike && "shadow-[0_0_24px_-4px_rgba(49,255,101,0.75)]"
              )}
            >
              <span>Rent this bike</span>
              <ArrowRight weight="bold" className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
