"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { Check, Copy, Receipt, Sparkle, X } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  attachDialogLightDismiss,
  formatDateTime,
  formatMad,
} from "@/lib/format";
import type { CreateReservationResponse } from "@/lib/types";

interface ReservationSuccessModalProps {
  reservation: CreateReservationResponse | null;
  onClose: () => void;
  onManageReservation: (rentId: number, phone: string) => void;
}

export function ReservationSuccessModal({
  reservation,
  onClose,
  onManageReservation,
}: ReservationSuccessModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let rafId = 0;
    let secondBurstTimer: ReturnType<typeof setTimeout> | null = null;
    let fire: ReturnType<typeof confetti.create> | null = null;

    if (reservation && !dialog.open) {
      dialog.showModal();
      const canvas = confettiCanvasRef.current;
      if (
        canvas &&
        typeof window !== "undefined" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        fire = confetti.create(canvas, { resize: true, useWorker: false });
        const colors = ["#31FF65", "#75FF98", "#00B838", "#FACC15", "#FFFFFF"];

        rafId = requestAnimationFrame(() => {
          if (!fire) return;
          // Burst 1: synchronized left & right cannons
          void fire({
            origin: { x: 0.04, y: 0.65 },
            angle: 58,
            spread: 58,
            startVelocity: 52,
            particleCount: 55,
            colors,
            disableForReducedMotion: true,
          });
          void fire({
            origin: { x: 0.96, y: 0.65 },
            angle: 122,
            spread: 58,
            startVelocity: 52,
            particleCount: 55,
            colors,
            disableForReducedMotion: true,
          });

          // Burst 2: follow-up volley from both sides
          secondBurstTimer = setTimeout(() => {
            if (!fire) return;
            void fire({
              origin: { x: 0.06, y: 0.55 },
              angle: 52,
              spread: 64,
              startVelocity: 44,
              particleCount: 38,
              colors,
              disableForReducedMotion: true,
            });
            void fire({
              origin: { x: 0.94, y: 0.55 },
              angle: 128,
              spread: 64,
              startVelocity: 44,
              particleCount: 38,
              colors,
              disableForReducedMotion: true,
            });
          }, 220);
        });
      }
    } else if (!reservation && dialog.open) {
      dialog.close();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (secondBurstTimer) clearTimeout(secondBurstTimer);
      fire?.reset();
    };
  }, [reservation]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setCopied(false);
      onClose();
    };

    dialog.addEventListener("close", handleClose);
    const cleanupBackdrop = attachDialogLightDismiss(dialog);

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupBackdrop();
    };
  }, [onClose]);

  const handleCopy = async () => {
    if (!reservation) return;
    try {
      await navigator.clipboard.writeText(String(reservation.rentId));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="success-modal-title"
      closedby="any"
      className="m-auto w-[min(92vw,460px)] overflow-visible rounded-2xl border-0 bg-transparent p-0 backdrop:bg-black/65 backdrop:backdrop-blur-md focus:outline-none"
    >
      {reservation && (
        <div className="tactile-card relative overflow-hidden rounded-2xl bg-card p-6 text-center text-card-foreground">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close confirmation"
            className="absolute top-3.5 right-3.5 grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-background/80 text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X weight="bold" className="size-4" />
          </button>

          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-primary/20 text-primary-deep shadow-inner dark:text-primary">
            <Sparkle weight="duotone" className="size-7" />
          </div>

          <h2
            id="success-modal-title"
            className="font-heading text-3xl font-extrabold tracking-tight text-foreground"
          >
            Hooray!
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            Your reservation went by smoothly. Please present yourself to the
            station 5 minutes before your reservation with this code:
          </p>

          {/* Prominent Reservation Code Box */}
          <div className="tactile-surface my-5 flex items-center justify-between gap-3 rounded-2xl bg-background/80 px-5 py-4">
            <div className="text-left">
              <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Reservation Code
              </span>
              <p className="font-heading text-3xl font-extrabold tracking-tight text-primary-deep dark:text-primary">
                #{reservation.rentId}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="h-9 gap-1.5 rounded-xl px-3 font-medium"
            >
              {copied ? (
                <>
                  <Check weight="bold" className="size-4 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy weight="duotone" className="size-4" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>

          {/* Summary strip */}
          <div className="tactile-surface mb-5 space-y-1.5 rounded-xl bg-background/50 p-3.5 text-left text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Bike</span>
              <span className="font-semibold text-foreground">
                {reservation.bike.brand} {reservation.bike.modelName} (#
                {reservation.bike.bikeId})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Pickup Station</span>
              <span className="font-semibold text-foreground">
                {reservation.station.siteName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Pickup Time</span>
              <span className="font-semibold text-foreground">
                {formatDateTime(reservation.rentPickup)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Total & Payment</span>
              <span className="font-semibold text-foreground">
                {formatMad(reservation.totalAmount)} •{" "}
                {reservation.paidNow ? "Paid online" : "Pay at station"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const { rentId, customer } = reservation;
                dialogRef.current?.close();
                onManageReservation(rentId, customer.phone);
              }}
              className="h-10 flex-1 gap-1.5 rounded-xl font-medium"
            >
              <Receipt weight="duotone" className="size-4" />
              <span>Manage Booking</span>
            </Button>
            <Button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="h-10 flex-1 rounded-xl font-semibold"
            >
              Done
            </Button>
          </div>
        </div>
      )}
      <canvas
        ref={confettiCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-dvh w-screen"
      />
    </dialog>
  );
}
