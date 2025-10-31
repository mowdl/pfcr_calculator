import type { ReactNode } from "react";
import { Navbar } from "@/components/navbar";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {

  const session = await auth.api.getSession({
    headers: await headers()
  })

  if (!session) {
    redirect("/login");
  }

  return (
    <main>
      <Navbar />
      {children}
    </main>
  );
}
