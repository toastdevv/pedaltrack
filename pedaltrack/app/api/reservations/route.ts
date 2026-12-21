import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import type { CreateReservationResponse } from "@/lib/types";

interface ReservationBody {
  bikeId?: number;
  rentPickup?: string;
  rentReturn?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  payNow?: boolean;
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function normalizePhone(raw: string): string {
  return raw.replace(/\s+/g, "").trim();
}

/**
 * Formats a JS Date into a PostgreSQL-friendly local timestamp string
 * "YYYY-MM-DD HH:mm:ss" when an ISO/datetime-local string is provided.
 */
function parseLocalTimestamp(value: string): { date: Date; pgTimestamp: string } | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Accept "YYYY-MM-DDTHH:mm" or "YYYY-MM-DDTHH:mm:ss" directly as local time
  const localMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/
  );
  if (localMatch) {
    const [, y, mo, d, h, mi, s = "00"] = localMatch;
    const date = new Date(
      Number(y),
      Number(mo) - 1,
      Number(d),
      Number(h),
      Number(mi),
      Number(s)
    );
    if (Number.isNaN(date.getTime())) return null;
    return { date, pgTimestamp: `${y}-${mo}-${d} ${h}:${mi}:${s}` };
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  const pgTimestamp = `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(
    parsed.getDate()
  )} ${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}`;
  return { date: parsed, pgTimestamp };
}

