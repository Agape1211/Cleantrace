"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage("");
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
    if (authError) setError(authError.message);
    else setMessage("Check your email to verify the account before signing in.");
  }

  return <main className="grid min-h-screen place-items-center bg-[#f5f8fa] px-5"><div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-7 shadow-sm"><Link href="/" className="flex items-center gap-2 font-bold text-[#07111f]"><ShieldCheck className="text-cyan-700" />CleanTrace</Link><h1 className="mt-8 text-2xl font-bold text-[#07111f]">Create your workspace</h1><form onSubmit={submit} className="mt-6 grid gap-4"><label className="grid gap-2 text-sm font-semibold text-slate-700">Full name<input value={name} onChange={(event) => setName(event.target.value)} required className="h-11 rounded-md border border-slate-300 px-3" /></label><label className="grid gap-2 text-sm font-semibold text-slate-700">Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="h-11 rounded-md border border-slate-300 px-3" /></label><label className="grid gap-2 text-sm font-semibold text-slate-700">Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={8} required className="h-11 rounded-md border border-slate-300 px-3" /></label>{error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}{message && <p className="rounded-md bg-cyan-50 px-3 py-2 text-sm text-cyan-800">{message}</p>}<button className="mt-2 h-11 rounded-md bg-[#07111f] text-sm font-bold text-white">Create workspace</button></form><p className="mt-5 text-center text-sm text-slate-600">Already have an account? <Link href="/login" className="font-semibold text-cyan-700">Log in</Link></p></div></main>;
}
