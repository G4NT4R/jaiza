import { jsonError, jsonOk, readJsonBody, touchCashierDevice } from "@/lib/api";
import { getTerminalContext } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { redeemClient } from "@/lib/loyalty";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ctx = await getTerminalContext();
    if (!ctx) throw new AppError("unauthorized", 401);
    const body = await readJsonBody(request);
    const code = typeof body.code === "string" ? body.code : "";
    const rewardId = typeof body.rewardId === "string" ? body.rewardId : "";
    const reference = typeof body.reference === "string" ? body.reference : undefined;
    const result = await redeemClient(ctx, code, rewardId, reference);
    await touchCashierDevice(ctx);
    return jsonOk({ result });
  } catch (error) {
    return jsonError(error);
  }
}
