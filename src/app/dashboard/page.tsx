import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { DashboardExperience } from "@/components/dashboard/dashboard-experience";
import { getDashboardData } from "@/db/queries";
import { getDemoDashboardData } from "@/lib/demo-data";
import { isDemoEmail } from "@/lib/demo";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = {
    name: session.user.name?.trim() || "Account",
    email: session.user.email ?? "",
  };
  const demoMode = isDemoEmail(user.email);
  const data = demoMode
    ? getDemoDashboardData()
    : await getDashboardData(session.user.id);

  return <DashboardExperience user={user} initialData={data} demoMode={demoMode} />;
}
