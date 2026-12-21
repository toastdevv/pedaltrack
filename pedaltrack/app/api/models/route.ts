import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import {
  FEATURED_NAV_MODEL_IDS,
  GALLERY_MODEL_IDS,
  getModelMedia,
} from "@/lib/catalog-media";
import type {
  BikeConditionName,
  BikeUnit,
  ModelCatalogItem,
  ModelsApiResponse,
  RentStatusName,
  UpcomingBooking,
} from "@/lib/types";

interface ModelRow {
  mod_id: number;
  mod_name: string;
  mod_brand: string;
  cat_id: number;
  cat_name: string;
}

interface BikeRow {
  bike_id: number;
  model_id: number;
  site_id: number;
  site_name: string;
  site_address: string;
  cond_description: BikeConditionName;
  hourly_rate: string;
  under_repair: boolean;
  active_repair_start: Date | null;
}

interface BookingRow {
  rent_id: number;
  bike_id: number;
  rent_pickup: Date;
  rent_return: Date;
  status_name: RentStatusName;
}

interface CategoryRow {
  cat_id: number;
  cat_name: string;
}

interface StationRow {
  site_id: number;
  site_name: string;
  site_address: string;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const categoryParam = searchParams.get("category")?.trim() ?? "";
  const modelParam = searchParams.get("model")?.trim() ?? "";
  const siteParam = searchParams.get("site")?.trim() ?? "";
  const minRateParam = searchParams.get("minRate")?.trim() ?? "";
  const maxRateParam = searchParams.get("maxRate")?.trim() ?? "";
  const featured = searchParams.get("featured") === "true";
  const gallery = searchParams.get("gallery") === "true";

