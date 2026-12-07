import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-[#07111f] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <p className="text-lg font-bold text-white">CleanTrace</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">Protecting dignity, restoring digital control, and helping people reclaim their peace of mind.</p>
          <p className="mt-6 text-xs text-slate-500">Privacy-first digital content protection for Tanzania and beyond.</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Platform</p>
          <div className="mt-4 grid gap-3 text-sm text-slate-400">
            <Link href="/how-it-works" className="hover:text-white">How it works</Link>
            <Link href="/services" className="hover:text-white">Services</Link>
            <Link href="/pricing" className="hover:text-white">Pricing</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Legal</p>
          <div className="mt-4 grid gap-3 text-sm text-slate-400">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/privacy#cookies" className="hover:text-white">Cookies</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
