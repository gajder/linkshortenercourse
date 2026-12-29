import "server-only";
import { and, eq, gt, isNull, or } from "drizzle-orm";
import { db } from "@/DB";
import { linksTable } from "@/DB/schema";

// Not scoped by userId: short links are public. Select only what a visitor may see.
export async function getActiveLinkByShortCode(shortCode: string) {
  const [link] = await db
    .select({ originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(
      and(
        eq(linksTable.shortCode, shortCode),
        eq(linksTable.isActive, true),
        or(isNull(linksTable.expiresAt), gt(linksTable.expiresAt, new Date())),
      ),
    )
    .limit(1);

  return link;
}
