import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// The visitor's country, from the header Vercel adds to every request. Only
// used to choose between naira and dollar prices (hooks/use-currency.ts).
// `country` is null where there's no header, e.g. local development.
export async function GET(req: NextRequest) {
  return NextResponse.json(
    { country: req.headers.get("x-vercel-ip-country") },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
