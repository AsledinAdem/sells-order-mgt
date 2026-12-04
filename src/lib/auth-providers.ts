export const AUTH_PROVIDERS = {
  google: {
    label: "Google",
    envKeys: ["AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"],
  },
} as const;

export type AuthProviderId = keyof typeof AUTH_PROVIDERS;

export type ProviderAvailability = Record<AuthProviderId, boolean>;

export function getProviderAvailability(): ProviderAvailability {
  return {
    google: Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET),
  };
}
