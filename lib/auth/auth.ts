import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/db/prisma";
import { serverEnv } from "@/lib/env";

const trustedOrigins = Array.from(
  new Set(
    [
      serverEnv.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_APP_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined,
    ].filter((origin): origin is string => Boolean(origin))
  )
);

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  secret: serverEnv.BETTER_AUTH_SECRET,
  baseURL: serverEnv.BETTER_AUTH_URL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Instant login enabled per project configuration
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "CITIZEN",
        input: false, // Security: never allow clients to supply role during signup
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "ACTIVE",
        input: false, // Security: never allow clients to supply account status
      },
      phoneNumber: {
        type: "string",
        required: false,
      },
      preferredLocale: {
        type: "string",
        required: false,
        defaultValue: "ar",
      },
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
