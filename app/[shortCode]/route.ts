import { NextResponse } from "next/server";
import { getActiveLinkByShortCode } from "@/data/links";

function isWebUrl(url: string) {
  return URL.canParse(url) && ["http:", "https:"].includes(new URL(url).protocol);
}

// Public on purpose: anyone with a short link can follow it, so there is no auth check.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await params;
  const link = await getActiveLinkByShortCode(shortCode);

  if (!link || !isWebUrl(link.originalUrl)) {
    return new Response("Link not found", { status: 404 });
  }

  // Temporary, so browsers don't cache a redirect that may later be disabled or expire.
  return NextResponse.redirect(link.originalUrl, 307);
}
