import { NextResponse } from "next/server";
export function error(message: string, code: string, status: number, headers?: HeadersInit) { return NextResponse.json({ error: message, code }, { status, headers }); }
