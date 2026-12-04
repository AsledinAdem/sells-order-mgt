import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { LoginScreen } from "@/components/auth/login-screen";
import { getProviderAvailability } from "@/lib/auth-providers";
import { getDemoAccount } from "@/lib/demo-account";

export const metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();

  // Only skip the sign-in screen when the session is actually usable. A stale
  // JWT from an older build may carry a user without an id, which the dashboard
  // rejects; redirecting on that would bounce forever between /login and
  // /dashboard.
  if (session?.user?.id) {
    redirect("/dashboard");
  }

  const { error } = await searchParams;

  return (
    <LoginScreen
      demo={getDemoAccount()}
      providers={getProviderAvailability()}
      initialError={error}
    />
  );
}
