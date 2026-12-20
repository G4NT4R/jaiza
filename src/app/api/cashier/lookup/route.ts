import { jsonError, jsonOk, readJsonBody, touchCashierDevice } from "@/lib/api";
import { getTerminalContext } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { lookupClient } from "@/lib/loyalty";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ctx = await getTerminalContext();
    if (!ctx) throw new AppError("unauthorized", 401);
    const body = await readJsonBody(request);
    const code = typeof body.code === "string" ? body.code : "";
    const client = await lookupClient(ctx, code);
    await touchCashierDevice(ctx);
    return jsonOk({ client });
  } catch (error) {
    return jsonError(error);
  }
}
