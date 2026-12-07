"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    const supabase = createClient();
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback` });
    if (authError) setError(authError.message);
    else setMessage("If an account exists, a reset link has been sent.");
  }

  return <main className="grid min-h-screen place-items-center bg-[#f5f8fa] px-5"><div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-7"><Link href="/" className="flex items-center gap-2 font-bold text-[#07111f]"><ShieldCheck className="text-cyan-700" />CleanTrace</Link><h1 className="mt-8 text-2xl font-bold text-[#07111f]">Reset your password</h1><form onSubmit={submit} className="mt-6 grid gap-4"><label className="grid gap-2 text-sm font-semibold text-slate-700">Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="h-11 rounded-md border border-slate-300 px-3" /></label>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}{message && <p className="text-sm text-cyan-800">{message}</p>}<button className="h-11 rounded-md bg-[#07111f] text-sm font-bold text-white">Send reset link</button></form></div></main>;
}
