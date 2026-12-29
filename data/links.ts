import "server-only";
import { and, desc, eq, gt, isNull, or } from "drizzle-orm";
import { db } from "@/DB";
import { linksTable } from "@/DB/schema";

const UNIQUE_VIOLATION = "23505";

// Drizzle wraps driver errors, so the Postgres code is usually on `cause`.
function isUniqueViolation(error: unknown) {
  const { code, cause } = error as { code?: string; cause?: { code?: string } };
  return code === UNIQUE_VIOLATION || cause?.code === UNIQUE_VIOLATION;
}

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

export async function getLinksByUserId(userId: string) {
  return db
    .select({
      id: linksTable.id,
      shortCode: linksTable.shortCode,
      originalUrl: linksTable.originalUrl,
      isActive: linksTable.isActive,
      expiresAt: linksTable.expiresAt,
      createdAt: linksTable.createdAt,
    })
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt), desc(linksTable.id));
}

export async function insertLink(
  userId: string,
  data: { originalUrl: string; shortCode: string },
) {
  const rows = await db
    .insert(linksTable)
    .values({ ...data, userId })
    .onConflictDoNothing({ target: linksTable.shortCode })
    .returning({ id: linksTable.id });

  return rows.length > 0 ? "created" : "short-code-taken";
}

export async function updateLink(
  userId: string,
  id: number,
  data: { originalUrl: string; shortCode: string; isActive: boolean },
) {
  try {
    const rows = await db
      .update(linksTable)
      .set(data)
      .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
      .returning({ id: linksTable.id });

    return rows.length > 0 ? "updated" : "not-found";
  } catch (error) {
    if (isUniqueViolation(error)) return "short-code-taken";
    throw error;
  }
}

export async function deleteLink(userId: string, id: number) {
  const rows = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id });

  return rows.length > 0 ? "deleted" : "not-found";
}
