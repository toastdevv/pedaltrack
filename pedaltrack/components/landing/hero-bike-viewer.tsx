"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowsLeftRight } from "@phosphor-icons/react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

function BikeLoadingOverlay({ visible = true }: { visible?: boolean }) {
  return (
    <div
      aria-live="polite"
      aria-busy={visible}
      className={cn(
        "absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 transition-opacity duration-500",
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div className="relative flex size-24 items-center justify-center">
        {/* Soft outer pulse halo */}
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full border border-primary/35 motion-safe:animate-ping"
          style={{ animationDuration: "2.2s" }}
        />

        {/* Spinning spoked bicycle wheel SVG */}
        <svg
          viewBox="0 0 80 80"
          aria-hidden="true"
          className="size-20 text-foreground motion-safe:animate-[spin_1.35s_linear_infinite_reverse]"
        >
          {/* Outer tire */}
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="4.5"
          />
          {/* Green accent rim arc */}
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="#31FF65"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="68 146"
          />
          {/* Inner rim */}
          <circle
            cx="40"
            cy="40"
            r="29"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          {/* Spokes */}
          <g stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2">
            <line x1="40" y1="11" x2="40" y2="69" />
            <line x1="11" y1="40" x2="69" y2="40" />
            <line x1="19.5" y1="19.5" x2="60.5" y2="60.5" />
            <line x1="60.5" y1="19.5" x2="19.5" y2="60.5" />
          </g>
          {/* Hub */}
          <circle cx="40" cy="40" r="4.5" fill="#31FF65" />
          <circle cx="40" cy="40" r="2" fill="currentColor" />
        </svg>
      </div>

      <div className="tactile-surface flex items-center gap-2 rounded-full bg-card/80 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-md">
        <span className="size-2 rounded-full bg-primary motion-safe:animate-pulse" />
        <span>Loading 3D bike…</span>
      </div>
    </div>
  );
}

const ModelViewer = dynamic(() => import("@/components/ModelViewer"), {
  ssr: false,
  loading: () => (
    <div className="relative h-full w-full">
      <BikeLoadingOverlay visible={true} />
    </div>
  ),
});

export function HeroBikeViewer() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [modelLoaded, setModelLoaded] = useState(false);

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Ambient soft radial highlight behind the bike */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_50%_52%,rgba(49,255,101,0.16),transparent_64%)]"
      />

      <div className="relative h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[430px] lg:h-[490px]">
        <BikeLoadingOverlay visible={!modelLoaded} />

        <ModelViewer
          url="/bike.glb"
          width="100%"
          height="100%"
          environment="studio"
          environmentIntensity={isDark ? 1.25 : 1.05}
          exposure={isDark ? 1.25 : 1.1}
          startAngle={-38}
          tilt={18}
          dragRotate={true}
          turntable={true}
          autoRotate={false}
          zoom={false}
          hoverTilt={0}
          float={0}
          shadow={true}
          shadowOpacity={isDark ? 0.42 : 0.25}
          intro="rise"
          fit={1.12}
          resetOnDoubleClick={true}
          onModelLoaded={() => setModelLoaded(true)}
          className="h-full w-full"
        />
      </div>

      <div
        className={cn(
          "tactile-surface -mt-2 inline-flex items-center gap-2 rounded-full bg-card/75 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-md transition-opacity duration-500",
          modelLoaded ? "opacity-100" : "opacity-0"
        )}
      >
        <ArrowsLeftRight
          weight="bold"
          className="size-3.5 text-primary-deep dark:text-primary"
        />
        <span>Drag horizontally to rotate</span>
      </div>
    </div>
  );
}
