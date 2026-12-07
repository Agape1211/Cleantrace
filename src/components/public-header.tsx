import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="CleanTrace home">
          <span className="grid size-9 place-items-center rounded-md bg-[#07111f] text-[#39c6d8]">
            <ShieldCheck size={20} strokeWidth={2.2} />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#07111f]">CleanTrace</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex" aria-label="Primary navigation">
          <Link href="/how-it-works" className="transition hover:text-slate-950">How it works</Link>
          <Link href="/services" className="transition hover:text-slate-950">Services</Link>
          <Link href="/pricing" className="transition hover:text-slate-950">Pricing</Link>
          <Link href="/about" className="transition hover:text-slate-950">About</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden px-3 py-2 text-sm font-semibold text-slate-700 sm:block">Log in</Link>
          <Link href="/register" className="rounded-md bg-[#07111f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#10233a]">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
