// src/app/dashboard/layout.tsx
import { auth } from "@/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardFrame from "./_components/dashboard-frame";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const cookieStore = await cookies();
  const hasBackendToken = !!cookieStore.get("access_token")?.value;

  // Allow access if user has NextAuth session OR backend SSO token
  if (!session && !hasBackendToken) {
    redirect("/login");
  }

  return <DashboardFrame>{children}</DashboardFrame>;
}
