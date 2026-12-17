import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// The ONLY Next.js server endpoint in this project: the Better Auth handler.
// All marketplace business APIs live in the Express backend.
export const { GET, POST } = toNextJsHandler(auth.handler);
