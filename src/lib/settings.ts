import { z } from "zod";

import { CURRENCIES } from "@/lib/constants";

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
  currency: z.enum(CURRENCIES),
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