  try {

    // Example query: SELECT m.mod_id, m.mod_name, m.mod_brand, c.cat_id, c.cat_name FROM model m JOIN category c ON c.cat_id = m.cat_id ORDER BY m.mod_id ASC;
    const modelRows = await sql<ModelRow[]>`
      SELECT
        m.mod_id,
        m.mod_name,
        m.mod_brand,
        c.cat_id,
        c.cat_name
      FROM model m
      JOIN category c ON c.cat_id = m.cat_id
      ORDER BY m.mod_id ASC
    `;

    // Example query: SELECT b.bike_id, b.model_id, b.site_id, ps.site_name, ps.site_address, bc.cond_description, b.hourly_rate::text, EXISTS (SELECT 1 FROM repair rp WHERE rp.bike_id = b.bike_id AND rp.repair_end IS NULL) AS under_repair, (SELECT rp.repair_start FROM repair rp WHERE rp.bike_id = b.bike_id AND rp.repair_end IS NULL LIMIT 1) AS active_repair_start FROM bike b JOIN bike_condition bc ON bc.cond_id = b.bike_cond JOIN pickup_site ps ON ps.site_id = b.site_id ORDER BY b.bike_id ASC;
    const bikeRows = await sql<BikeRow[]>`
      SELECT
        b.bike_id,
        b.model_id,
        b.site_id,
        ps.site_name,
        ps.site_address,
        bc.cond_description,
        b.hourly_rate::text AS hourly_rate,
        EXISTS (
          SELECT 1
          FROM repair rp
          WHERE rp.bike_id = b.bike_id
            AND rp.repair_end IS NULL
        ) AS under_repair,
        (
          SELECT rp.repair_start
          FROM repair rp
          WHERE rp.bike_id = b.bike_id
            AND rp.repair_end IS NULL
          LIMIT 1
        ) AS active_repair_start
      FROM bike b
      JOIN bike_condition bc ON bc.cond_id = b.bike_cond
      JOIN pickup_site ps ON ps.site_id = b.site_id
      ORDER BY b.bike_id ASC
    `;

    // Example query: SELECT r.rent_id, r.bike_id, r.rent_pickup, r.rent_return, rs.status_name FROM rent r JOIN rent_status rs ON rs.status_id = r.rent_status WHERE rs.status_name IN ('reserved', 'active') AND r.rent_return > NOW() ORDER BY r.rent_pickup ASC;
    const bookingRows = await sql<BookingRow[]>`
      SELECT
        r.rent_id,
        r.bike_id,
        r.rent_pickup,
        r.rent_return,
        rs.status_name
      FROM rent r
      JOIN rent_status rs ON rs.status_id = r.rent_status
      WHERE rs.status_name IN ('reserved', 'active')
        AND r.rent_return > NOW()
      ORDER BY r.rent_pickup ASC
    `;

    // Example query: SELECT DISTINCT c.cat_id, c.cat_name FROM category c JOIN model m ON m.cat_id = c.cat_id ORDER BY c.cat_name ASC;
    const categoryRows = await sql<CategoryRow[]>`
      SELECT DISTINCT c.cat_id, c.cat_name
      FROM category c
      JOIN model m ON m.cat_id = c.cat_id
      ORDER BY c.cat_name ASC
    `;

    // Example query: SELECT site_id, site_name, site_address FROM pickup_site ORDER BY site_id ASC;
    const stationRows = await sql<StationRow[]>`
      SELECT site_id, site_name, site_address
      FROM pickup_site
      ORDER BY site_id ASC
    `;

    const bookingsByBike = new Map<number, UpcomingBooking[]>();
    for (const booking of bookingRows) {
      const list = bookingsByBike.get(booking.bike_id) ?? [];
      list.push({
        rentId: booking.rent_id,
        rentPickup: new Date(booking.rent_pickup).toISOString(),
        rentReturn: new Date(booking.rent_return).toISOString(),
        status: booking.status_name,
      });
      bookingsByBike.set(booking.bike_id, list);
    }

    const bikesByModel = new Map<number, BikeUnit[]>();
    let globalMinRate = Number.POSITIVE_INFINITY;
    let globalMaxRate = 0;

    for (const row of bikeRows) {
      const hourlyRate = Number(row.hourly_rate);
      if (hourlyRate < globalMinRate) globalMinRate = hourlyRate;
      if (hourlyRate > globalMaxRate) globalMaxRate = hourlyRate;

      const unit: BikeUnit = {
        bikeId: row.bike_id,
        modelId: row.model_id,
        siteId: row.site_id,
        siteName: row.site_name,
        siteAddress: row.site_address,
        condition: row.cond_description,
        hourlyRate,
        underRepair: Boolean(row.under_repair),
        activeRepairStart: row.active_repair_start
          ? new Date(row.active_repair_start).toISOString()
          : null,
        rentable: row.cond_description !== "damaged" && !row.under_repair,
        upcomingBookings: bookingsByBike.get(row.bike_id) ?? [],
      };

      const list = bikesByModel.get(row.model_id) ?? [];
      list.push(unit);
      bikesByModel.set(row.model_id, list);
    }

    if (!Number.isFinite(globalMinRate)) {
      globalMinRate = 0;
    }

    let catalog: ModelCatalogItem[] = modelRows.map((m) => {
      const bikes = bikesByModel.get(m.mod_id) ?? [];
      const rates = bikes.map((b) => b.hourlyRate);
      const hourlyRateMin = rates.length ? Math.min(...rates) : 0;
      const hourlyRateMax = rates.length ? Math.max(...rates) : 0;
      const availableCount = bikes.filter((b) => b.rentable).length;
      const stations = Array.from(new Set(bikes.map((b) => b.siteName)));
      const media = getModelMedia(m.mod_id, m.cat_name);

      return {
        modId: m.mod_id,
        name: m.mod_name,
        brand: m.mod_brand,
        catId: m.cat_id,
        category: m.cat_name,
        hourlyRateMin,
        hourlyRateMax,
        availableCount,
        totalCount: bikes.length,
        stations,
        tagline: media.tagline,
        specs: media.specs,
        image: media.image,
        masonryHeight: media.masonryHeight,
        bikes,
      };
    });

    if (featured) {
      const byId = new Map(catalog.map((m) => [m.modId, m]));
      const picks = FEATURED_NAV_MODEL_IDS.map((id) => byId.get(id)).filter(
        (m): m is ModelCatalogItem => Boolean(m)
      );
      catalog = picks.length >= 4 ? picks : catalog.slice(0, 4);
    } else if (gallery) {
      const byId = new Map(catalog.map((m) => [m.modId, m]));
      const picks = GALLERY_MODEL_IDS.map((id) => byId.get(id)).filter(
        (m): m is ModelCatalogItem => Boolean(m)
      );
      catalog = picks.length >= 8 ? picks.slice(0, 8) : catalog.slice(0, 8);
    } else {
      if (categoryParam) {
        const numericCat = Number(categoryParam);
        catalog = catalog.filter((m) =>
          Number.isInteger(numericCat) && numericCat > 0
            ? m.catId === numericCat
            : m.category.toLowerCase() === categoryParam.toLowerCase()
        );
      }

      if (modelParam) {
        const numericMod = Number(modelParam);
        if (Number.isInteger(numericMod) && numericMod > 0 && /^\d+$/.test(modelParam)) {
          catalog = catalog.filter((m) => m.modId === numericMod);
        } else {
          const query = modelParam.toLowerCase();
          catalog = catalog.filter(
            (m) =>
              m.name.toLowerCase().includes(query) ||
              m.brand.toLowerCase().includes(query) ||
              `${m.brand} ${m.name}`.toLowerCase().includes(query) ||
              m.category.toLowerCase().includes(query)
          );
        }
      }

      const siteId = siteParam ? Number(siteParam) : NaN;
      if (Number.isInteger(siteId) && siteId > 0) {
        catalog = catalog.filter((m) => m.bikes.some((b) => b.siteId === siteId));
      }

      const minRate = minRateParam ? Number(minRateParam) : NaN;
      const maxRate = maxRateParam ? Number(maxRateParam) : NaN;
      if (Number.isFinite(minRate) || Number.isFinite(maxRate)) {
        const lower = Number.isFinite(minRate) ? minRate : -Infinity;
        const upper = Number.isFinite(maxRate) ? maxRate : Infinity;
        catalog = catalog.filter((m) =>
          m.bikes.some((b) => {
            const matchesSite =
              Number.isInteger(siteId) && siteId > 0 ? b.siteId === siteId : true;
            return matchesSite && b.hourlyRate >= lower && b.hourlyRate <= upper;
          })
        );
      }
    }

    const payload: ModelsApiResponse = {
      models: catalog,
      categories: categoryRows.map((c) => ({ catId: c.cat_id, catName: c.cat_name })),
      stations: stationRows.map((s) => ({
        siteId: s.site_id,
        siteName: s.site_name,
        siteAddress: s.site_address,
      })),
      rateBounds: {
        min: Math.floor(globalMinRate),
        max: Math.ceil(globalMaxRate),
      },
    };

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("GET /api/models failed:", error);
    return NextResponse.json(
      { error: "Failed to load bike models from the database." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