export async function POST(request: NextRequest) {
  let body: ReservationBody;
  try {
    body = (await request.json()) as ReservationBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const bikeId = Number(body.bikeId);
  const customerName = (body.customerName ?? "").trim();
  const customerPhone = normalizePhone(body.customerPhone ?? "");
  const customerAddress = (body.customerAddress ?? "").trim();
  const payNow = Boolean(body.payNow);

  if (!Number.isInteger(bikeId) || bikeId <= 0) {
    return NextResponse.json(
      { error: "Please select a valid bicycle unit." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!customerName || customerName.length > 100) {
    return NextResponse.json(
      { error: "Please enter a valid full name (max 100 characters)." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!customerPhone || customerPhone.length < 6 || customerPhone.length > 25) {
    return NextResponse.json(
      { error: "Please enter a valid phone number (6 to 25 characters)." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!customerAddress || customerAddress.length > 200) {
    return NextResponse.json(
      { error: "Please enter a valid address (max 200 characters)." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const pickup = parseLocalTimestamp(body.rentPickup ?? "");
  const ret = parseLocalTimestamp(body.rentReturn ?? "");

  if (!pickup || !ret) {
    return NextResponse.json(
      { error: "Please provide valid pickup and return dates and times." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Allow 5-minute grace window for "starting right now"
  if (pickup.date.getTime() < Date.now() - 5 * 60 * 1000) {
    return NextResponse.json(
      { error: "Pickup time cannot be in the past." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const durationMs = ret.date.getTime() - pickup.date.getTime();
  if (durationMs < 60 * 60 * 1000) {
    return NextResponse.json(
      { error: "Minimum rental duration is 1 hour (Business Rule 8)." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const durationHours = Math.round((durationMs / 3_600_000) * 100) / 100;

  try {
    // Example query:
    // BEGIN;
    // SELECT b.bike_id, b.hourly_rate::text, bc.cond_description, ps.site_id, ps.site_name, ps.site_address, m.mod_name, m.mod_brand FROM bike b JOIN bike_condition bc ON bc.cond_id = b.bike_cond JOIN pickup_site ps ON ps.site_id = b.site_id JOIN model m ON m.mod_id = b.model_id WHERE b.bike_id = 1 FOR UPDATE OF b;
    // SELECT repair_id FROM repair WHERE bike_id = 1 AND (repair_end IS NULL OR repair_end > '2026-12-22 10:00:00'::timestamp) AND repair_start < '2026-12-22 12:00:00'::timestamp LIMIT 1;
    // INSERT INTO customer (cus_name, cus_phone, cus_address) VALUES ('Youssef Amrani', '0612345001', 'Ifrane') ON CONFLICT (cus_phone) DO UPDATE SET cus_name = EXCLUDED.cus_name, cus_address = EXCLUDED.cus_address RETURNING cus_id, cus_name, cus_phone, cus_address;
    // SELECT status_id FROM rent_status WHERE status_name = 'reserved';
    // INSERT INTO rent (cus_id, bike_id, rent_date, rent_pickup, rent_return, rent_status) VALUES (1, 1, CURRENT_DATE, '2026-12-22 10:00:00'::timestamp, '2026-12-22 12:00:00'::timestamp, 3) RETURNING rent_id, rent_date::text, rent_pickup, rent_return;
    // INSERT INTO payment (rent_id, amount) VALUES (31, 40.00) RETURNING payment_id; -- only if payNow = true
    // COMMIT;
    const result = await sql.begin(async (tx) => {
      const [bike] = await tx<
        Array<{
          bike_id: number;
          hourly_rate: string;
          cond_description: string;
          site_id: number;
          site_name: string;
          site_address: string;
          mod_name: string;
          mod_brand: string;
        }>
      >`
        SELECT
          b.bike_id,
          b.hourly_rate::text AS hourly_rate,
          bc.cond_description,
          ps.site_id,
          ps.site_name,
          ps.site_address,
          m.mod_name,
          m.mod_brand
        FROM bike b
        JOIN bike_condition bc ON bc.cond_id = b.bike_cond
        JOIN pickup_site ps ON ps.site_id = b.site_id
        JOIN model m ON m.mod_id = b.model_id
        WHERE b.bike_id = ${bikeId}
        FOR UPDATE OF b
      `;

      if (!bike) {
        throw new HttpError(404, "The selected bicycle unit was not found.");
      }

      if (bike.cond_description === "damaged") {
        throw new HttpError(
          409,
          "This bicycle is marked as damaged and cannot be rented (Business Rule 10)."
        );
      }

      const [overlappingRepair] = await tx<Array<{ repair_id: number }>>`
        SELECT repair_id
        FROM repair
        WHERE bike_id = ${bikeId}
          AND (repair_end IS NULL OR repair_end > ${pickup.pgTimestamp}::timestamp)
          AND repair_start < ${ret.pgTimestamp}::timestamp
        LIMIT 1
      `;

      if (overlappingRepair) {
        throw new HttpError(
          409,
          "This bicycle is currently undergoing maintenance and cannot be rented (Business Rule 9)."
        );
      }

      const [customer] = await tx<
        Array<{
          cus_id: number;
          cus_name: string;
          cus_phone: string;
          cus_address: string;
        }>
      >`
        INSERT INTO customer (cus_name, cus_phone, cus_address)
        VALUES (${customerName}, ${customerPhone}, ${customerAddress})
        ON CONFLICT (cus_phone) DO UPDATE SET
          cus_name = EXCLUDED.cus_name,
          cus_address = EXCLUDED.cus_address
        RETURNING cus_id, cus_name, cus_phone, cus_address
      `;

      const [reservedStatus] = await tx<Array<{ status_id: number }>>`
        SELECT status_id
        FROM rent_status
        WHERE status_name = 'reserved'
        LIMIT 1
      `;

      if (!reservedStatus) {
        throw new HttpError(500, "Rental status lookup table is missing 'reserved'.");
      }

      const [rentRow] = await tx<
        Array<{
          rent_id: number;
          rent_date: string;
          rent_pickup: Date;
          rent_return: Date;
        }>
      >`
        INSERT INTO rent (cus_id, bike_id, rent_date, rent_pickup, rent_return, rent_status)
        VALUES (
          ${customer.cus_id},
          ${bike.bike_id},
          CURRENT_DATE,
          ${pickup.pgTimestamp}::timestamp,
          ${ret.pgTimestamp}::timestamp,
          ${reservedStatus.status_id}
        )
        RETURNING rent_id, rent_date::text AS rent_date, rent_pickup, rent_return
      `;

      const totalAmount =
        Math.round(durationHours * Number(bike.hourly_rate) * 100) / 100;

      let paymentId: number | null = null;
      if (payNow && totalAmount > 0) {
        const [paymentRow] = await tx<Array<{ payment_id: number }>>`
          INSERT INTO payment (rent_id, amount)
          VALUES (${rentRow.rent_id}, ${totalAmount})
          RETURNING payment_id
        `;
        paymentId = paymentRow.payment_id;
      }

      const response: CreateReservationResponse = {
        rentId: rentRow.rent_id,
        status: "reserved",
        rentDate: rentRow.rent_date,
        rentPickup: new Date(rentRow.rent_pickup).toISOString(),
        rentReturn: new Date(rentRow.rent_return).toISOString(),
        durationHours,
        totalAmount,
        paidNow: payNow && paymentId !== null,
        paymentId,
        customer: {
          cusId: customer.cus_id,
          name: customer.cus_name,
          phone: customer.cus_phone,
          address: customer.cus_address,
        },
        bike: {
          bikeId: bike.bike_id,
          modelName: bike.mod_name,
          brand: bike.mod_brand,
        },
        station: {
          siteId: bike.site_id,
          siteName: bike.site_name,
          siteAddress: bike.site_address,
        },
      };

      return response;
    });

    return NextResponse.json(result, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: { "Cache-Control": "no-store" } }
      );
    }

    const pgMessage = error instanceof Error ? error.message : String(error);

    if (pgMessage.includes("R1 violation: bicycle")) {
      return NextResponse.json(
        {
          error:
            "This bicycle is already reserved during that time window. Please choose another time slot or unit.",
        },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (pgMessage.includes("R1 violation: customer")) {
      return NextResponse.json(
        {
          error:
            "You already have an overlapping reservation during that time window (one active bike per customer).",
        },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (
      pgMessage.includes("chk_rent_duration") ||
      pgMessage.includes("chk_rent_pickup_not_before_booking")
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid rental window: pickup cannot be before today and minimum duration is 1 hour.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    console.error("POST /api/reservations failed:", error);
    return NextResponse.json(
      { error: "Unable to complete reservation right now. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
