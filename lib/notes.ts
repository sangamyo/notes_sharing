import bcrypt from "bcryptjs";
import { AccessType, ShareType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateAccessKey, generateToken } from "@/lib/crypto";

export async function createNote(userId: string, input: { title: string; content: string; expiresAt: Date; shareType: ShareType; accessType: AccessType }) {
  const accessKey = input.accessType === "PASSWORD" ? generateAccessKey() : null;
  const keyHash = accessKey ? await bcrypt.hash(accessKey, 12) : null;
  const note = await prisma.note.create({ data: { title: input.title, content: input.content, userId, shareLink: { create: { token: generateToken(), expiresAt: input.expiresAt, shareType: input.shareType, accessType: input.accessType, keyHash } } }, include: { shareLink: true } });
  return { note, accessKey };
}

export async function getOwnedNote(userId: string, id: string) { return prisma.note.findFirst({ where: { id, userId }, include: { shareLink: true } }); }
export async function getNote(id: string) { return prisma.note.findUnique({ where: { id }, include: { shareLink: true } }); }
export async function revokeNote(id: string) { return prisma.shareLink.update({ where: { noteId: id }, data: { revokedAt: new Date() } }); }
