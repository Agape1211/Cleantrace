import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return <div className="min-h-screen bg-[#f5f8fa] lg:flex"><DashboardSidebar /><div className="min-w-0 flex-1"><header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8"><div><p className="text-sm font-bold text-[#07111f]">Protection workspace</p><p className="text-xs text-slate-500">Personal workspace</p></div><form action="/auth/signout" method="post"><button className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Sign out</button></form></header><main className="p-5 lg:p-8">{children}</main></div></div>;
}
