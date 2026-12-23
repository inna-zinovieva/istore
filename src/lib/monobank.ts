import "server-only";
import { z } from "zod";
import { isSignedBy } from "@/lib/signature";

const API = "https://api.monobank.ua/api/merchant";
const UAH = 980;

async function request(path: string, body?: object): Promise<unknown> {
  const token = process.env.MONOBANK_TOKEN;
  if (!token) throw new Error("MONOBANK_TOKEN is not set");
  const response = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    headers: { "X-Token": token, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`monobank ${path.split("?")[0]}: ${response.status} ${await response.text()}`);
  }
  return response.json();
}

const created = z.object({
  invoiceId: z.string().min(1),
  pageUrl: z.url({ protocol: /^https$/ }),
});

export async function createInvoice(invoice: {
  amount: number;
  reference: string;
  destination: string;
  validity: number;
  redirectUrl: string;
  webHookUrl?: string;
}) {
  const { reference, destination, ...rest } = invoice;
  return created.parse(
    await request("/invoice/create", {
      ...rest,
      ccy: UAH,
      merchantPaymInfo: { reference, destination },
    }),
  );
}

const status = z.object({ status: z.string(), amount: z.number(), ccy: z.literal(UAH) });

export async function getInvoice(invoiceId: string) {
  return status.parse(await request(`/invoice/status?invoiceId=${encodeURIComponent(invoiceId)}`));
}

// Makes an unpaid invoice impossible to pay.
export async function removeInvoice(invoiceId: string) {
  await request("/invoice/remove", { invoiceId });
}

let publicKey: { value: string; loadedAt: number } | undefined;

async function loadPublicKey() {
  const { key } = z.object({ key: z.string() }).parse(await request("/pubkey"));
  publicKey = { value: key, loadedAt: Date.now() };
  return key;
}

export async function isFromMonobank(body: string, signature: string) {
  if (isSignedBy(publicKey?.value ?? (await loadPublicKey()), body, signature)) return true;
  // monobank may have changed its key; look at most once a minute
  if (publicKey && Date.now() - publicKey.loadedAt < 60_000) return false;
  return isSignedBy(await loadPublicKey(), body, signature);
}
