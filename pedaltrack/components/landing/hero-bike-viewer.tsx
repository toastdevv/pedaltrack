"use client";

import dynamic from "next/dynamic";
import { ArrowsLeftRight } from "@phosphor-icons/react";
import { useTheme } from "@/components/theme-provider";

const ModelViewer = dynamic(() => import("@/components/ModelViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[340px] w-full items-center justify-center sm:h-[430px] lg:h-[490px]">
      <div className="tactile-surface flex items-center gap-2.5 rounded-full bg-card/70 px-4 py-2 text-xs font-medium text-muted-foreground backdrop-blur-md">
        <span className="size-2 animate-pulse rounded-full bg-primary" />
        <span>Loading 3D bicycle…</span>
      </div>
    </div>
  ),
});

export function HeroBikeViewer() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Ambient soft radial highlight behind the bike */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_50%_52%,rgba(49,255,101,0.16),transparent_64%)]"
      />

      <div className="relative h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[430px] lg:h-[490px]">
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
          className="h-full w-full"
        />
      </div>

      <div className="tactile-surface -mt-2 inline-flex items-center gap-2 rounded-full bg-card/75 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-md">
        <ArrowsLeftRight weight="bold" className="size-3.5 text-primary-deep dark:text-primary" />
        <span>Drag horizontally to rotate</span>
      </div>
    </div>
  );
}
