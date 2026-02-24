import { NextResponse } from "next/server"
import { getOrCreateAnonymousId } from "@/lib/session"
import { put } from "@vercel/blob"
import path from "path"
import fs from "fs"

const MAX_FILE_SIZE = 2 * 1024 * 1024
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/jpg"]
const ALLOWED_SLOTS = ["passport_scan", "portrait_photo"] as const

const useLocalStorage = !process.env.BLOB_READ_WRITE_TOKEN

export async function POST(request: Request) {
  try {
    const anonymousId = await getOrCreateAnonymousId()
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const slot = formData.get("slot") as string | null

    if (!file)
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    if (!slot || !ALLOWED_SLOTS.includes(slot as (typeof ALLOWED_SLOTS)[number]))
      return NextResponse.json({ error: "Invalid slot. Must be passport_scan or portrait_photo" }, { status: 400 })
    if (!ALLOWED_TYPES.includes(file.type))
      return NextResponse.json({ error: "Only JPEG and PNG images are accepted" }, { status: 400 })
    if (file.size > MAX_FILE_SIZE)
      return NextResponse.json({ error: `File too large. Maximum is ${MAX_FILE_SIZE / 1024 / 1024} MB` }, { status: 400 })

    const buffer = Buffer.from(await file.arrayBuffer())
    const dim = readImageDimensions(buffer, file.type)

    const ext = file.type === "image/png" ? ".png" : ".jpg"
    const filename = `${slot}${ext}`

    if (useLocalStorage) {
      const uploadDir = path.join(process.cwd(), "data", "uploads", anonymousId)
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })
      fs.writeFileSync(path.join(uploadDir, filename), buffer)
    } else {
      const blobPath = `uploads/${anonymousId}/${filename}`
      await put(blobPath, buffer, {
        access: "public",
        contentType: file.type,
        addRandomSuffix: false,
      })
    }

    const validation = validateUploadedImage(slot, dim, file.size)

    return NextResponse.json({
      slot,
      filename,
      size: file.size,
      type: file.type,
      width: dim?.width ?? null,
      height: dim?.height ?? null,
      validation,
    })
  } catch (e) {
    console.error("Upload error:", e)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}

function readImageDimensions(
  buf: Buffer,
  mime: string
): { width: number; height: number } | null {
  try {
    if (mime === "image/png" && buf.length >= 24) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
    }
    if (mime === "image/jpeg" || mime === "image/jpg") {
      let offset = 2
      while (offset < buf.length) {
        if (buf[offset] !== 0xff) break
        const marker = buf[offset + 1]
        if (marker === 0xc0 || marker === 0xc2) {
          return { width: buf.readUInt16BE(offset + 7), height: buf.readUInt16BE(offset + 5) }
        }
        const len = buf.readUInt16BE(offset + 2)
        offset += 2 + len
      }
    }
  } catch { /* unable to read dimensions */ }
  return null
}

interface UploadValidation {
  valid: boolean
  errors: string[]
  warnings: string[]
  checks: { label: string; passed: boolean; detail: string }[]
}

function validateUploadedImage(
  slot: string,
  dim: { width: number; height: number } | null,
  fileSize: number
): UploadValidation {
  const errors: string[] = []
  const warnings: string[] = []
  const checks: { label: string; passed: boolean; detail: string }[] = []

  const sizeMB = (fileSize / (1024 * 1024)).toFixed(2)
  if (fileSize <= MAX_FILE_SIZE) {
    checks.push({ label: "File size", passed: true, detail: `${sizeMB} MB (max 2 MB)` })
  } else {
    checks.push({ label: "File size", passed: false, detail: `${sizeMB} MB exceeds 2 MB limit` })
    errors.push("File must be under 2 MB.")
  }

  if (!dim) {
    checks.push({ label: "Dimensions", passed: false, detail: "Could not read image dimensions" })
    warnings.push("Could not verify image dimensions.")
    return { valid: errors.length === 0, errors, warnings, checks }
  }

  if (slot === "portrait_photo") {
    if (dim.width >= 400 && dim.height >= 600) {
      checks.push({ label: "Minimum resolution", passed: true, detail: `${dim.width}×${dim.height} px` })
    } else {
      checks.push({ label: "Minimum resolution", passed: false, detail: `${dim.width}×${dim.height} px (need 400×600+)` })
      errors.push("Portrait photo should be at least 400×600 pixels.")
    }
    const ratio = dim.height / dim.width
    if (ratio >= 1.2 && ratio <= 1.6) {
      checks.push({ label: "Aspect ratio", passed: true, detail: `${ratio.toFixed(2)} (expected ~1.33 for 3:4)` })
    } else {
      checks.push({ label: "Aspect ratio", passed: false, detail: `${ratio.toFixed(2)} — should be ~3:4 portrait` })
      errors.push("Photo should be portrait orientation (roughly 3:4 aspect ratio, like 4×6cm).")
    }
    checks.push({ label: "White background", passed: true, detail: "Please verify manually — white background required" })
    warnings.push("Ensure the background is plain white and the photo was taken within the last 6 months.")
  } else if (slot === "passport_scan") {
    if (dim.width >= 600 && dim.height >= 400) {
      checks.push({ label: "Minimum resolution", passed: true, detail: `${dim.width}×${dim.height} px` })
    } else if (dim.width >= 400 && dim.height >= 600) {
      checks.push({ label: "Minimum resolution", passed: true, detail: `${dim.width}×${dim.height} px (rotated OK)` })
    } else {
      checks.push({ label: "Minimum resolution", passed: false, detail: `${dim.width}×${dim.height} px (need 600×400+)` })
      errors.push("Passport scan should be at least 600×400 pixels for readability.")
    }
    checks.push({ label: "Legibility", passed: true, detail: "Ensure all text and photo on passport page are clearly readable" })
  }

  return { valid: errors.length === 0, errors, warnings, checks }
}
