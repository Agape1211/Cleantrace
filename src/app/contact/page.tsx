import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
export default function ContactPage(){return <div><PublicHeader /><main className="mx-auto min-h-[70vh] max-w-3xl px-5 py-16 lg:px-8"><h1 className="text-4xl font-bold text-[#07111f]">Contact CleanTrace</h1><p className="mt-5 max-w-xl leading-7 text-slate-600">For account and protection-case assistance, sign in to create or update a support ticket from your workspace.</p><Link href="/register" className="mt-8 inline-flex h-11 items-center rounded-md bg-[#07111f] px-5 text-sm font-bold text-white">Create workspace</Link></main><PublicFooter /></div>}
