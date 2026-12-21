"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  CalendarBlank,
  CheckCircle,
  CreditCard,
  MagnifyingGlass,
  MapPin,
  Receipt,
  WarningCircle,
  X,
  XCircle,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  attachDialogLightDismiss,
  formatDateTime,
  formatMad,
} from "@/lib/format";
import type { RentStatusName, ReservationDetail } from "@/lib/types";

interface ReservationLookupModalProps {
  open: boolean;
  onClose: () => void;
  initialRentId?: string;
  initialPhone?: string;
  onReservationChanged?: () => void;
}

const STATUS_BADGE_STYLES: Record<RentStatusName, string> = {
  reserved:
    "border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-300",
  active:
    "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  completed:
    "border-zinc-500/30 bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
  cancelled:
    "border-destructive/30 bg-destructive/15 text-destructive",
};

export function ReservationLookupModal({
  open,
  onClose,
  initialRentId = "",
  initialPhone = "",
  onReservationChanged,
}: ReservationLookupModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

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
      aria-labelledby="lookup-modal-title"
      closedby="any"
      className="m-auto max-h-[90dvh] w-[min(94vw,540px)] overflow-hidden rounded-2xl border-0 bg-transparent p-0 backdrop:bg-black/60 backdrop:backdrop-blur-md focus:outline-none"
    >
      {open && (
        <ReservationLookupModalContent
          key={`${initialRentId}-${initialPhone}`}
          initialRentId={initialRentId}
          initialPhone={initialPhone}
          onClose={() => dialogRef.current?.close()}
          onReservationChanged={onReservationChanged}
        />
      )}
    </dialog>
  );
}

interface ReservationLookupModalContentProps {
  initialRentId: string;
  initialPhone: string;
  onClose: () => void;
  onReservationChanged?: () => void;
}

