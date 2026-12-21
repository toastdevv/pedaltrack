"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  CreditCard,
  MapPin,
  Scales,
  SlidersHorizontal,
  Sparkle,
  Storefront,
  WarningCircle,
  Wrench,
  X,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  attachDialogLightDismiss,
  formatMad,
  formatRateRange,
  formatShortDate,
  getDefaultBookingWindow,
} from "@/lib/format";
import type {
  BikeUnit,
  CreateReservationResponse,
  ModelCatalogItem,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface ModelReservationModalProps {
  model: ModelCatalogItem | null;
  preferredSiteId?: number | null;
  onClose: () => void;
  onReservationCreated: (result: CreateReservationResponse) => void;
}

type ModalStep = 0 | 1 | 2; // 0 = Info Sheet, 1 = Reservation Details, 2 = Customer Details

function getUnitStatusBadge(unit: BikeUnit) {
  if (unit.underRepair) {
    return {
      label: "Under Repair",
      className:
        "border-red-500/35 bg-red-500/15 text-red-700 dark:text-red-300",
      dotClass: "bg-red-500",
    };
  }
  if (unit.condition === "damaged") {
    return {
      label: "Damaged",
      className:
        "border-destructive/35 bg-destructive/15 text-destructive",
      dotClass: "bg-destructive",
    };
  }
  if (unit.condition === "scuffed") {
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

export function ModelReservationModal({
  model,
  preferredSiteId = null,
  onClose,
  onReservationCreated,
}: ModelReservationModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (model && !dialog.open) {
      dialog.showModal();
    } else if (!model && dialog.open) {
      dialog.close();
    }
  }, [model]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);
    const cleanupBackdrop = attachDialogLightDismiss(dialog);

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupBackdrop();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={model ? "model-modal-title" : undefined}
      closedby="any"
      className="m-auto max-h-[90dvh] w-[min(94vw,920px)] overflow-hidden rounded-2xl border-0 bg-transparent p-0 backdrop:bg-black/65 backdrop:backdrop-blur-md focus:outline-none"
    >
      {model && (
        <ModelReservationModalContent
          key={`${model.modId}-${preferredSiteId ?? "any"}`}
          model={model}
          preferredSiteId={preferredSiteId}
          onClose={() => dialogRef.current?.close()}
          onReservationCreated={onReservationCreated}
        />
      )}
    </dialog>
  );
}

interface ModelReservationModalContentProps {
  model: ModelCatalogItem;
  preferredSiteId: number | null;
  onClose: () => void;
  onReservationCreated: (result: CreateReservationResponse) => void;
}

