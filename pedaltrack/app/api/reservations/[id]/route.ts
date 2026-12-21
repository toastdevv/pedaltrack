import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

interface PatchBody {
  phone?: string;
  action?: string;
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

export async function PATCH(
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

  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const phone = normalizePhone(body.phone ?? "");
  if (!phone) {
    return NextResponse.json(
      { error: "Phone number is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (body.action !== "cancel") {
    return NextResponse.json(
      { error: "Unsupported reservation action." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    // Example query:
    // BEGIN;
    // SELECT r.rent_id, rs.status_name FROM rent r JOIN customer c ON c.cus_id = r.cus_id JOIN rent_status rs ON rs.status_id = r.rent_status WHERE r.rent_id = 30 AND REPLACE(TRIM(c.cus_phone), ' ', '') = '0612345015' FOR UPDATE OF r;
    // UPDATE rent SET rent_status = (SELECT status_id FROM rent_status WHERE status_name = 'cancelled') WHERE rent_id = 30 RETURNING rent_id;
    // COMMIT;
    const result = await sql.begin(async (tx) => {
      const [rentRow] = await tx<
        Array<{ rent_id: number; status_name: string }>
      >`
        SELECT r.rent_id, rs.status_name
        FROM rent r
        JOIN customer c ON c.cus_id = r.cus_id
        JOIN rent_status rs ON rs.status_id = r.rent_status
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

      if (rentRow.status_name !== "reserved") {
        throw new HttpError(
          409,
          `Only reserved bookings can be cancelled (current status: ${rentRow.status_name}).`
        );
      }

      const [updated] = await tx<Array<{ rent_id: number }>>`
        UPDATE rent
        SET rent_status = (
          SELECT status_id FROM rent_status WHERE status_name = 'cancelled' LIMIT 1
        )
        WHERE rent_id = ${rentId}
        RETURNING rent_id
      `;

      return { rentId: updated.rent_id, status: "cancelled" as const };
    });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: { "Cache-Control": "no-store" } }
      );
    }

    console.error("PATCH /api/reservations/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to cancel reservation right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
