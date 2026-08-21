import { randomBytes } from "crypto";
export const generateToken = () => randomBytes(32).toString("hex");
export const generateAccessKey = () => randomBytes(16).toString("hex");
