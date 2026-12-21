"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CaretDown,
  List,
  Moon,
  Receipt,
  Sun,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { ReservationLookupModal } from "@/components/site/reservation-lookup-modal";
import { formatRateShort } from "@/lib/format";
import type { ModelCatalogItem, ModelsApiResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Stations", href: "/stations" },
  { label: "Contact", href: "/contact" },
] as const;

const emptySubscribe = () => () => {};

export function SiteNavbar() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [modelsOpen, setModelsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileModelsOpen, setMobileModelsOpen] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [featuredBikes, setFeaturedBikes] = useState<ModelCatalogItem[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/models?featured=true", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ModelsApiResponse | null) => {
        if (!active || !data) return;
        setFeaturedBikes(data.models.slice(0, 4));
      })
      .catch(() => {
        // Leave empty fallback gracefully; "Browse full fleet" remains usable
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 48);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModelsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setModelsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  const openModelsMenu = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setModelsOpen(true);
  };

  const scheduleCloseModelsMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setModelsOpen(false);
    }, 150);
  };

  return (
    <>
      <header
        ref={navRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isScrolled ? "px-3 pt-3 sm:px-6" : "px-0 pt-0"
        )}
      >
        <div
          className={cn(
            "relative mx-auto transition-[max-width,border-radius,padding,background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isScrolled
              ? "nav-floating-pill max-w-5xl rounded-2xl px-3 py-2 backdrop-blur-xl backdrop-saturate-150 sm:px-5"
              : "max-w-7xl rounded-none border border-transparent bg-transparent px-3.5 py-3.5 shadow-none backdrop-blur-none sm:px-6 sm:py-4 lg:px-8"
          )}
        >
          <nav
            aria-label="Primary navigation"
            className="flex items-center justify-between gap-2 sm:gap-4"
          >
            {/* Left: Brand logo + BBH Bartle wordmark */}
            <Link
              href="/"
              className="group flex min-w-0 shrink items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-2.5"
            >
              <Image
                src="/icon.svg"
                alt="PedalTrack logo"
                width={34}
                height={34}
                priority
                className="size-7 shrink-0 rounded-[8px] shadow-sm transition-transform duration-200 group-hover:scale-[1.04] sm:size-8.5 sm:rounded-[9px]"
              />
              <span className="truncate font-brand text-[13px] tracking-wide text-foreground sm:text-lg lg:text-xl">
                PedalTrack
              </span>
            </Link>

            {/* Center: Desktop links */}
            <div className="hidden items-center gap-1 md:flex">
              {/* Expandable Models trigger */}
              <div
                className="relative"
                onMouseEnter={openModelsMenu}
                onMouseLeave={scheduleCloseModelsMenu}
              >
                <Link
                  href="/models"
                  prefetch={false}
                  aria-expanded={modelsOpen}
                  aria-controls="nav-models-bento"
                  onClick={() => setModelsOpen(false)}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    modelsOpen
                      ? "bg-foreground/10 text-foreground"
                      : "text-foreground/85 hover:bg-foreground/8 hover:text-foreground"
                  )}
                >
                  <span>Models</span>
                  <CaretDown
                    weight="bold"
                    className={cn(
                      "size-3.5 transition-transform duration-200",
                      modelsOpen && "rotate-180"
                    )}
                  />
                </Link>
              </div>

              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  className="inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium text-foreground/85 transition-colors outline-none hover:bg-foreground/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Right: Theme Switcher + My Reservation + Mobile Menu trigger */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                aria-label={
                  mounted
                    ? resolvedTheme === "dark"
                      ? "Switch to light theme"
                      : "Switch to dark theme"
                    : "Toggle theme"
                }
                title={
                  mounted
                    ? resolvedTheme === "dark"
                      ? "Switch to light theme"
                      : "Switch to dark theme"
                    : "Toggle theme"
                }
                className="size-8.5 rounded-xl sm:size-9"
              >
                {mounted && resolvedTheme === "dark" ? (
                  <Sun
                    weight="duotone"
                    className="size-4 text-amber-300 sm:size-4.5"
                  />
                ) : (
                  <Moon weight="duotone" className="size-4 sm:size-4.5" />
                )}
              </Button>

              <Button
                variant="secondary"
                size="default"
                onClick={() => setLookupOpen(true)}
                className="hidden h-9 gap-1.5 rounded-xl px-4 font-medium md:inline-flex"
              >
                <Receipt weight="duotone" className="size-4" />
                <span>My Reservation</span>
              </Button>

              {/* Mobile Hamburger Menu button */}
              <Button
                variant="outline"
                size="default"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="h-8.5 gap-1.5 rounded-xl px-2.5 text-xs sm:h-9 sm:px-3.5 sm:text-sm md:hidden"
              >
                {mobileMenuOpen ? (
                  <X weight="bold" className="size-4" />
                ) : (
                  <List weight="bold" className="size-4" />
                )}
                <span>Menu</span>
              </Button>
            </div>
          </nav>

          {/* Desktop Hover/Click Bento Card Panel for Models */}
          {modelsOpen && (
            <div
              id="nav-models-bento"
              onMouseEnter={openModelsMenu}
              onMouseLeave={scheduleCloseModelsMenu}
              className="absolute inset-x-0 top-full z-50 hidden pt-2 md:block"
            >
              <div className="tactile-card rounded-2xl bg-card/95 p-4 backdrop-blur-xl animate-in fade-in-0 slide-in-from-top-2 duration-200">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div>
                    <p className="font-heading text-sm font-semibold text-foreground">
                      Rentable Fleet Highlights
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Live models directly from our database across pickup stations
                    </p>
                  </div>
                  <Link
                    href="/models"
                    prefetch={false}
                    onClick={() => setModelsOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-primary-deep transition-colors hover:bg-primary/10 dark:text-primary"
                  >
                    <span>Browse full fleet</span>
                    <ArrowRight weight="bold" className="size-3.5" />
                  </Link>
                </div>

                {/* Bento Grid: 4 featured models + 1 "See more" bento tile */}
                <div className="grid grid-cols-12 gap-3">
                  {loadingFeatured
                    ? [0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "animate-pulse rounded-xl bg-muted/70",
                            idx === 0
                              ? "col-span-5 row-span-2 min-h-[214px]"
                              : idx === 1
                                ? "col-span-3 min-h-[104px]"
                                : "col-span-4 min-h-[104px]"
                          )}
                        />
                      ))
                    : featuredBikes.map((bike, idx) => {
                        const spanClass =
                          idx === 0
                            ? "col-span-5 row-span-2 min-h-[214px]"
                            : idx === 1
                              ? "col-span-3 min-h-[104px]"
                              : idx === 2
                                ? "col-span-4 min-h-[104px]"
                                : "col-span-4 min-h-[104px]";
                        return (
                          <Link
                            key={bike.modId}
                            href={`/models?model=${bike.modId}`}
                            prefetch={false}
                            onClick={() => setModelsOpen(false)}
                            className={cn(
                              "tactile-surface group/tile relative overflow-hidden rounded-xl outline-none transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring",
                              spanClass
                            )}
                          >
                            <Image
                              src={bike.image}
                              alt={`${bike.brand} ${bike.name}`}
                              fill
                              sizes="(max-width: 1024px) 50vw, 320px"
                              className="object-cover transition-transform duration-500 group-hover/tile:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/25 to-transparent" />
                            <div className="relative z-10 flex h-full flex-col justify-end p-3 text-white">
                              <span className="mb-1 w-fit rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase backdrop-blur-sm">
                                {bike.category}
                              </span>
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="truncate font-heading text-sm font-semibold leading-tight">
                                  {bike.brand} {bike.name}
                                </span>
                                <span className="shrink-0 text-xs font-medium text-[#75FF98]">
                                  {formatRateShort(
                                    bike.hourlyRateMin,
                                    bike.hourlyRateMax
                                  )}
                                </span>
                              </div>
                            </div>
                          </Link>
                        );
                      })}

                  {/* See more tile */}
                  <Link
                    href="/models"
                    prefetch={false}
                    onClick={() => setModelsOpen(false)}
                    className="tactile-btn-primary col-span-3 flex min-h-[104px] flex-col justify-between rounded-xl p-3.5 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-black/15 px-2 py-0.5 text-[10px] font-semibold uppercase">
                        All Models
                      </span>
                      <ArrowRight weight="bold" className="size-4" />
                    </div>
                    <div>
                      <p className="font-heading text-base font-bold leading-tight">
                        See more
                      </p>
                      <p className="text-[11px] font-medium opacity-80">
                        Compare & reserve
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Expanded Menu Panel */}
          {mobileMenuOpen && (
            <div
              id="mobile-nav-drawer"
              className="tactile-card mt-3 flex flex-col gap-2 rounded-2xl bg-card/95 p-3 backdrop-blur-xl md:hidden animate-in fade-in-0 slide-in-from-top-2 duration-200"
            >
              {/* Mobile Models expandable */}
              <div className="rounded-xl border border-border/70 bg-background/50 p-2">
                <button
                  type="button"
                  onClick={() => setMobileModelsOpen((prev) => !prev)}
                  aria-expanded={mobileModelsOpen}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold text-foreground"
                >
                  <span>Models</span>
                  <CaretDown
                    weight="bold"
                    className={cn(
                      "size-4 transition-transform duration-200",
                      mobileModelsOpen && "rotate-180"
                    )}
                  />
                </button>

                {mobileModelsOpen && (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {featuredBikes.map((bike) => (
                      <Link
                        key={bike.modId}
                        href={`/models?model=${bike.modId}`}
                        prefetch={false}
                        onClick={() => setMobileMenuOpen(false)}
                        className="tactile-surface relative h-24 overflow-hidden rounded-lg"
                      >
                        <Image
                          src={bike.image}
                          alt={`${bike.brand} ${bike.name}`}
                          fill
                          sizes="45vw"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="relative z-10 flex h-full flex-col justify-end p-2 text-white">
                          <span className="text-[10px] opacity-80">
                            {bike.category}
                          </span>
                          <span className="truncate font-heading text-xs font-semibold leading-tight">
                            {bike.name}
                          </span>
                        </div>
                      </Link>
                    ))}
                    <Link
                      href="/models"
                      prefetch={false}
                      onClick={() => setMobileMenuOpen(false)}
                      className="tactile-btn-primary col-span-2 flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-bold"
                    >
                      <span>See more models</span>
                      <ArrowRight weight="bold" className="size-4" />
                    </Link>
                  </div>
                )}
              </div>

              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  onClick={() => setMobileMenuOpen(false)}
                  className="tactile-surface flex items-center justify-between rounded-xl bg-background/60 px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <span>{item.label}</span>
                  <ArrowRight weight="bold" className="size-3.5 opacity-60" />
                </Link>
              ))}

              <Button
                variant="secondary"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLookupOpen(true);
                }}
                className="mt-1 h-10 w-full gap-2 rounded-xl font-semibold"
              >
                <Receipt weight="duotone" className="size-4" />
                <span>My Reservation</span>
              </Button>
            </div>
          )}
        </div>
      </header>

      <ReservationLookupModal
        open={lookupOpen}
        onClose={() => setLookupOpen(false)}
      />
    </>
  );
}
