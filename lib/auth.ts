import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { getJwtToken, jwt, type JwtOptions } from "better-auth/plugins"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { client, db } from "./db"
import { DEFAULT_VENDOR_PLAN } from "./plans"
import { DEFAULT_PUBLIC_ROLE, ROLE_COOKIE, isPublicRole } from "./roles"
import { getUserById } from "./users-server"

export { db }

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

const authBaseUrl = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "")

export const JWT_COOKIE_NAME = "wedplan.jwt"
export const JWT_EXPIRES_IN_SECONDS = 600

/**
 * Shared cookie attributes. Exported so Route Handlers can refresh the cookie
 * with the exact same HttpOnly/SameSite/Path/Secure flags that signing in sets.
 */
export const jwtCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: JWT_EXPIRES_IN_SECONDS,
}

/**
 * Single source of truth for both the plugin and the cookie minting helper.
 * The cookie Max-Age matches the token lifetime so the browser stops sending
 * the cookie at the same moment the token expires.
 */
const jwtPluginOptions = {
  jwt: {
    issuer: authBaseUrl,
    audience: authBaseUrl,
    expirationTime: `${JWT_EXPIRES_IN_SECONDS}s`,
  },
  jwks: {
    keyPairConfig: { alg: "EdDSA" as const },
  },
  // Keep tokens on the server. The browser only holds the session cookie,
  // so no JWT is exposed to browser JS, localStorage or sessionStorage.
  disableSettingJwtHeader: true,
} satisfies JwtOptions

type AuthHookContext = Parameters<typeof getJwtToken>[0]
type AuthSession = NonNullable<AuthHookContext["context"]["session"]>

/**
 * Signs a fresh JWT through the installed plugin's `getJwtToken` helper, so
 * the cookie uses the exact same payload, issuer, audience and JWKS key as
 * `GET /api/auth/token`. The signing helper reads the session from the
 * endpoint context, which is `newSession` during sign-in/sign-up/OAuth
 * callback, so it is scoped onto the context for the duration of the call.
 */
async function issueJwtCookie(ctx: AuthHookContext, session: AuthSession) {
  const previousSession = ctx.context.session
  ctx.context.session = session

  try {
    const token = await getJwtToken(ctx, jwtPluginOptions)
    ctx.setCookie(JWT_COOKIE_NAME, token, jwtCookieOptions)
  } finally {
    ctx.context.session = previousSession
  }
}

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

/**
 * Single password policy shared by sign-up, change-password and password
 * reset. Better Auth only enforces `minPasswordLength`, so the uppercase and
 * lowercase rules live here.
 */
function assertPasswordPolicy(value: unknown) {
  const password = typeof value === "string" ? value : ""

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
      // Vendors may send this at sign-up; the create hook drops it for every
      // other role so customer sign-up is unaffected.
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      // Block status is only changed by an admin through the API server
      // (direct MongoDB write). `input: false` keeps it out of sign-up and
      // updateUser, and every guard re-reads it from MongoDB.
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      // Stripe subscription state. Written only by server code (checkout and
      // webhooks); `input: false` means a client can never set or change it,
      // just like role, plan and isBlocked.
      stripeCustomerId: {
        type: "string",
        required: false,
        input: false,
      },
      stripeSubscriptionId: {
        type: "string",
        required: false,
        input: false,
      },
      subscriptionStatus: {
        type: "string",
        required: false,
        input: false,
      },
      subscriptionCurrentPeriodEnd: {
        type: "date",
        required: false,
        input: false,
      },
      subscriptionCancelAtPeriodEnd: {
        type: "boolean",
        required: false,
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
          const role = isPublicRole(requestedRole)
            ? requestedRole
            : DEFAULT_PUBLIC_ROLE

          // The business name is a vendor-only profile field. It is dropped
          // for every other role, so customer sign-up is unaffected.
          const businessName =
            typeof user.businessName === "string"
              ? user.businessName.trim().slice(0, 120)
              : ""

          return {
            data: {
              ...user,
              role,
              businessName:
                role === "vendor" && businessName ? businessName : undefined,
            },
          }
        },
      },
    },
    session: {
      create: {
        /**
         * Blocks a new session for a blocked account. Admin blocks delete the
         * sessions that already exist, and this hook stops the same account
         * from signing back in with a password or Google.
         */
        before: async (session) => {
          const user = await getUserById(String(session.userId))

          if (user?.isBlocked) {
            throw new APIError("FORBIDDEN", {
              message: "This account has been blocked. Please contact support.",
            })
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/change-password") {
        assertPasswordPolicy(ctx.body?.newPassword)
        return
      }

      if (ctx.path === "/reset-password") {
        assertPasswordPolicy(ctx.body?.newPassword)
        return
      }

      if (ctx.path !== "/sign-up/email") {
        return
      }

      assertPasswordPolicy(ctx.body?.password)
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-out") {
        ctx.setCookie(JWT_COOKIE_NAME, "", {
          ...jwtCookieOptions,
          maxAge: 0,
        })
        return
      }

      if (ctx.context.newSession) {
        try {
          await issueJwtCookie(ctx, ctx.context.newSession)
        } catch (error) {
          ctx.context.logger.error(
            "Failed to issue wedplan.jwt cookie after sign-in",
            error
          )
        }
        return
      }

      if (
        ctx.path === "/get-session" &&
        ctx.context.session &&
        !ctx.getCookie(JWT_COOKIE_NAME)
      ) {
        try {
          await issueJwtCookie(ctx, ctx.context.session)
        } catch (error) {
          ctx.context.logger.error(
            "Failed to refresh wedplan.jwt cookie",
            error
          )
        }
      }
    }),
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [jwt(jwtPluginOptions)],
})
