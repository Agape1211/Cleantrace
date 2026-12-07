import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

export default function HowItWorksPage() {
  return <div><PublicHeader /><main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-16 lg:px-8"><p className="text-sm font-bold uppercase tracking-wider text-cyan-700">How it works</p><h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-[#07111f]">A controlled path from public evidence to removal assistance.</h1><div className="mt-12 grid gap-5 md:grid-cols-3">{[["1", "Register", "Add authorized reference media or public URLs to a private protection workspace."], ["2", "Review", "Discover candidates and review every similarity signal or availability change."], ["3", "Respond", "Generate a request draft, confirm authorization, and track the external response."]].map(([n,t,d]) => <article key={n} className="rounded-lg border border-slate-200 p-6"><span className="grid size-9 place-items-center rounded-md bg-[#07111f] text-xs font-bold text-cyan-300">{n}</span><h2 className="mt-5 font-bold text-[#07111f]">{t}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{d}</p></article>)}</div><Link href="/register" className="mt-10 inline-flex h-11 items-center rounded-md bg-[#07111f] px-5 text-sm font-bold text-white">Create a workspace</Link></main><PublicFooter /></div>;
}
