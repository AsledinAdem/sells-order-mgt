import { z } from "zod";

const currencyCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(3, "Enter a currency code.")
  .max(6, "Keep the currency code short.")
  .regex(/^[A-Z][A-Z0-9]{2,5}$/, "Use a valid currency code (e.g. USD).");

export const workspaceSettingsSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Enter your company name.")
    .max(80, "Keep the company name under 80 characters."),
  displayName: z
    .string()
    .trim()
    .min(2, "Enter the name you want to show.")
    .max(60, "Keep your name under 60 characters."),
  currency: currencyCodeSchema,
  timeZone: z
    .string()
    .min(1, "Select a time zone.")
    .refine(isValidTimeZone, "Select a valid time zone."),
});

export type WorkspaceSettings = z.infer<typeof workspaceSettingsSchema>;

export interface ResolvedWorkspaceSettings extends WorkspaceSettings {
  configured: boolean;
}

export function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function detectTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