function ModelReservationModalContent({
  model,
  preferredSiteId,
  onClose,
  onReservationCreated,
}: ModelReservationModalContentProps) {
  const [step, setStep] = useState<ModalStep>(0);

  const [selectedBikeId, setSelectedBikeId] = useState<number | null>(() => {
    const preferred =
      preferredSiteId != null
        ? model.bikes.find((b) => b.siteId === preferredSiteId && b.rentable)
        : undefined;
    const firstRentable = model.bikes.find((b) => b.rentable);
    return preferred?.bikeId ?? firstRentable?.bikeId ?? null;
  });

  const [rentPickup, setRentPickup] = useState(
    () => getDefaultBookingWindow().pickup
  );
  const [rentReturn, setRentReturn] = useState(
    () => getDefaultBookingWindow().ret
  );

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [payNow, setPayNow] = useState(false);

  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedUnit = useMemo(
    () => model.bikes.find((b) => b.bikeId === selectedBikeId) ?? null,
    [model, selectedBikeId]
  );

  const bookingCalculation = useMemo(() => {
    if (!selectedUnit || !rentPickup || !rentReturn) return null;
    const pickupDate = new Date(rentPickup);
    const returnDate = new Date(rentReturn);
    if (
      Number.isNaN(pickupDate.getTime()) ||
      Number.isNaN(returnDate.getTime())
    ) {
      return null;
    }
    const diffMs = returnDate.getTime() - pickupDate.getTime();
    const hours = Math.round((diffMs / 3_600_000) * 100) / 100;
    const total =
      hours > 0 ? Math.round(hours * selectedUnit.hourlyRate * 100) / 100 : 0;
    return { pickupDate, returnDate, hours, total };
  }, [selectedUnit, rentPickup, rentReturn]);

  const handleProceedToCustomer = () => {
    setStep1Error(null);
    if (!selectedUnit || !selectedUnit.rentable) {
      setStep1Error("Please select an available bike unit and station.");
      return;
    }
    if (!bookingCalculation) {
      setStep1Error("Please enter valid pickup and return dates.");
      return;
    }
    if (bookingCalculation.pickupDate.getTime() < Date.now() - 5 * 60 * 1000) {
      setStep1Error("Pickup time cannot be in the past.");
      return;
    }
    if (bookingCalculation.hours < 1) {
      setStep1Error("Minimum rental duration is 1 hour (Business Rule 8).");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnit) return;
    setSubmitError(null);

    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setSubmitError("Please complete all customer detail fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bikeId: selectedUnit.bikeId,
          rentPickup,
          rentReturn,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          payNow,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmitError(data.error ?? "Unable to complete reservation.");
        return;
      }

      const created = data as CreateReservationResponse;
      onClose();
      onReservationCreated(created);
    } catch {
      setSubmitError("Network error while submitting reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="tactile-card relative flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl bg-card text-card-foreground md:h-[min(86dvh,640px)] md:flex-row">
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close model details"
        className="absolute top-3.5 right-3.5 z-30 grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-card/85 text-foreground shadow-sm backdrop-blur-md transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X weight="bold" className="size-4" />
      </button>

          {/* Left Half (50%): Persistent Stationary Photo */}
          <div className="relative h-56 w-full shrink-0 overflow-hidden md:h-full md:w-1/2">
            <Image
              src={model.image}
              alt={`${model.brand} ${model.name}`}
              fill
              sizes="(max-width: 768px) 94vw, 460px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25" />

            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <Badge className="border border-white/20 bg-black/55 text-white backdrop-blur-md">
                {model.category}
              </Badge>
              <Badge
                variant="secondary"
                className="border border-white/20 bg-white/15 text-white backdrop-blur-md"
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    model.availableCount > 0 ? "bg-[#31FF65]" : "bg-red-400"
                  )}
                />
                {model.availableCount > 0
                  ? `${model.availableCount} of ${model.totalCount} ready`
                  : "Unavailable"}
              </Badge>
            </div>

            <div className="absolute right-5 bottom-4 left-5 text-white">
              <p className="text-xs font-medium tracking-wider uppercase opacity-80">
                {model.brand}
              </p>
              <h2
                id="model-modal-title"
                className="font-heading text-2xl font-bold leading-tight sm:text-3xl"
              >
                {model.name}
              </h2>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full bg-[#31FF65] px-3 py-0.5 font-heading text-xs font-bold text-[#06140c]">
                  {formatRateRange(model.hourlyRateMin, model.hourlyRateMax)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Half (50%): Nested Two-Level Horizontal Sliding Track */}
          <div className="relative flex-1 overflow-hidden md:h-full md:w-1/2">
            <div
              className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${step === 0 ? "0%" : "-100%"})` }}
            >
              {/* PANEL 0: Information Sheet */}
              <div
                aria-hidden={step !== 0}
                className="flex h-full w-full shrink-0 flex-col overflow-y-auto p-5 pr-6 md:p-6"
              >
                <div className="pr-8">
                  <p className="text-[11px] font-semibold tracking-wider text-primary-deep uppercase dark:text-primary">
                    Model Specification
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {model.tagline}
                  </p>
                </div>

                {/* Spec Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="tactile-surface rounded-xl bg-background/60 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                      <Wrench
                        weight="duotone"
                        className="size-3.5 text-primary-deep dark:text-primary"
                      />
                      <span>Frame</span>
                    </div>
                    <p className="font-semibold text-foreground">
                      {model.specs.frame}
                    </p>
                  </div>
                  <div className="tactile-surface rounded-xl bg-background/60 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                      <SlidersHorizontal
                        weight="duotone"
                        className="size-3.5 text-primary-deep dark:text-primary"
                      />
                      <span>Drivetrain</span>
                    </div>
                    <p className="font-semibold text-foreground">
                      {model.specs.gears}
                    </p>
                  </div>
                  <div className="tactile-surface rounded-xl bg-background/60 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                      <Scales
                        weight="duotone"
                        className="size-3.5 text-primary-deep dark:text-primary"
                      />
                      <span>Weight</span>
                    </div>
                    <p className="font-semibold text-foreground">
                      {model.specs.weight}
                    </p>
                  </div>
                  <div className="tactile-surface rounded-xl bg-background/60 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                      <Sparkle
                        weight="duotone"
                        className="size-3.5 text-primary-deep dark:text-primary"
                      />
                      <span>Highlight</span>
                    </div>
                    <p className="font-semibold text-foreground">
                      {model.specs.highlight}
                    </p>
                  </div>
                </div>

                {/* Fleet Units & Pickup Stations */}
                <div className="mt-5 flex-1">
                  <p className="mb-2 text-xs font-semibold text-foreground">
                    Fleet Units & Pickup Stations ({model.totalCount})
                  </p>
                  <div className="space-y-2">
                    {model.bikes.map((unit) => {
                      const badge = getUnitStatusBadge(unit);
                      return (
                        <div
                          key={unit.bikeId}
                          className={cn(
                            "tactile-surface flex items-center justify-between gap-3 rounded-xl bg-background/60 px-3 py-2.5 text-xs",
                            !unit.rentable && "opacity-75"
                          )}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                              {unit.siteName}{" "}
                              <span className="font-normal text-muted-foreground">
                                • Unit #{unit.bikeId}
                              </span>
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {unit.siteAddress} • {formatMad(unit.hourlyRate)}/h
                            </p>
                          </div>
                          <Badge
                            className={`shrink-0 border ${badge.className}`}
                          >
                            <span
                              className={`size-1.5 rounded-full ${badge.dotClass}`}
                            />
                            {badge.label}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Rent CTA */}
                <div className="mt-5 border-t border-border/60 pt-4">
                  {model.availableCount === 0 && (
                    <p className="mb-2 flex items-center gap-1.5 text-xs text-destructive">
                      <WarningCircle weight="duotone" className="size-4 shrink-0" />
                      <span>
                        All units of this model are currently damaged or under
                        maintenance and cannot be rented.
                      </span>
                    </p>
                  )}
                  <Button
                    type="button"
                    disabled={model.availableCount === 0}
                    onClick={() => setStep(1)}
                    className="h-10 w-full gap-2 rounded-xl font-semibold"
                  >
                    <span>
                      {model.availableCount > 0 ? "Rent" : "Currently Unavailable"}
                    </span>
                    {model.availableCount > 0 && (
                      <ArrowRight weight="bold" className="size-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* OUTER PANEL 1: Reservation Flow (stationary header + inner sliding forms) */}
              <div
                aria-hidden={step === 0}
                className="flex h-full w-full shrink-0 flex-col overflow-hidden"
              >
                {/* Stationary Top Header & Progress Indicator */}
                <div className="shrink-0 px-5 pt-5 pb-3 md:px-6 md:pt-6">
                  <div className="flex items-center gap-2 pr-8">
                    <button
                      type="button"
                      onClick={() => setStep(step === 2 ? 1 : 0)}
                      aria-label={
                        step === 2
                          ? "Back to reservation details"
                          : "Back to bike specifications"
                      }
                      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-background/70 text-foreground transition-colors hover:bg-muted"
                    >
                      <ArrowLeft weight="bold" className="size-4" />
                    </button>
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-primary-deep uppercase dark:text-primary">
                        Step {step === 2 ? 2 : 1} of 2
                      </p>
                      <h3 className="font-heading text-lg font-bold leading-tight text-foreground">
                        {step === 2 ? "Customer Details" : "Reservation Details"}
                      </h3>
                    </div>
                  </div>

                  {/* Stationary Progress Bar */}
                  <div className="mt-3 flex gap-1.5">
                    <div className="h-1 flex-1 rounded-full bg-primary" />
                    <div
                      className={cn(
                        "h-1 flex-1 rounded-full transition-colors duration-300",
                        step === 2 ? "bg-primary" : "bg-muted"
                      )}
                    />
                  </div>
                </div>

                {/* Inner Form Sliding Track */}
                <div className="flex-1 overflow-hidden">
                  <div
                    className="flex h-full w-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transform: `translateX(${step === 2 ? "-100%" : "0%"})`,
                    }}
                  >
                    {/* INNER PANEL 0: Phase 1 — Reservation Details */}
                    <div
                      aria-hidden={step !== 1}
                      className="flex h-full w-full shrink-0 flex-col overflow-y-auto px-5 pt-1 pb-5 md:px-6 md:pb-6"
                    >
                      <div className="flex-1 space-y-4">
                  {/* Station / Unit Selector */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Choose Pickup Station & Bike Unit
                    </Label>
                    <div className="space-y-2">
                      {model.bikes.map((unit) => {
                        const badge = getUnitStatusBadge(unit);
                        const isSelected = selectedBikeId === unit.bikeId;
                        return (
                          <button
                            key={unit.bikeId}
                            type="button"
                            disabled={!unit.rentable}
                            onClick={() => {
                              setSelectedBikeId(unit.bikeId);
                              setStep1Error(null);
                            }}
                            className={cn(
                              "flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left text-xs transition-all",
                              unit.rentable
                                ? "cursor-pointer bg-background/60 hover:border-primary/60"
                                : "cursor-not-allowed bg-muted/40 opacity-60",
                              isSelected &&
                                "border-primary bg-primary/10 ring-2 ring-primary/35"
                            )}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                                <MapPin
                                  weight="duotone"
                                  className="size-3.5 shrink-0 text-primary-deep dark:text-primary"
                                />
                                <span className="truncate">{unit.siteName}</span>
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                Unit #{unit.bikeId} • {formatMad(unit.hourlyRate)}/hr
                              </p>
                              {unit.upcomingBookings.length > 0 && (
                                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                                  Booked:{" "}
                                  {unit.upcomingBookings
                                    .slice(0, 2)
                                    .map(
                                      (b) =>
                                        `${formatShortDate(b.rentPickup)} – ${formatShortDate(b.rentReturn)}`
                                    )
                                    .join(", ")}
                                </p>
                              )}
                            </div>

                            <Badge className={`shrink-0 border ${badge.className}`}>
                              <span
                                className={`size-1.5 rounded-full ${badge.dotClass}`}
                              />
                              {badge.label}
                            </Badge>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pickup & Return Date/Time */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="rent-pickup-input" className="text-xs">
                        Pickup Date & Time
                      </Label>
                      <Input
                        id="rent-pickup-input"
                        type="datetime-local"
                        value={rentPickup}
                        onChange={(e) => {
                          setRentPickup(e.target.value);
                          setStep1Error(null);
                        }}
                        className="h-9 rounded-xl bg-background/70 text-xs"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="rent-return-input" className="text-xs">
                        Return Date & Time
                      </Label>
                      <Input
                        id="rent-return-input"
                        type="datetime-local"
                        value={rentReturn}
                        onChange={(e) => {
                          setRentReturn(e.target.value);
                          setStep1Error(null);
                        }}
                        className="h-9 rounded-xl bg-background/70 text-xs"
                        required
                      />
                    </div>
                  </div>

                  {/* Live Estimate Pill */}
                  <div className="tactile-surface space-y-1.5 rounded-xl bg-background/60 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <CalendarBlank
                          weight="duotone"
                          className="size-3.5 text-primary-deep dark:text-primary"
                        />
                        <span>Estimated Total</span>
                      </span>
                      <span className="font-heading text-sm font-bold text-foreground">
                        {bookingCalculation && bookingCalculation.hours >= 1
                          ? `${bookingCalculation.hours} hr${
                              bookingCalculation.hours === 1 ? "" : "s"
                            } • ${formatMad(bookingCalculation.total)}`
                          : "Min. 1 hour"}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Return to the same pickup station{" "}
                      {selectedUnit ? `(${selectedUnit.siteName})` : ""} when your
                      ride ends.
                    </p>
                  </div>

                  {step1Error && (
                    <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                      <WarningCircle
                        weight="duotone"
                        className="mt-0.5 size-4 shrink-0"
                      />
                      <span>{step1Error}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 border-t border-border/60 pt-4">
                  <Button
                    type="button"
                    onClick={handleProceedToCustomer}
                    className="h-10 w-full gap-2 rounded-xl font-semibold"
                  >
                    <span>Continue to Customer Details</span>
                    <ArrowRight weight="bold" className="size-4" />
                  </Button>
                </div>
              </div>

                    {/* INNER PANEL 1: Phase 2 — Customer Details & Payment */}
                    <form
                      aria-hidden={step !== 2}
                      onSubmit={handleSubmit}
                      className="flex h-full w-full shrink-0 flex-col overflow-y-auto px-5 pt-1 pb-5 md:px-6 md:pb-6"
                    >
                      <div className="flex-1 space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="customer-name" className="text-xs">
                      Full Name
                    </Label>
                    <Input
                      id="customer-name"
                      type="text"
                      placeholder="e.g. Karim El Idrissi"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="h-9 rounded-xl bg-background/70 text-sm"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="customer-phone" className="text-xs">
                      Phone Number
                    </Label>
                    <Input
                      id="customer-phone"
                      type="tel"
                      placeholder="e.g. 0612345678"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="h-9 rounded-xl bg-background/70 text-sm"
                      required
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Returning customers are automatically matched by phone number.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="customer-address" className="text-xs">
                      Address / City
                    </Label>
                    <Input
                      id="customer-address"
                      type="text"
                      placeholder="e.g. Avenue Hassan II, Ifrane"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="h-9 rounded-xl bg-background/70 text-sm"
                      required
                    />
                  </div>

                  {/* Payment Choice */}
                  <div className="space-y-1.5 pt-1">
                    <Label className="text-xs font-semibold">Payment Option</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPayNow(false)}
                        className={cn(
                          "flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-2.5 text-left text-xs transition-all",
                          !payNow
                            ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                            : "bg-background/60 hover:border-border/80"
                        )}
                      >
                        <Storefront
                          weight="duotone"
                          className="size-4 text-primary-deep dark:text-primary"
                        />
                        <span className="font-semibold text-foreground">
                          Pay at Station
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Reserve now, pay later
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPayNow(true)}
                        className={cn(
                          "flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-2.5 text-left text-xs transition-all",
                          payNow
                            ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                            : "bg-background/60 hover:border-border/80"
                        )}
                      >
                        <CreditCard
                          weight="duotone"
                          className="size-4 text-primary-deep dark:text-primary"
                        />
                        <span className="font-semibold text-foreground">
                          Pay Now Online
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Settle full total today
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Compact Summary */}
                  {selectedUnit && bookingCalculation && (
                    <div className="tactile-surface rounded-xl bg-background/50 p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-muted-foreground">
                          {selectedUnit.siteName} (#{selectedUnit.bikeId})
                        </span>
                        <span className="shrink-0 font-heading text-sm font-bold text-foreground">
                          {formatMad(bookingCalculation.total)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {formatShortDate(rentPickup)} →{" "}
                        {formatShortDate(rentReturn)} ({bookingCalculation.hours}h)
                      </p>
                    </div>
                  )}

                  {submitError && (
                    <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                      <WarningCircle
                        weight="duotone"
                        className="mt-0.5 size-4 shrink-0"
                      />
                      <span>{submitError}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 border-t border-border/60 pt-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-10 w-full gap-2 rounded-xl font-semibold"
                  >
                    <CheckCircle weight="bold" className="size-4" />
                    <span>
                      {isSubmitting
                        ? "Confirming Reservation..."
                        : payNow && bookingCalculation
                          ? `Confirm & Pay ${formatMad(bookingCalculation.total)}`
                          : "Confirm Reservation"}
                    </span>
                  </Button>
                </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
  );
}
