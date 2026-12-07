import Link from "next/link";
import { ArrowRight, BellRing, CheckCircle2, FileCheck2, Fingerprint, LockKeyhole, Radar, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

const capabilities = [
  { icon: Fingerprint, title: "Protect", text: "Create reference records for authorized content while keeping the original media out of public view." },
  { icon: Radar, title: "Detect", text: "Use supported public sources to find possible copies and document each reviewable candidate." },
  { icon: FileCheck2, title: "Respond", text: "Organize evidence, prepare reporting drafts, and track legitimate platform responses." },
  { icon: BellRing, title: "Monitor", text: "Schedule rechecks and receive notifications about availability changes or reappearances." },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main>
        <section className="relative overflow-hidden border-b border-slate-800 bg-[#07111f] text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_0.85fr] lg:px-8 lg:py-24">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200"><ShieldCheck size={14} /> Survivor-first digital protection</div>
              <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Protect dignity. Restore digital control.</h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">CleanTrace helps people respond to non-consensual intimate image and video abuse through privacy-preserving evidence, candidate review, reporting guidance, and continued monitoring.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#39c6d8] px-5 text-sm font-bold text-[#07111f] hover:bg-[#67d7e5]">Start protecting your presence <ArrowRight size={16} /></Link>
                <Link href="/how-it-works" className="inline-flex h-12 items-center justify-center rounded-md border border-white/20 px-5 text-sm font-semibold text-white hover:bg-white/10">Explore how it works</Link>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0d1b2d] p-3 shadow-2xl shadow-black/30">
              <div className="rounded-md border border-white/10 bg-[#081423]">
                <div className="flex h-11 items-center justify-between border-b border-white/10 px-4"><div className="flex gap-1.5"><span className="size-2 rounded-full bg-slate-600" /><span className="size-2 rounded-full bg-slate-600" /><span className="size-2 rounded-full bg-slate-600" /></div><span className="text-[11px] font-medium text-slate-500">CleanTrace Console</span></div>
                <div className="p-5">
                  <div className="grid grid-cols-3 gap-3">{[["Active cases", "3"], ["Discoveries", "12"], ["Monitoring", "8"]].map(([label, value]) => <div key={label} className="rounded-md border border-white/10 bg-white/[0.03] p-3"><p className="text-xl font-bold text-white">{value}</p><p className="mt-1 text-[10px] text-slate-400">{label}</p></div>)}</div>
                  <div className="mt-4 rounded-md border border-white/10 bg-white/[0.03] p-4"><p className="text-xs font-semibold text-slate-200">Recent case activity</p>{["Candidate source under review", "Platform report drafted", "Monitoring check completed"].map((item, index) => <div key={item} className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3"><span className="grid size-7 place-items-center rounded bg-cyan-400/10 text-[10px] font-bold text-cyan-300">0{index + 1}</span><p className="text-xs text-slate-300">{item}</p></div>)}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f5f8fa] py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-wider text-cyan-700">Protection workspace</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-[#07111f]">One place to investigate and respond</h2></div><div className="mt-10 grid overflow-hidden rounded-lg border border-slate-200 bg-slate-200 md:grid-cols-2 lg:grid-cols-4">{capabilities.map((item) => <article key={item.title} className="bg-white p-6"><item.icon className="text-cyan-700" size={24} /><h3 className="mt-5 font-bold text-[#07111f]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p></article>)}</div></div></section>

        <section className="py-20"><div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-2 lg:px-8"><div><p className="text-sm font-bold uppercase tracking-wider text-cyan-700">How it works</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-[#07111f]">Evidence-led from discovery to response</h2></div><div className="grid gap-5">{[["01", "Register authorized content", "Create a protected asset and declare your ownership or authority."], ["02", "Discover and verify", "Submit public URLs or search terms, then review candidate matches."], ["03", "Prepare and track", "Draft a removal request, provide explicit authorization, and track every response."]].map(([number, title, text]) => <div key={number} className="flex gap-4 border-b border-slate-200 pb-5"><span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#07111f] text-xs font-bold text-cyan-300">{number}</span><div><h3 className="font-bold text-[#07111f]">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{text}</p></div></div>)}</div></div></section>

        <section className="border-y border-slate-200 bg-[#f5f8fa] py-16"><div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-3 lg:px-8">{[
          { icon: LockKeyhole, title: "Private by design", text: "Sensitive media stays in private storage with role-controlled access." },
          { icon: ShieldCheck, title: "Tanzania first", text: "Designed for Tanzania with expandability for future jurisdictions." },
          { icon: CheckCircle2, title: "Human authorization", text: "Consequential actions remain under explicit, auditable user control." },
        ].map((item) => <div key={item.title} className="flex gap-4"><item.icon className="shrink-0 text-cyan-700" size={22} /><div><h3 className="font-bold text-[#07111f]">{item.title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{item.text}</p></div></div>)}</div></section>

        <section className="bg-[#07111f] py-16 text-white"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 md:flex-row md:items-center lg:px-8"><div><h2 className="text-2xl font-bold">Start with one public URL or protected asset.</h2><p className="mt-2 text-sm text-slate-400">Create a workspace and build your evidence trail from the start.</p></div><Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-md bg-[#39c6d8] px-5 text-sm font-bold text-[#07111f]">Create free workspace <ArrowRight size={16} /></Link></div></section>
      </main>
      <PublicFooter />
    </div>
  );
}
