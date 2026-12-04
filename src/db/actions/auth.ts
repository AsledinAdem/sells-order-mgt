"use server";

import { createHash, randomBytes } from "node:crypto";

import bcrypt from "bcryptjs";
import { and, eq, gt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import {
  ActionError,
  actionErrorMessage,
  type ActionResult,
} from "@/lib/errors";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signUpSchema,
} from "@/lib/validation";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function validationFailure(error: z.ZodError, message: string): ActionResult<never> {
  return {
    ok: false,
    error: message,
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

export async function registerUser(
  input: unknown,
): Promise<ActionResult<{ id: string; name: string; email: string }>> {
  try {
    const parsed = signUpSchema.safeParse(input);

    if (!parsed.success) {
      return validationFailure(parsed.error, "Check your account details.");
    }

    const email = parsed.data.email.toLowerCase();
    const name = parsed.data.fullName;

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`lower(${users.email}) = ${email}`)
      .limit(1);

    if (existing) {
      throw new ActionError("An account with that email already exists.");
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const [created] = await db
      .insert(users)
      .values({
        email,
        name,
        passwordHash,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
      });

    return {
      ok: true,
      data: {
        id: created.id,
        name: created.name ?? name,
        email: created.email,
      },
    };
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return {
        ok: false,
        error: "An account with that email already exists.",
      };
    }

    return { ok: false, error: actionErrorMessage(error) };
  }
}

async function getAppOrigin() {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }

  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";

  return host ? `${protocol}://${host}` : "http://localhost:3000";
}

async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[Order Desk] Password reset link for ${email}: ${resetUrl}`);
    } else {
      console.warn(
        "[Order Desk] Password reset requested, but RESEND_API_KEY/EMAIL_FROM are not configured.",
      );
    }
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: email,
      subject: "Reset your Order Desk password",
      text: `Use this link to reset your Order Desk password. It expires in one hour: ${resetUrl}`,
      html: `<p>Use the link below to reset your Order Desk password. It expires in one hour.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    }),
  });

  if (!response.ok) {
    console.error(
      "[Order Desk] Failed to send password reset email:",
      response.status,
      await response.text(),
    );
  }
}

export async function requestPasswordReset(
  input: unknown,
): Promise<ActionResult<null>> {
  try {
    const parsed = forgotPasswordSchema.safeParse(input);

    if (!parsed.success) {
      return validationFailure(parsed.error, "Enter a valid email address.");
    }

    const email = parsed.data.email.toLowerCase();

    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`lower(${users.email}) = ${email}`)
      .limit(1);

    if (user) {
      const token = randomBytes(32).toString("base64url");
      const expires = new Date(Date.now() + RESET_TOKEN_TTL_MS);

      await db
        .delete(verificationTokens)
        .where(eq(verificationTokens.identifier, email));

      await db.insert(verificationTokens).values({
        identifier: email,
        token: hashToken(token),
        expires,
      });

      const origin = await getAppOrigin();
      const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;

      await sendPasswordResetEmail(email, resetUrl);
    }

    // Always report success so the form cannot be used to discover accounts.
    return { ok: true, data: null };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}

export async function resetPassword(
  input: unknown,
): Promise<ActionResult<{ email: string }>> {
  try {
    const parsed = resetPasswordSchema.safeParse(input);

    if (!parsed.success) {
      return validationFailure(parsed.error, "Check the reset details.");
    }

    const email = parsed.data.email.toLowerCase();
    const tokenHash = hashToken(parsed.data.token);

    const [record] = await db
      .select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.identifier, email),
          eq(verificationTokens.token, tokenHash),
          gt(verificationTokens.expires, new Date()),
        ),
      )
      .limit(1);

    if (!record) {
      throw new ActionError(
        "That reset link is invalid or has expired. Request a new one.",
      );
    }

    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`lower(${users.email}) = ${email}`)
      .limit(1);

    if (!user) {
      throw new ActionError("That account no longer exists.");
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(users.id, user.id));

      await tx
        .delete(verificationTokens)
        .where(eq(verificationTokens.identifier, email));
    });

    return { ok: true, data: { email } };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}
