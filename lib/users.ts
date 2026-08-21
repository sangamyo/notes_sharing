import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
export async function registerUser(email: string, password: string) { if (await prisma.user.findUnique({ where: { email } })) return null; return prisma.user.create({ data: { email, password: await bcrypt.hash(password, 12) } }); }
export async function verifyUser(email: string, password: string) { const user = await prisma.user.findUnique({ where: { email } }); return user && await bcrypt.compare(password, user.password) ? user : null; }
