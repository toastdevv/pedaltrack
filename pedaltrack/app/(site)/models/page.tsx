import { Suspense } from "react";
import { ModelsCatalogClient } from "@/components/models/models-catalog-client";
import { MODELS_BANNER_IMAGE } from "@/lib/catalog-media";

export default function ModelsPage() {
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
                  className="h-80 animate-pulse rounded-2xl bg-muted/60"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <ModelsCatalogClient bannerImage={MODELS_BANNER_IMAGE} />
    </Suspense>
  );
}
