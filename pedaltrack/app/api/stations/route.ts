import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getModelMedia, getStationImage } from "@/lib/catalog-media";
import type {
  BikeConditionName,
  RentStatusName,
  StationBikeItem,
  StationItem,
  StationsApiResponse,
  UpcomingBooking,
} from "@/lib/types";

interface StationRow {
  site_id: number;
  site_name: string;
  site_address: string;
}

interface StationBikeRow {
  bike_id: number;
  model_id: number;
  site_id: number;
  site_name: string;
  site_address: string;
  mod_name: string;
  mod_brand: string;
  cat_name: string;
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

const MAX_SITE_CAPACITY = 15; // Business Rule 5

export async function GET() {
  try {
    // Example query: SELECT site_id, site_name, site_address FROM pickup_site ORDER BY site_id ASC;
    const stationRows = await sql<StationRow[]>`
      SELECT site_id, site_name, site_address
      FROM pickup_site
      ORDER BY site_id ASC
    `;

    // Example query: SELECT b.bike_id, b.model_id, b.site_id, ps.site_name, ps.site_address, m.mod_name, m.mod_brand, c.cat_name, bc.cond_description, b.hourly_rate::text, EXISTS (SELECT 1 FROM repair rp WHERE rp.bike_id = b.bike_id AND rp.repair_end IS NULL) AS under_repair, (SELECT rp.repair_start FROM repair rp WHERE rp.bike_id = b.bike_id AND rp.repair_end IS NULL LIMIT 1) AS active_repair_start FROM bike b JOIN pickup_site ps ON ps.site_id = b.site_id JOIN model m ON m.mod_id = b.model_id JOIN category c ON c.cat_id = m.cat_id JOIN bike_condition bc ON bc.cond_id = b.bike_cond ORDER BY b.site_id ASC, m.mod_name ASC, b.bike_id ASC;
    const bikeRows = await sql<StationBikeRow[]>`
      SELECT
        b.bike_id,
        b.model_id,
        b.site_id,
        ps.site_name,
        ps.site_address,
        m.mod_name,
        m.mod_brand,
        c.cat_name,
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
      JOIN pickup_site ps ON ps.site_id = b.site_id
      JOIN model m ON m.mod_id = b.model_id
      JOIN category c ON c.cat_id = m.cat_id
      JOIN bike_condition bc ON bc.cond_id = b.bike_cond
      ORDER BY b.site_id ASC, m.mod_name ASC, b.bike_id ASC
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

    const bikesBySite = new Map<number, StationBikeItem[]>();
    for (const row of bikeRows) {
      const media = getModelMedia(row.model_id, row.cat_name);
      const item: StationBikeItem = {
        bikeId: row.bike_id,
        modelId: row.model_id,
        siteId: row.site_id,
        siteName: row.site_name,
        siteAddress: row.site_address,
        modelName: row.mod_name,
        brand: row.mod_brand,
        category: row.cat_name,
        image: media.image,
        condition: row.cond_description,
        hourlyRate: Number(row.hourly_rate),
        underRepair: Boolean(row.under_repair),
        activeRepairStart: row.active_repair_start
          ? new Date(row.active_repair_start).toISOString()
          : null,
        rentable: row.cond_description !== "damaged" && !row.under_repair,
        upcomingBookings: bookingsByBike.get(row.bike_id) ?? [],
      };
      const list = bikesBySite.get(row.site_id) ?? [];
      list.push(item);
      bikesBySite.set(row.site_id, list);
    }

    const stations: StationItem[] = stationRows.map((s) => {
      const bikes = bikesBySite.get(s.site_id) ?? [];
      const availableCount = bikes.filter((b) => b.rentable).length;
      return {
        siteId: s.site_id,
        name: s.site_name,
        address: s.site_address,
        image: getStationImage(s.site_id),
        maxCapacity: MAX_SITE_CAPACITY,
        availableCount,
        totalCount: bikes.length,
        bikes,
      };
    });

    const payload: StationsApiResponse = { stations };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("GET /api/stations failed:", error);
    return NextResponse.json(
      { error: "Failed to load pickup stations from the database." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
