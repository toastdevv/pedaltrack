import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getModelMedia } from "@/lib/catalog-media";
import type {
  BikeConditionName,
  RentStatusName,
  ReservationDetail,
} from "@/lib/types";

interface LookupBody {
  rentId?: number | string;
  phone?: string;
}

interface RentJoinRow {
  rent_id: number;
  status_name: RentStatusName;
  rent_date: string;
  rent_pickup: Date;
  rent_return: Date;
  hourly_rate: string;
  cus_id: number;
  cus_name: string;
  cus_phone: string;
  cus_address: string;
  bike_id: number;
  mod_id: number;
  mod_name: string;
  mod_brand: string;
  cat_name: string;
  cond_description: BikeConditionName;
  site_id: number;
  site_name: string;
  site_address: string;
}

interface PaymentRow {
  payment_id: number;
  amount: string;
}

function normalizePhone(raw: string): string {
  return raw.replace(/\s+/g, "").trim();
}

export async function POST(request: NextRequest) {
  let body: LookupBody;
  try {
    body = (await request.json()) as LookupBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rentId = Number(body.rentId);
  const phone = normalizePhone(body.phone ?? "");

  if (!Number.isInteger(rentId) || rentId <= 0 || !phone) {
    return NextResponse.json(
      { error: "Please enter both a valid reservation code and phone number." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    // Example query: SELECT r.rent_id, rs.status_name, r.rent_date::text, r.rent_pickup, r.rent_return, b.hourly_rate::text, c.cus_id, c.cus_name, c.cus_phone, c.cus_address, b.bike_id, m.mod_id, m.mod_name, m.mod_brand, cat.cat_name, bc.cond_description, ps.site_id, ps.site_name, ps.site_address FROM rent r JOIN rent_status rs ON rs.status_id = r.rent_status JOIN customer c ON c.cus_id = r.cus_id JOIN bike b ON b.bike_id = r.bike_id JOIN model m ON m.mod_id = b.model_id JOIN category cat ON cat.cat_id = m.cat_id JOIN bike_condition bc ON bc.cond_id = b.bike_cond JOIN pickup_site ps ON ps.site_id = b.site_id WHERE r.rent_id = 30 AND REPLACE(TRIM(c.cus_phone), ' ', '') = '0612345015';
    const [row] = await sql<RentJoinRow[]>`
      SELECT
        r.rent_id,
        rs.status_name,
        r.rent_date::text AS rent_date,
        r.rent_pickup,
        r.rent_return,
        b.hourly_rate::text AS hourly_rate,
        c.cus_id,
        c.cus_name,
        c.cus_phone,
        c.cus_address,
        b.bike_id,
        m.mod_id,
        m.mod_name,
        m.mod_brand,
        cat.cat_name,
        bc.cond_description,
        ps.site_id,
        ps.site_name,
        ps.site_address
      FROM rent r
      JOIN rent_status rs ON rs.status_id = r.rent_status
      JOIN customer c ON c.cus_id = r.cus_id
      JOIN bike b ON b.bike_id = r.bike_id
      JOIN model m ON m.mod_id = b.model_id
      JOIN category cat ON cat.cat_id = m.cat_id
      JOIN bike_condition bc ON bc.cond_id = b.bike_cond
      JOIN pickup_site ps ON ps.site_id = b.site_id
      WHERE r.rent_id = ${rentId}
        AND REPLACE(TRIM(c.cus_phone), ' ', '') = ${phone}
      LIMIT 1
    `;

    if (!row) {
      return NextResponse.json(
        { error: "No reservation found matching that code and phone number." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Example query: SELECT payment_id, amount::text FROM payment WHERE rent_id = 30 ORDER BY payment_id ASC;
    const paymentRows = await sql<PaymentRow[]>`
      SELECT payment_id, amount::text AS amount
      FROM payment
      WHERE rent_id = ${row.rent_id}
      ORDER BY payment_id ASC
    `;

    const pickupDate = new Date(row.rent_pickup);
    const returnDate = new Date(row.rent_return);
    const durationHours =
      Math.round(((returnDate.getTime() - pickupDate.getTime()) / 3_600_000) * 100) /
      100;
    const hourlyRate = Number(row.hourly_rate);
    const totalAmount = Math.round(durationHours * hourlyRate * 100) / 100;
    const payments = paymentRows.map((p) => ({
      paymentId: p.payment_id,
      amount: Number(p.amount),
    }));
    const paidAmount =
      Math.round(payments.reduce((acc, p) => acc + p.amount, 0) * 100) / 100;
    const remainingAmount = Math.max(
      0,
      Math.round((totalAmount - paidAmount) * 100) / 100
    );

    const media = getModelMedia(row.mod_id, row.cat_name);

    const detail: ReservationDetail = {
      rentId: row.rent_id,
      status: row.status_name,
      rentDate: row.rent_date,
      rentPickup: pickupDate.toISOString(),
      rentReturn: returnDate.toISOString(),
      hourlyRate,
      durationHours,
      totalAmount,
      paidAmount,
      remainingAmount,
      customer: {
        cusId: row.cus_id,
        name: row.cus_name,
        phone: row.cus_phone,
        address: row.cus_address,
      },
      bike: {
        bikeId: row.bike_id,
        modId: row.mod_id,
        modelName: row.mod_name,
        brand: row.mod_brand,
        category: row.cat_name,
        condition: row.cond_description,
        image: media.image,
      },
      station: {
        siteId: row.site_id,
        name: row.site_name,
        address: row.site_address,
      },
      payments,
    };

    return NextResponse.json(detail, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("POST /api/reservations/lookup failed:", error);
    return NextResponse.json(
      { error: "Unable to look up reservation right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
