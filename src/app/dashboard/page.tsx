import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { DashboardExperience } from "@/components/dashboard/dashboard-experience";
import { getDashboardData } from "@/db/queries";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const data = await getDashboardData(session.user.id);
  const user = {
    name: session.user.name?.trim() || "Account",
    email: session.user.email ?? "",
  };

  return <DashboardExperience user={user} initialData={data} />;
}
