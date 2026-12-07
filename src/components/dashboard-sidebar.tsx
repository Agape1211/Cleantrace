import Link from "next/link";
import { Bell, BriefcaseBusiness, Eye, FolderLock, LayoutDashboard, MapPin, Radio, ShieldCheck, LifeBuoy } from "lucide-react";

const links = [
  ["Overview", "/dashboard", LayoutDashboard],
  ["Cases", "/dashboard/cases", BriefcaseBusiness],
  ["Discoveries", "/dashboard/discoveries", Eye],
  ["Protected assets", "/dashboard/protected-assets", FolderLock],
  ["Media provenance", "/dashboard/provenance", MapPin],
  ["Monitoring", "/dashboard/monitoring", Radio],
  ["Notifications", "/dashboard/notifications", Bell],
  ["Support", "/contact", LifeBuoy],
];

export function DashboardSidebar() {
  return <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block"><div className="flex h-16 items-center border-b border-slate-200 px-5"><Link href="/dashboard" className="flex items-center gap-2 font-bold text-[#07111f]"><span className="grid size-8 place-items-center rounded-md bg-[#07111f] text-cyan-300"><ShieldCheck size={17} /></span>CleanTrace</Link></div><nav className="grid gap-1 p-3">{links.map((item) => { const [label, href, Icon] = item; const IconComponent = Icon as typeof LayoutDashboard; return <Link key={href as string} href={href as string} className="flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950"><IconComponent size={17} />{label as string}</Link>; })}</nav></aside>;
}
