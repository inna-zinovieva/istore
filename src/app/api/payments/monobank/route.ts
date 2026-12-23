import type { NextRequest } from "next/server";
import { z } from "zod";
import { isFromMonobank } from "@/lib/monobank";
import { handleInvoiceChange } from "@/lib/payments";

const MAX_BODY = 100_000;
const notification = z.object({ invoiceId: z.string().min(1).max(100) });

// monobank calls this address when a payment changes. If the answer is not 200,
// it tries again.
export async function POST(request: NextRequest) {
  const signature = request.headers.get("x-sign");
  if (!signature || Number(request.headers.get("content-length")) > MAX_BODY) {
    return new Response(null, { status: 400 });
  }
  const body = await request.text();
  if (body.length > MAX_BODY || !(await isFromMonobank(body, signature))) {
    return new Response(null, { status: 403 });
  }
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = notification.safeParse(json);
  // Other notifications do not concern orders
  if (parsed.success) await handleInvoiceChange(parsed.data.invoiceId);
  return new Response(null, { status: 200 });
}
