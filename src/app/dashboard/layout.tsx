import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import { isLocalTestIdentityEnabled } from '@/lib/api/identity';
import { createClient } from "@/lib/supabase/server";
import { headers } from 'next/headers';
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
  const localVerification = isLocalTestIdentityEnabled(requestHeaders.get('host'));
  let user = null;
  try {
    const supabase = await createClient();
    const result = await supabase.auth.getUser();
    user = result.data.user;
  } catch {
    user = null;
  }
  if (!user && !localVerification) redirect("/login?redirect=/dashboard");

  return (
    <>
      <Navbar />
      <Sidebar />
      <main className="pt-32 md:ml-64 md:pt-16">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </main>
    </>
  );
}
