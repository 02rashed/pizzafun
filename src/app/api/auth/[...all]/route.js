import { getAuth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// The ONLY Next.js server endpoint in this project: the Better Auth handler.
// All marketplace business APIs live in the Express backend.
// getAuth() ensures the Mongo connection is alive (recreating client +
// auth instance if the topology closed) before handling each request.
async function handle(request) {
  const auth = await getAuth();
  const handlers = toNextJsHandler(auth.handler);
  const handler = request.method === "POST" ? handlers.POST : handlers.GET;
  return handler(request);
}

export const GET = handle;
export const POST = handle;
