"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import confetti from "canvas-confetti";
import { ArrowRight } from "@phosphor-icons/react";
import StrokeText from "@/components/StrokeText";
import SpecularButton from "@/components/SpecularButton";
import { useTheme } from "@/components/theme-provider";
import { HeroBikeViewer } from "@/components/landing/hero-bike-viewer";

const ShapeGrid = dynamic(() => import("@/components/ShapeGrid"), {
  ssr: false,
});

const emptySubscribe = () => () => {};

export function HeroSection() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const lastConfettiRef = useRef<number>(0);

  const isDark = mounted ? resolvedTheme === "dark" : false;

  const fireVoilaConfetti = useCallback((target: HTMLElement | null) => {
    if (!target || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const now = Date.now();
    if (now - lastConfettiRef.current < 480) return;
    lastConfettiRef.current = now;

    const rect = target.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    confetti({
      particleCount: 28,
      angle: 90,
      spread: 58,
      startVelocity: 32,
      gravity: 0.9,
      ticks: 130,
      origin: { x, y },
      colors: ["#31FF65", "#75FF98", "#00B838", "#FACC15", "#FFFFFF"],
      disableForReducedMotion: true,
    });
  }, []);

  const headlineFill = isDark ? "#f4f7fb" : "#0a0d1e";
  const headlineStroke = isDark ? "#31FF65" : "#009930";
  const accentFill = isDark ? "#31FF65" : "#0d9f3c";
  const accentStroke = isDark ? "#75FF98" : "#065f24";

  return (
    <section className="relative flex min-h-[92svh] items-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20">
      {/* Background Layer 1: ShapeGrid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {mounted && (
          <ShapeGrid
            shape="hexagon"
            cellSize={68}
            lineWidth={1}
            direction="diagonal"
            speed={0.28}
            dpr={1}
            lineColor={
              isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(10, 13, 30, 0.08)"
            }
            hoverColor={
              isDark ? "rgba(49, 255, 101, 0.48)" : "rgba(0, 184, 56, 0.42)"
            }
            hoverFillColor={
              isDark ? "rgba(49, 255, 101, 0.18)" : "rgba(49, 255, 101, 0.22)"
            }
            fillOpacity={0.26}
            trail={0.55}
            glow={0}
            twinkle={0}
            fade={0}
            clickCascade={false}
            backgroundColor={isDark ? "#0a0d1e" : "#f7fafc"}
          />
        )}
      </div>

      {/* Soft edge fade into the page background below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-28 bg-gradient-to-t from-background to-transparent"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column: StrokeText Headline + Subtext + SpecularButton CTA */}
        <div className="flex flex-col items-start lg:col-span-6">
          <h1 className="sr-only">RENT A BIKE IN IFRANE IN 5 MIN</h1>

          <div
            aria-hidden="true"
            className="flex w-full max-w-[540px] flex-col items-start gap-1.5"
          >
            <StrokeText
              text="RENT A BIKE"
              align="left"
              fontFamily="var(--font-heading), Space Grotesk, sans-serif"
              fontWeight={800}
              fontSize={64}
              letterSpacing={-1.5}
              strokeWidth={2}
              strokeColor={headlineStroke}
              fillColor={headlineFill}
              drawDuration={1.1}
              fillDelay={0.35}
              stagger={0.03}
              trigger="mount"
              fillMode="wipe"
              wipeFrom="left"
              className="w-[82%] sm:w-[78%]"
            />
            <StrokeText
              text="IN IFRANE"
              align="left"
              fontFamily="var(--font-heading), Space Grotesk, sans-serif"
              fontWeight={800}
              fontSize={64}
              letterSpacing={-1.5}
              strokeWidth={2}
              strokeColor={headlineStroke}
              fillColor={headlineFill}
              drawDuration={1.1}
              fillDelay={0.55}
              stagger={0.03}
              trigger="mount"
              fillMode="wipe"
              wipeFrom="left"
              className="w-[68%] sm:w-[64%]"
            />
            <StrokeText
              text="IN 5 MIN"
              align="left"
              fontFamily="var(--font-heading), Space Grotesk, sans-serif"
              fontWeight={800}
              fontSize={64}
              letterSpacing={-1.5}
              strokeWidth={2.2}
              strokeColor={accentStroke}
              fillColor={accentFill}
              drawDuration={1.1}
              fillDelay={0.75}
              stagger={0.03}
              trigger="mount"
              fillMode="wipe"
              wipeFrom="left"
              className="w-[58%] sm:w-[54%]"
            />
          </div>

          <div className="mt-6 max-w-lg space-y-1.5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            <p className="font-medium text-foreground/90">
              Renting a bike in Ifrane has never been easier!
            </p>
            <p>
              Pick your favorite bike, your pickup site, and{" "}
              <button
                type="button"
                onMouseEnter={(e) => fireVoilaConfetti(e.currentTarget)}
                onFocus={(e) => fireVoilaConfetti(e.currentTarget)}
                onClick={(e) => fireVoilaConfetti(e.currentTarget)}
                className="inline cursor-pointer border-0 bg-transparent p-0 font-medium italic text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary-deep focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring dark:hover:text-primary"
              >
                voila!
              </button>
            </p>
          </div>

          <div className="mt-8">
            <SpecularButton
              type="button"
              size="lg"
              radius={14}
              blur={0}
              tint={isDark ? "#128a37" : "#15803d"}
              tintOpacity={0.86}
              baseColor={isDark ? "#0b4d21" : "#116630"}
              lineColor="#75FF98"
              textColor="#ffffff"
              intensity={1.1}
              idleIntensity={0.55}
              glow={0.45}
              followMouse={true}
              autoAnimate={false}
              onClick={() => router.push("/models")}
              className="font-heading font-semibold tracking-tight"
            >
              <span>I want a bike!</span>
              <ArrowRight weight="bold" className="size-4.5" />
            </SpecularButton>
          </div>
        </div>

        {/* Right Column: Interactive 3D GLB Bike Viewer */}
        <div className="lg:col-span-6">
          <HeroBikeViewer />
        </div>
      </div>
    </section>
  );
}
