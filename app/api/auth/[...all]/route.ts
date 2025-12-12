import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

/**
 * Better Auth API route handler
 * Handles all authentication endpoints (login, logout, callback, etc.)
 */
export const { POST, GET } = toNextJsHandler(auth);