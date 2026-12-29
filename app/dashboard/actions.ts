"use server";

import { randomBytes } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { deleteLink, insertLink, updateLink } from "@/data/links";

const SHORT_CODE_MESSAGE = "Use 3-32 letters, numbers, hyphens or underscores";

const originalUrlSchema = z
  .string()
  .trim()
  .max(2048, "URL must be 2048 characters or fewer")
  .pipe(
    z.url({
      // Blocks `javascript:`, `data:` and other unsafe destinations.
      protocol: /^https?$/,
      error: "Enter a valid URL starting with http:// or https://",
    }),
  );

const shortCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{3,32}$/, SHORT_CODE_MESSAGE);

const createLinkSchema = z.object({
  originalUrl: originalUrlSchema,
  // An empty short code means "generate one for me".
  shortCode: z.union([z.string().trim().length(0), shortCodeSchema], {
    error: SHORT_CODE_MESSAGE,
  }),
});

const updateLinkSchema = z.object({
  id: z.int().positive(),
  originalUrl: originalUrlSchema,
  shortCode: shortCodeSchema,
  isActive: z.boolean(),
});

const deleteLinkSchema = z.object({ id: z.int().positive() });

type CreateLinkInput = z.infer<typeof createLinkSchema>;
type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
type DeleteLinkInput = z.infer<typeof deleteLinkSchema>;

export type LinkActionResult =
  | { success: true }
  | {
      success: false;
      error: string;
      fieldErrors?: { originalUrl?: string[]; shortCode?: string[] };
    };

const unauthorized: LinkActionResult = {
  success: false,
  error: "Unauthorized",
};
const invalidFields = "Please fix the errors below";
const notFound: LinkActionResult = { success: false, error: "Link not found" };
const shortCodeTaken: LinkActionResult = {
  success: false,
  error: "That short code is already taken",
  fieldErrors: { shortCode: ["That short code is already taken"] },
};

export async function createLinkAction(
  input: CreateLinkInput,
): Promise<LinkActionResult> {
  const { userId } = await auth();
  if (!userId) return unauthorized;

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { success: false, error: invalidFields, fieldErrors };
  }

  const { originalUrl, shortCode } = parsed.data;
  // Generated codes are retried on the unlikely chance of a collision.
  const attempts = shortCode ? 1 : 5;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const result = await insertLink(userId, {
      originalUrl,
      shortCode: shortCode || randomBytes(5).toString("base64url"),
    });

    if (result === "created") {
      revalidatePath("/dashboard");
      return { success: true };
    }
  }

  return shortCode
    ? shortCodeTaken
    : { success: false, error: "Couldn't generate a short code. Try again." };
}

export async function updateLinkAction(
  input: UpdateLinkInput,
): Promise<LinkActionResult> {
  const { userId } = await auth();
  if (!userId) return unauthorized;

  const parsed = updateLinkSchema.safeParse(input);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { success: false, error: invalidFields, fieldErrors };
  }

  const { id, ...data } = parsed.data;
  const result = await updateLink(userId, id, data);
  if (result === "short-code-taken") return shortCodeTaken;

  revalidatePath("/dashboard");
  return result === "updated" ? { success: true } : notFound;
}

export async function deleteLinkAction(
  input: DeleteLinkInput,
): Promise<LinkActionResult> {
  const { userId } = await auth();
  if (!userId) return unauthorized;

  const parsed = deleteLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input" };

  const result = await deleteLink(userId, parsed.data.id);

  revalidatePath("/dashboard");
  return result === "deleted" ? { success: true } : notFound;
}
