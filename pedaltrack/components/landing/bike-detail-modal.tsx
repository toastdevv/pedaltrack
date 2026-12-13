"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Scales,
  SlidersHorizontal,
  Sparkle,
  Wrench,
  X,
} from "@phosphor-icons/react";
import ReflectiveCard from "@/components/ReflectiveCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import type { BikeModelShowcase } from "@/lib/placeholder-bikes";

interface BikeDetailModalProps {
  bike: BikeModelShowcase | null;
  onClose: () => void;
}

export function BikeDetailModal({ bike, onClose }: BikeDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (bike && !dialog.open) {
      dialog.showModal();
    } else if (!bike && dialog.open) {
      dialog.close();
    }
  }, [bike]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Safari / fallback for closedby="any" light dismiss
    let cleanupBackdrop: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupBackdrop = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupBackdrop?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={bike ? "bike-modal-title" : undefined}
      aria-label={bike ? undefined : "Bike details"}
      closedby="any"
      className="m-auto max-h-[92dvh] w-fit max-w-[94vw] overflow-visible border-0 bg-transparent p-0 backdrop:bg-black/65 backdrop:backdrop-blur-md focus:outline-none"
    >
      {bike && (
        <div className="relative flex items-center justify-center p-2">
          <ReflectiveCard
            noPadding={true}
            webcam={false}
            enableTilt={true}
            tiltStrength={8}
            theme={isDark ? "dark" : "light"}
            tint="#31FF65"
            metalness={0.55}
            roughness={0.35}
            glare={0.45}
            shine={0.55}
            bevel={0.45}
            radius={22}
            width="min(90vw, 430px)"
            height="min(86dvh, 620px)"
          >
            <div className="flex h-full w-full flex-col overflow-hidden rounded-[21px]">
              {/* Top Half (50%): Bike Photo */}
              <div className="relative h-1/2 w-full overflow-hidden">
                <Image
                  src={bike.image}
                  alt={bike.name}
                  fill
                  sizes="430px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/25" />

                <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge className="border border-white/20 bg-black/55 text-white backdrop-blur-md">
                      {bike.category}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="border border-white/20 bg-white/15 text-white backdrop-blur-md"
                    >
                      <span
                        className={
                          bike.condition === "Good"
                            ? "size-1.5 rounded-full bg-[#31FF65]"
                            : "size-1.5 rounded-full bg-amber-400"
                        }
                      />
                      {bike.condition}
                    </Badge>
                  </div>

                  <button
                    type="button"
                    autoFocus
                    onClick={() => dialogRef.current?.close()}
                    aria-label="Close bike preview"
                    className="grid size-8 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <X weight="bold" className="size-4" />
                  </button>
                </div>

                <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between text-white">
                  <span className="text-xs font-medium tracking-wide uppercase opacity-80">
                    {bike.brand}
                  </span>
                  <span className="rounded-full bg-[#31FF65] px-2.5 py-0.5 font-heading text-xs font-bold text-[#06140c] shadow-sm">
                    {bike.hourlyRateMad} MAD / hr
                  </span>
                </div>
              </div>

              {/* Bottom Half (50%): Bike Details */}
              <div className="flex h-1/2 flex-col justify-between gap-3 bg-card/85 p-5 text-card-foreground backdrop-blur-md">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h1
                      id="bike-modal-title"
                      className="font-heading text-xl font-bold leading-tight tracking-tight text-foreground"
                    >
                      {bike.name}
                    </h1>
                    <span className="shrink-0 text-xs font-semibold text-primary-deep dark:text-primary">
                      {bike.availableCount} ready
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {bike.tagline}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="tactile-surface flex items-center gap-2 rounded-lg bg-background/70 px-2.5 py-1.5">
                    <Wrench weight="duotone" className="size-3.5 shrink-0 text-primary-deep dark:text-primary" />
                    <span className="truncate font-medium">{bike.specs.frame}</span>
                  </div>
                  <div className="tactile-surface flex items-center gap-2 rounded-lg bg-background/70 px-2.5 py-1.5">
                    <SlidersHorizontal weight="duotone" className="size-3.5 shrink-0 text-primary-deep dark:text-primary" />
                    <span className="truncate font-medium">{bike.specs.gears}</span>
                  </div>
                  <div className="tactile-surface flex items-center gap-2 rounded-lg bg-background/70 px-2.5 py-1.5">
                    <Scales weight="duotone" className="size-3.5 shrink-0 text-primary-deep dark:text-primary" />
                    <span className="truncate font-medium">{bike.specs.weight}</span>
                  </div>
                  <div className="tactile-surface flex items-center gap-2 rounded-lg bg-background/70 px-2.5 py-1.5">
                    <Sparkle weight="duotone" className="size-3.5 shrink-0 text-primary-deep dark:text-primary" />
                    <span className="truncate font-medium">{bike.specs.highlight}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin weight="duotone" className="size-3.5 shrink-0 text-primary-deep dark:text-primary" />
                    <span className="truncate">{bike.stations.join(" • ")}</span>
                  </div>

                  <Link href={`/models?model=${bike.id}`} prefetch={false} onClick={() => dialogRef.current?.close()}>
                    <Button size="sm" className="h-8 gap-1.5 rounded-xl px-3.5 font-semibold">
                      <span>Rent this bike</span>
                      <ArrowRight weight="bold" className="size-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </ReflectiveCard>
        </div>
      )}
    </dialog>
  );
}
