import { NextResponse } from "next/server";
import { getOffgridAvailability, getOffgridDb, reconcileOffgridAvailability } from "../../../lib/offgrid-server";
import { offgridPublicStatus } from "../../../lib/offgrid";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
const headers = { "Cache-Control": "no-store, max-age=0" };
export async function GET() {
  try {
    const db = getOffgridDb();
    await reconcileOffgridAvailability(db);
    const availability = await getOffgridAvailability(db);
    return NextResponse.json({ status: offgridPublicStatus(availability) }, { headers });
  } catch {
    return NextResponse.json({ error: "Live availability is temporarily unavailable." }, { status: 503, headers });
  }
}
