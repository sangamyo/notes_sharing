"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const isRegister = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setPending(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
    const payload: unknown = await response.json();
    setPending(false);
    if (!response.ok) { setError(typeof payload === "object" && payload !== null && "error" in payload ? String(payload.error) : "Unable to continue."); return; }
    router.push("/notes/new");
  }

  return <main className="flex min-h-screen items-center justify-center p-4"><Card className="w-full max-w-sm bg-[var(--bg-surface)]"><CardHeader><CardTitle>{isRegister ? "Create your account" : "Welcome back"}</CardTitle><CardDescription>{isRegister ? "Start sharing secure, expiring notes." : "Sign in to manage your notes."}</CardDescription></CardHeader><CardContent><form onSubmit={submit} className="space-y-4"><div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div><div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" minLength={isRegister ? 8 : 1} required /></div>{error && <p className="text-sm text-[var(--state-error)]">{error}</p>}<Button className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)]" disabled={pending}>{pending ? "Please wait..." : isRegister ? "Create account" : "Sign in"}</Button></form><p className="mt-4 text-center text-sm text-[var(--text-muted)]">{isRegister ? "Already have an account?" : "Need an account?"} <Link className="text-[var(--accent-primary)]" href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Register"}</Link></p></CardContent></Card></main>;
}
