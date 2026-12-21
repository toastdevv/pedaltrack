import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

interface PaymentBody {
  phone?: string;
  amount?: number;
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

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const rentId = Number(id);

  if (!Number.isInteger(rentId) || rentId <= 0) {
    return NextResponse.json(
      { error: "Invalid reservation code." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: PaymentBody;
  try {
    body = (await request.json()) as PaymentBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const phone = normalizePhone(body.phone ?? "");
  const requestedAmount = Number(body.amount);

  if (!phone) {
    return NextResponse.json(
      { error: "Phone number is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
    return NextResponse.json(
      { error: "Payment amount must be greater than zero." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    // Example query:
    // BEGIN;
    // SELECT r.rent_id, rs.status_name, r.rent_pickup, r.rent_return, b.hourly_rate::text FROM rent r JOIN customer c ON c.cus_id = r.cus_id JOIN rent_status rs ON rs.status_id = r.rent_status JOIN bike b ON b.bike_id = r.bike_id WHERE r.rent_id = 30 AND REPLACE(TRIM(c.cus_phone), ' ', '') = '0612345015' FOR UPDATE OF r;
    // SELECT COALESCE(SUM(amount), 0)::text AS paid_total FROM payment WHERE rent_id = 30;
    // INSERT INTO payment (rent_id, amount) VALUES (30, 60.00) RETURNING payment_id, rent_id, amount::text;
    // COMMIT;
    const result = await sql.begin(async (tx) => {
      const [rentRow] = await tx<
        Array<{
          rent_id: number;
          status_name: string;
          rent_pickup: Date;
          rent_return: Date;
          hourly_rate: string;
        }>
      >`
        SELECT
          r.rent_id,
          rs.status_name,
          r.rent_pickup,
          r.rent_return,
          b.hourly_rate::text AS hourly_rate
        FROM rent r
        JOIN customer c ON c.cus_id = r.cus_id
        JOIN rent_status rs ON rs.status_id = r.rent_status
        JOIN bike b ON b.bike_id = r.bike_id
        WHERE r.rent_id = ${rentId}
          AND REPLACE(TRIM(c.cus_phone), ' ', '') = ${phone}
        FOR UPDATE OF r
      `;

      if (!rentRow) {
        throw new HttpError(
          404,
          "No reservation found matching that code and phone number."
        );
      }

      if (rentRow.status_name === "cancelled") {
        throw new HttpError(
          409,
          "Cannot record a payment on a cancelled reservation."
        );
      }

      const [sumRow] = await tx<Array<{ paid_total: string }>>`
        SELECT COALESCE(SUM(amount), 0)::text AS paid_total
        FROM payment
        WHERE rent_id = ${rentId}
      `;

      const durationHours =
        (new Date(rentRow.rent_return).getTime() -
          new Date(rentRow.rent_pickup).getTime()) /
        3_600_000;
      const totalAmount =
        Math.round(durationHours * Number(rentRow.hourly_rate) * 100) / 100;
      const alreadyPaid = Math.round(Number(sumRow.paid_total) * 100) / 100;
      const remaining = Math.max(
        0,
        Math.round((totalAmount - alreadyPaid) * 100) / 100
      );

      if (remaining <= 0) {
        throw new HttpError(409, "This reservation is already paid in full.");
      }

      if (requestedAmount > remaining + 0.01) {
        throw new HttpError(
          400,
          `Payment cannot exceed the remaining balance of ${remaining.toFixed(2)} MAD.`
        );
      }

      const clampedAmount = Math.min(
        Math.round(requestedAmount * 100) / 100,
        remaining
      );

      const [inserted] = await tx<
        Array<{ payment_id: number; rent_id: number; amount: string }>
      >`
        INSERT INTO payment (rent_id, amount)
        VALUES (${rentId}, ${clampedAmount})
        RETURNING payment_id, rent_id, amount::text AS amount
      `;

      const newPaid = Math.round((alreadyPaid + clampedAmount) * 100) / 100;
      const newRemaining = Math.max(
        0,
        Math.round((totalAmount - newPaid) * 100) / 100
      );

      return {
        paymentId: inserted.payment_id,
        rentId: inserted.rent_id,
        amount: Number(inserted.amount),
        paidAmount: newPaid,
        remainingAmount: newRemaining,
      };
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

    console.error("POST /api/reservations/[id]/payments failed:", error);
    return NextResponse.json(
      { error: "Unable to process payment right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
