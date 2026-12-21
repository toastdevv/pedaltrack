import { Suspense } from "react";
import { StationsDirectoryClient } from "@/components/stations/stations-directory-client";
import { STATIONS_BANNER_IMAGE } from "@/lib/catalog-media";

export default function StationsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen px-4 pt-28 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-56 animate-pulse rounded-2xl bg-muted/60" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-2xl bg-muted/60"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <StationsDirectoryClient bannerImage={STATIONS_BANNER_IMAGE} />
    </Suspense>
  );
}
