"use client";
import Link from "next/link"; import { useRouter } from "next/navigation"; import { Button } from "@/components/ui/button";
export function AppNav() { const router = useRouter(); async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); } return <header className="h-14 border-b bg-[var(--bg-surface)]"><div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4"><Link href="/notes/new" className="font-semibold">Secure Notes</Link><Button variant="outline" onClick={logout}>Log out</Button></div></header>; }