function parseReservationCode(raw: string): number | null {
  const cleaned = raw.trim().replace(/^#/, "").trim();
  if (!/^\d+$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function ReservationLookupModalContent({
  initialRentId,
  initialPhone,
  onClose,
  onReservationChanged,
}: ReservationLookupModalContentProps) {
  const [rentIdInput, setRentIdInput] = useState(initialRentId);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(
    Boolean(initialRentId && initialPhone)
  );

  const [reservation, setReservation] = useState<ReservationDetail | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [isPaying, setIsPaying] = useState(false);

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const performLookup = async (idValue: string, phoneValue: string) => {
    setLookupError(null);
    setActionError(null);
    setActionMessage(null);
    setShowPaymentForm(false);
    setConfirmCancel(false);

    const trimmedCode = idValue.trim();
    const trimmedPhone = phoneValue.trim();
    if (!trimmedCode || !trimmedPhone) {
      setLookupError("Please enter both your reservation code and phone number.");
      return;
    }

    const parsedId = parseReservationCode(trimmedCode);
    if (parsedId === null) {
      setLookupError(
        "Reservation code must be a positive number (e.g. 30 or #30)."
      );
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch("/api/reservations/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rentId: parsedId,
          phone: phoneValue.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setLookupError(data.error ?? "Reservation not found.");
        setReservation(null);
        return;
      }
      const detail = data as ReservationDetail;
      setReservation(detail);
      setPaymentAmount(detail.remainingAmount.toFixed(2));
    } catch {
      setLookupError("Network error while looking up reservation.");
    } finally {
      setIsSearching(false);
    }
  };

  // Auto-lookup when opened with prefilled values
  useEffect(() => {
    if (!initialRentId || !initialPhone) return;
    const parsedId = parseReservationCode(initialRentId);
    if (parsedId === null) return;
    let active = true;

    fetch("/api/reservations/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rentId: parsedId,
        phone: initialPhone.trim(),
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setLookupError(data.error ?? "Reservation not found.");
          return;
        }
        const detail = data as ReservationDetail;
        setReservation(detail);
        setPaymentAmount(detail.remainingAmount.toFixed(2));
      })
      .catch(() => {
        if (active) setLookupError("Network error while looking up reservation.");
      })
      .finally(() => {
        if (active) setIsSearching(false);
      });

    return () => {
      active = false;
    };
  }, [initialRentId, initialPhone]);

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLookup(rentIdInput, phoneInput);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservation) return;
    setActionError(null);
    setActionMessage(null);

    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setActionError("Please enter a valid payment amount greater than 0.");
      return;
    }

    setIsPaying(true);
    try {
      const response = await fetch(
        `/api/reservations/${reservation.rentId}/payments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: phoneInput.trim(),
            amount,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        setActionError(data.error ?? "Unable to process payment.");
        return;
      }

      setShowPaymentForm(false);
      await performLookup(String(reservation.rentId), phoneInput);
      setActionMessage(`Payment of ${formatMad(data.amount)} recorded.`);
      onReservationChanged?.();
    } catch {
      setActionError("Network error while recording payment.");
    } finally {
      setIsPaying(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!reservation) return;
    setActionError(null);
    setActionMessage(null);

    setIsCancelling(true);
    try {
      const response = await fetch(`/api/reservations/${reservation.rentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneInput.trim(),
          action: "cancel",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setActionError(data.error ?? "Unable to cancel reservation.");
        return;
      }

      setConfirmCancel(false);
      setReservation((prev) =>
        prev ? { ...prev, status: "cancelled" } : prev
      );
      setActionMessage(
        "Your reservation has been cancelled and the bicycle is now available again."
      );
      onReservationChanged?.();
    } catch {
      setActionError("Network error while cancelling reservation.");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleResetLookup = () => {
    setReservation(null);
    setLookupError(null);
    setActionError(null);
    setActionMessage(null);
    setShowPaymentForm(false);
    setConfirmCancel(false);
  };

  return (
    <div className="tactile-card flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl bg-card text-card-foreground">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="tactile-surface grid size-9 place-items-center rounded-xl bg-primary/15 text-primary-deep dark:text-primary">
            <Receipt weight="duotone" className="size-4.5" />
          </div>
          <div>
            <h2
              id="lookup-modal-title"
              className="font-heading text-lg font-bold leading-tight text-foreground"
            >
              My Reservation
            </h2>
            <p className="text-xs text-muted-foreground">
              Look up status, pay balance, or cancel a booking
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close reservation lookup"
          className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-background/80 text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X weight="bold" className="size-4" />
        </button>
      </div>

        {/* Body */}
        <div className="overflow-y-auto p-5">
          {!reservation ? (
            <form onSubmit={handleLookupSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="lookup-rent-id">Reservation Code</Label>
                <Input
                  id="lookup-rent-id"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 30 or #30"
                  value={rentIdInput}
                  onChange={(e) => {
                    setRentIdInput(e.target.value);
                    if (lookupError) setLookupError(null);
                  }}
                  className="h-10 rounded-xl bg-background/70"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lookup-phone">Phone Number</Label>
                <Input
                  id="lookup-phone"
                  type="tel"
                  placeholder="e.g. 0612345015"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="h-10 rounded-xl bg-background/70"
                  required
                />
              </div>

              {lookupError && (
                <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                  <WarningCircle weight="duotone" className="mt-0.5 size-4 shrink-0" />
                  <span>{lookupError}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={isSearching}
                className="h-10 w-full gap-2 rounded-xl font-semibold"
              >
                <MagnifyingGlass weight="bold" className="size-4" />
                <span>{isSearching ? "Searching..." : "Find Reservation"}</span>
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Top status strip */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Reservation Code
                  </span>
                  <p className="font-heading text-2xl font-bold leading-none text-foreground">
                    #{reservation.rentId}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className={`border capitalize ${STATUS_BADGE_STYLES[reservation.status]}`}
                  >
                    {reservation.status}
                  </Badge>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResetLookup}
                    className="h-7 rounded-lg text-xs"
                  >
                    Look up another
                  </Button>
                </div>
              </div>

              {actionMessage && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle weight="duotone" className="mt-0.5 size-4 shrink-0" />
                  <span>{actionMessage}</span>
                </div>
              )}

              {actionError && (
                <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                  <WarningCircle weight="duotone" className="mt-0.5 size-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* Bike summary card */}
              <div className="tactile-surface flex gap-3.5 rounded-xl bg-background/60 p-3">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={reservation.bike.image}
                    alt={`${reservation.bike.brand} ${reservation.bike.modelName}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {reservation.bike.brand} • {reservation.bike.category}
                  </p>
                  <p className="truncate font-heading text-base font-bold text-foreground">
                    {reservation.bike.modelName}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin weight="duotone" className="size-3.5 shrink-0 text-primary-deep dark:text-primary" />
                    <span className="truncate">{reservation.station.name}</span>
                  </div>
                </div>
              </div>

              {/* Schedule & Customer */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="tactile-surface rounded-xl bg-background/60 p-3 text-xs">
                  <div className="mb-1 flex items-center gap-1.5 font-medium text-muted-foreground">
                    <CalendarBlank weight="duotone" className="size-3.5 text-primary-deep dark:text-primary" />
                    <span>Pickup Window</span>
                  </div>
                  <p className="font-semibold text-foreground">
                    {formatDateTime(reservation.rentPickup)}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    to {formatDateTime(reservation.rentReturn)} ({reservation.durationHours}h)
                  </p>
                </div>

                <div className="tactile-surface rounded-xl bg-background/60 p-3 text-xs">
                  <p className="mb-1 font-medium text-muted-foreground">Customer</p>
                  <p className="font-semibold text-foreground">
                    {reservation.customer.name}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    {reservation.customer.phone} • {reservation.customer.address}
                  </p>
                </div>
              </div>

              {/* Payment summary */}
              <div className="tactile-surface space-y-2.5 rounded-xl bg-background/60 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-muted-foreground">
                    Rental Total ({formatMad(reservation.hourlyRate)}/h)
                  </span>
                  <span className="font-heading text-sm font-bold text-foreground">
                    {formatMad(reservation.totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Paid so far</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatMad(reservation.paidAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border/60 pt-2">
                  <span className="font-semibold text-foreground">Remaining Balance</span>
                  <span className="font-heading text-sm font-bold text-foreground">
                    {formatMad(reservation.remainingAmount)}
                  </span>
                </div>

                {reservation.payments.length > 0 && (
                  <div className="space-y-1 border-t border-border/60 pt-2">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Payment History
                    </p>
                    {reservation.payments.map((p) => (
                      <div
                        key={p.paymentId}
                        className="flex items-center justify-between text-[11px] text-muted-foreground"
                      >
                        <span>Receipt #{p.paymentId}</span>
                        <span className="font-medium text-foreground">
                          {formatMad(p.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              {reservation.status !== "cancelled" &&
                reservation.remainingAmount > 0 && (
                  <div className="space-y-2.5">
                    {!showPaymentForm ? (
                      <Button
                        type="button"
                        onClick={() => {
                          setShowPaymentForm(true);
                          setConfirmCancel(false);
                          setPaymentAmount(reservation.remainingAmount.toFixed(2));
                        }}
                        className="h-9 w-full gap-2 rounded-xl font-semibold"
                      >
                        <CreditCard weight="bold" className="size-4" />
                        <span>
                          Pay Balance ({formatMad(reservation.remainingAmount)})
                        </span>
                      </Button>
                    ) : (
                      <form
                        onSubmit={handlePaymentSubmit}
                        className="tactile-surface space-y-2.5 rounded-xl bg-background/80 p-3"
                      >
                        <Label htmlFor="pay-balance-amount" className="text-xs">
                          Payment Amount (MAD — partial or full)
                        </Label>
                        <div className="flex gap-2">
                          <Input
                            id="pay-balance-amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={reservation.remainingAmount}
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                            className="h-9 rounded-xl bg-card"
                            required
                          />
                          <Button
                            type="submit"
                            disabled={isPaying}
                            className="h-9 shrink-0 rounded-xl px-4 font-semibold"
                          >
                            {isPaying ? "Paying..." : "Pay"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowPaymentForm(false)}
                            className="h-9 shrink-0 rounded-xl px-3"
                          >
                            Back
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

              {reservation.status === "reserved" && (
                <div>
                  {!confirmCancel ? (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => {
                        setConfirmCancel(true);
                        setShowPaymentForm(false);
                      }}
                      className="h-9 w-full gap-2 rounded-xl font-semibold"
                    >
                      <XCircle weight="bold" className="size-4" />
                      <span>Cancel Reservation</span>
                    </Button>
                  ) : (
                    <div className="space-y-2 rounded-xl border border-destructive/35 bg-destructive/10 p-3 text-xs">
                      <p className="font-medium text-destructive">
                        Are you sure? Cancelling releases this bike for other riders.
                      </p>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          disabled={isCancelling}
                          onClick={handleCancelReservation}
                          className="h-8 flex-1 rounded-lg font-semibold"
                        >
                          {isCancelling ? "Cancelling..." : "Yes, Cancel Booking"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setConfirmCancel(false)}
                          className="h-8 rounded-lg px-3"
                        >
                          Keep It
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
  );
}
