"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/db";
import { mapWorkspaceSettings } from "@/db/mappers";
import { workspaceSettings } from "@/db/schema";
import {
  ActionError,
  actionErrorMessage,
  type ActionResult,
} from "@/lib/errors";
import {
  workspaceSettingsSchema,
  type WorkspaceSettings,
} from "@/lib/settings";

async function requireUserId() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new ActionError("Your session expired. Please sign in again.");
  }

  return session.user.id;
}

export async function saveWorkspaceSettings(
  input: unknown,
): Promise<ActionResult<WorkspaceSettings>> {
  try {
    const userId = await requireUserId();
    const parsed = workspaceSettingsSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: "Check your workspace details and try again.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    const data = parsed.data;

    const [row] = await db
      .insert(workspaceSettings)
      .values({
        userId,
        companyName: data.companyName,
        displayName: data.displayName,
        currency: data.currency,
        timeZone: data.timeZone,
      })
      .onConflictDoUpdate({
        target: workspaceSettings.userId,
        set: {
          companyName: data.companyName,
          displayName: data.displayName,
          currency: data.currency,
          timeZone: data.timeZone,
          updatedAt: new Date(),
        },
      })
      .returning();

    revalidatePath("/dashboard");

    return { ok: true, data: mapWorkspaceSettings(row) };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}
