import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import { getUserById } from "@/lib/users-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_FILE_BYTES = 5 * 1024 * 1024
const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 1024 * 1024
const UPLOAD_LIMIT = 10
const UPLOAD_WINDOW_MS = 5 * 60 * 1000
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
])

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
])

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

function detectImageType(buffer: Buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg"
  }

  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return "image/png"
  }

  if (
    buffer.length >= 6 &&
    buffer.subarray(0, 6).toString("ascii").startsWith("GIF8")
  ) {
    return "image/gif"
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp"
  }

  return null
}

type ImgBBResponse = {
  success?: boolean
  data?: {
    url?: string
    display_url?: string
    delete_url?: string
    thumb?: { url?: string }
  }
  error?: { message?: string }
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return fail("Please sign in to upload images.", 401)
  }

  const user = await getUserById(session.user.id)

  if (!user) {
    return fail("Please sign in to upload images.", 401)
  }

  if (user.isBlocked) {
    return fail("This account has been blocked. Please contact support.", 403)
  }

  // Uploads hit ImgBB with a server-side key, so they are limited per account.
  const limit = rateLimit(
    `upload:${session.user.id}`,
    UPLOAD_LIMIT,
    UPLOAD_WINDOW_MS
  )

  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many uploads. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    )
  }

  const apiKey = process.env.IMGBB_API_KEY

  if (!apiKey) {
    return fail("Image uploads are not configured on this server.", 500)
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0)
  if (contentLength > MAX_REQUEST_BYTES) {
    return fail(
      "The uploaded image is too large. Use an image under 5 MB.",
      413
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return fail("The upload request could not be read.", 400)
  }

  const file = formData.get("file")

  if (!file || typeof file === "string") {
    return fail("Choose an image to upload.", 400)
  }

  const mimeType = file.type === "image/jpg" ? "image/jpeg" : file.type

  if (!ALLOWED_TYPES.has(mimeType)) {
    return fail("Please upload a JPG, PNG, WebP, or GIF image.", 415)
  }

  if (file.size === 0) {
    return fail("The selected image is empty.", 400)
  }

  if (file.size > MAX_FILE_BYTES) {
    return fail(
      "The uploaded image is too large. Use an image under 5 MB.",
      413
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const detectedType = detectImageType(buffer)

  if (!detectedType || detectedType !== mimeType) {
    return fail(
      "That file does not look like a valid JPG, PNG, WebP, or GIF image.",
      415
    )
  }

  const baseName =
    file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^\w-]+/g, "-")
      .slice(0, 80) || "wedplan-profile"
  const body = new URLSearchParams({
    image: buffer.toString("base64"),
    name: baseName,
  })

  let response: Response
  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(20_000),
      }
    )
  } catch {
    return fail(
      "The image service could not be reached. Please try again.",
      502
    )
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ImgBBResponse | null

  if (!response.ok || !payload?.success || !payload.data?.url) {
    return fail(
      payload?.error?.message ||
        "The image service could not accept this file. Please try another image.",
      502
    )
  }

  return NextResponse.json({
    url: payload.data.url,
    displayUrl: payload.data.display_url ?? payload.data.url,
    thumbUrl: payload.data.thumb?.url ?? payload.data.url,
    deleteUrl: payload.data.delete_url ?? null,
  })
}
