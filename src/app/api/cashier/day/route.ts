import { jsonError, jsonOk, touchCashierDevice } from "@/lib/api";
import { getTerminalContext } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { getCashierDayStats } from "@/lib/loyalty";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ctx = await getTerminalContext();
    if (!ctx) throw new AppError("unauthorized", 401);
    const stats = await getCashierDayStats(ctx.locationId, ctx.location.timezone);
    await touchCashierDevice(ctx);
    return jsonOk({ stats });
  } catch (error) {
    return jsonError(error);
  }
}
