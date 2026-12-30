import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "crypto";

const mongoClient = new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017/caresync");
const database = mongoClient.db(process.env.MONGODB_DB_NAME || undefined);

const isProduction = process.env.NODE_ENV === "production";
const isBuild = process.env.NEXT_PHASE === "phase-production-build";

// `next build` can run before the host environment is configured; only fail
// fast for a real production server, not during the build itself.
if (isProduction && !isBuild && !process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET must be set in production.");
}
if (isProduction && !isBuild && !process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI must be set in production.");
}

const authSecret =
  process.env.BETTER_AUTH_SECRET ||
  (isBuild ? "build-only-caresync-9f3a7c1e5b2d4a6f8c0e2b7d913a5f7c" : "development-only-secret-change-me");

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

export function checkPasswordRules(password) {
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    throw new Error("Password must include one uppercase and one lowercase letter.");
  }
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  basePath: "/api/auth",
  secret: authSecret,
  database: mongodbAdapter(database),

  // String UUIDs must match the Express API's User._id type.
  advanced: {
    database: {
      generateId: () => randomUUID(),
    },
  },

  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        returned: true,
        input: true,
      },
      isBlocked: {
        type: "boolean",
        defaultValue: false,
        returned: true,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        returned: true,
        input: false,
      },
      bio: {
        type: "string",
        required: false,
        returned: true,
        input: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    password: {
      hash: async (password) => {
        checkPasswordRules(password);
        return hashPassword(password);
      },
    },
  },

  socialProviders,

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
          isBlocked: user.isBlocked,
        }),
      },
    }),
  ],

  // Public sign-up can select patient ("user") or doctor/operator ("operator").
  // Admin privileges can NEVER be granted through registration.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === "operator" ? "operator" : "user",
            isBlocked: false,
          },
        }),
      },
    },
  },
});
