import { jsonError, jsonOk, readJsonBody, touchCashierDevice } from "@/lib/api";
import { getTerminalContext } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { creditClient, type ClientSnapshot } from "@/lib/loyalty";

export const dynamic = "force-dynamic";

type SyncOp = { code: string; reference: string };

type SyncResult =
  | { reference: string; status: "credited" | "duplicate"; snapshot: ClientSnapshot }
  | { reference: string; status: "rejected"; error: string; message: string };

/**
 * Batched replay of offline credits. Operations are processed in order and each one
 * is idempotent on its client-generated reference, so retrying the batch is safe.
 */
export async function POST(request: Request) {
  try {
    const ctx = await getTerminalContext();
    if (!ctx) throw new AppError("unauthorized", 401);
    const body = await readJsonBody(request);
    const rawOps = Array.isArray(body.ops) ? body.ops : [];
    if (rawOps.length > 100) throw new AppError("invalid_input", 400, "100 opérations maximum par lot.");
    const ops: SyncOp[] = [];
    for (const raw of rawOps) {
      if (!raw || typeof raw !== "object") continue;
      const op = raw as Record<string, unknown>;
      if (typeof op.code === "string" && typeof op.reference === "string") {
        ops.push({ code: op.code, reference: op.reference });
      }
    }
    const results: SyncResult[] = [];
    for (const op of ops) {
      try {
        const result = await creditClient(ctx, op.code, op.reference);
        results.push({
          reference: op.reference,
          status: result.status === "credited" ? "credited" : "duplicate",
          snapshot: result.snapshot,
        });
      } catch (error) {
        if (error instanceof AppError) {
          results.push({ reference: op.reference, status: "rejected", error: error.code, message: error.message });
        } else {
          results.push({
            reference: op.reference,
            status: "rejected",
            error: "server_error",
            message: "Erreur serveur pendant la synchronisation.",
          });
        }
      }
    }
    await touchCashierDevice(ctx);
    return jsonOk({ results });
  } catch (error) {
    return jsonError(error);
  }
}
