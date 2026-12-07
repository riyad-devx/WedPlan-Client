import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { client, db } from "./db"
import { DEFAULT_VENDOR_PLAN } from "./plans"
import { DEFAULT_PUBLIC_ROLE, ROLE_COOKIE, isPublicRole } from "./roles"

export { db }

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

function readCookie(cookieHeader: string | null, name: string) {
  if (!cookieHeader) {
    return null
  }

  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=")
    if (key === name) {
      return decodeURIComponent(rest.join("="))
    }
  }

  return null
}

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: DEFAULT_PUBLIC_ROLE,
        input: false,
      },
      plan: {
        type: "string",
        required: false,
        defaultValue: DEFAULT_VENDOR_PLAN,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          // Public sign-up can only ever create customer/vendor accounts.
          // Admin is assigned out-of-band by a trusted server process.
          const cookieRole = readCookie(
            context?.headers?.get("cookie") ?? null,
            ROLE_COOKIE
          )
          const requestedRole = isPublicRole(cookieRole)
            ? cookieRole
            : user.role

          return {
            data: {
              ...user,
              role: isPublicRole(requestedRole)
                ? requestedRole
                : DEFAULT_PUBLIC_ROLE,
            },
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return
      }

      const password =
        typeof ctx.body?.password === "string" ? ctx.body.password : ""

      if (
        password.length < 6 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password)
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 6 characters and include uppercase and lowercase letters.",
        })
      }
    }),
  },
  database: mongodbAdapter(db, {
    client,
  }),
})
