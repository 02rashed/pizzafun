import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { db, mongoClient, ensureMongoEntry } from "./mongodb";

// Better Auth lives ONLY in this Next.js application. The Express backend
// has no Better Auth code; it verifies the JWTs minted by the JWT plugin
// below through the JWKS endpoint using jose.
const baseURL = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "");

const ALLOWED_SIGNUP_ROLES = ["user", "vendor"];

function buildAuth(db, mongoClient) {
  return betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["user", "vendor", "admin"],
        required: false,
        defaultValue: "user",
        input: true,
      },
      premium: {
        type: "boolean",
        required: false,
        defaultValue: false,
        // Never client-writable. Only the Express Stripe verification flow
        // may set this, by updating the user document in MongoDB directly.
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Server-side signup role security: public registration may only
        // ever produce "user" or "vendor" — never "admin" — and Premium
        // always starts false regardless of anything the client sends.
        before: async (user) => {
          const role = user.role || "user";
          if (!ALLOWED_SIGNUP_ROLES.includes(role)) {
            throw new APIError("BAD_REQUEST", {
              message: "You can only register as a user or a vendor",
            });
          }
          return { data: { ...user, role, premium: false } };
        },
      },
      update: {
        // Strip role/premium from generic profile updates so neither can be
        // changed through Better Auth's update-user endpoint. Privileged
        // changes happen only via MongoDB (admin promotion) or Express
        // Stripe verification (premium).
        before: async (user) => {
          return { data: { ...user, role: undefined, premium: undefined } };
        },
      },
    },
  },
  trustedOrigins: [
    baseURL,
    process.env.NEXT_PUBLIC_APP_URL,
  ].filter(Boolean),
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
      },
      jwks: {
        keyPairConfig: { alg: "EdDSA", crv: "Ed25519" },
      },
    }),
  ],
  });
}

export const auth = buildAuth(db, mongoClient);

// Serverless-safe accessor: verifies the Mongo entry is alive (replacing
// the client if its topology closed) and rebuilds the Better Auth instance
// whenever the underlying Mongo entry changed. Without this, one failed
// cold-start connect poisons the warm instance forever
// (MongoTopologyClosedError on every auth request).
let cachedAuth = null;
let cachedEntry = null;

export async function getAuth() {
  const entry = await ensureMongoEntry();
  if (!cachedAuth || cachedEntry !== entry) {
    cachedAuth = buildAuth(entry.db, entry.client);
    cachedEntry = entry;
  }
  return cachedAuth;
}
