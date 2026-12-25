import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession } from "@/lib/partner-portal";

const maxImageSize = 10 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function isSupportedImage(type: string, bytes: Uint8Array) {
  if (type === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  return (
    type === "image/webp" &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

function cloudinaryMessage(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "object" &&
    data.error !== null &&
    "message" in data.error &&
    typeof data.error.message === "string"
  ) {
    return data.error.message;
  }
  return "The image could not be uploaded.";
}

export async function POST(request: NextRequest) {
  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") {
      return NextResponse.json(
        { message: "Your partner profile is awaiting verification" },
        { status: 403 },
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { message: "Image uploads are not configured. Contact the site administrator." },
        { status: 503 },
      );
    }

    const contentLength = Number(request.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > maxImageSize + 64 * 1024) {
      return NextResponse.json({ message: "Images must be 10 MB or smaller." }, { status: 413 });
    }

    const formData = await request.formData();
    const files = formData.getAll("file");
    if (files.length !== 1 || !(files[0] instanceof File)) {
      return NextResponse.json({ message: "Choose one image to upload." }, { status: 400 });
    }

    const file = files[0];
    if (file.size === 0 || file.size > maxImageSize) {
      return NextResponse.json({ message: "Images must be between 1 byte and 10 MB." }, { status: 413 });
    }
    if (!allowedImageTypes.has(file.type)) {
      return NextResponse.json(
        { message: "Use a JPG, PNG, or WebP image." },
        { status: 415 },
      );
    }
    const imageHeader = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (!isSupportedImage(file.type, imageHeader)) {
      return NextResponse.json({ message: "The selected file is not a valid supported image." }, { status: 415 });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `partner_uploads/${session.partnerId}`;
    const signatureParameters = [`folder=${folder}`, `timestamp=${timestamp}`].sort().join("&");
    const signature = createHash("sha1")
      .update(`${signatureParameters}${apiSecret}`)
      .digest("hex");
    const cloudinaryForm = new FormData();
    cloudinaryForm.append("file", file, file.name);
    cloudinaryForm.append("api_key", apiKey);
    cloudinaryForm.append("timestamp", String(timestamp));
    cloudinaryForm.append("folder", folder);
    cloudinaryForm.append("signature", signature);

    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: "POST", body: cloudinaryForm, cache: "no-store" },
    );
    const data: unknown = await cloudinaryResponse.json().catch(() => null);
    if (
      !cloudinaryResponse.ok ||
      typeof data !== "object" ||
      data === null ||
      !("secure_url" in data) ||
      typeof data.secure_url !== "string"
    ) {
      console.error("Partner Cloudinary upload failed:", cloudinaryResponse.status);
      return NextResponse.json(
        { message: cloudinaryMessage(data) },
        { status: 502 },
      );
    }

    return NextResponse.json({
      image: {
        url: data.secure_url,
        alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      },
    });
  } catch (error) {
    console.error("Partner image upload error:", error);
    return NextResponse.json({ message: "Unable to upload this image" }, { status: 500 });
  }
}
