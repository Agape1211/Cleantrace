"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) setError(authError.message);
    else {
      router.refresh();
      router.replace("/dashboard");
    }
    setLoading(false);
  }

  return <main className="grid min-h-screen place-items-center bg-[#f5f8fa] px-5"><div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-7 shadow-sm"><Link href="/" className="flex items-center gap-2 font-bold text-[#07111f]"><ShieldCheck className="text-cyan-700" />CleanTrace</Link><h1 className="mt-8 text-2xl font-bold text-[#07111f]">Log in to CleanTrace</h1><form onSubmit={submit} className="mt-6 grid gap-4"><label className="grid gap-2 text-sm font-semibold text-slate-700">Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="h-11 rounded-md border border-slate-300 px-3" /></label><label className="grid gap-2 text-sm font-semibold text-slate-700">Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required className="h-11 rounded-md border border-slate-300 px-3" /></label>{error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}<button disabled={loading} className="mt-2 h-11 rounded-md bg-[#07111f] text-sm font-bold text-white disabled:opacity-60">{loading ? "Signing in..." : "Log in"}</button></form><div className="mt-5 flex justify-between text-sm"><Link href="/forgot-password" className="text-slate-600">Forgot password?</Link><Link href="/register" className="font-semibold text-cyan-700">Create account</Link></div></div></main>;
}
