import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getPartnerPortalSession, imageList, isRecord, optionalText, stringList, text } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";
import Destination from "@/models/Destination";

const propertyTypes = [
  "hotel",
  "resort",
  "guest_house",
  "hostel",
  "homestay",
  "villa",
  "apartment",
] as const;

function sessionError(verified: boolean) {
  return NextResponse.json(
    { message: verified ? "Unauthorized" : "Your partner profile is awaiting verification" },
    { status: verified ? 401 : 403 },
  );
}

export async function GET(request: NextRequest) {
  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return sessionError(true);
    if (session.verificationStatus !== "verified") return sessionError(false);

    const hotels = await Hotel.find({ partnerId: session.partnerId })
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean();
    return NextResponse.json({ hotels });
  } catch (error) {
    console.error("Partner hotel list error:", error);
    return NextResponse.json({ message: "Unable to load properties" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) {
    return NextResponse.json({ message: "Invalid property details" }, { status: 400 });
  }

  const name = text(body.name, 120);
  const description = text(body.description, 10000);
  const propertyType = body.propertyType;
  const addressLine1 = text(body.addressLine1, 200);
  const city = text(body.city, 100);
  const state = text(body.state, 100);
  const pincode = text(body.pincode, 20);
  const country = text(body.country, 100);
  const images = imageList(body.images);
  const amenities = body.amenities === undefined ? [] : stringList(body.amenities);
  const checkInTime = optionalText(body.checkInTime, 5) || "14:00";
  const checkOutTime = optionalText(body.checkOutTime, 5) || "11:00";
  const hasLatitude = body.latitude !== undefined && body.latitude !== null && body.latitude !== "";
  const hasLongitude = body.longitude !== undefined && body.longitude !== null && body.longitude !== "";
  const latitude = hasLatitude ? Number(body.latitude) : null;
  const longitude = hasLongitude ? Number(body.longitude) : null;
  const starRating =
    body.starRating === "" || body.starRating === null || body.starRating === undefined
      ? null
      : Number(body.starRating);
  const destinationId =
    typeof body.destinationId === "string" && /^[a-f\d]{24}$/i.test(body.destinationId)
      ? body.destinationId
      : null;
  if (
    body.destinationId !== undefined &&
    body.destinationId !== null &&
    body.destinationId !== "" &&
    !destinationId
  ) {
    return NextResponse.json({ message: "Choose a valid destination" }, { status: 400 });
  }

  if (
    !name ||
    !description ||
    typeof propertyType !== "string" ||
    !propertyTypes.includes(propertyType as (typeof propertyTypes)[number]) ||
    !addressLine1 ||
    !city ||
    !state ||
    !pincode ||
    !country ||
    !images ||
    !amenities ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(checkInTime) ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(checkOutTime) ||
    hasLatitude !== hasLongitude ||
    (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
    (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) ||
    (starRating !== null &&
      (!Number.isInteger(starRating) || starRating < 1 || starRating > 5))
  ) {
    return NextResponse.json(
      { message: "Complete the required property fields with valid values" },
      { status: 400 },
    );
  }

  const slug = `${name}-${city}`
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);

  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return sessionError(true);
    if (session.verificationStatus !== "verified") return sessionError(false);

    if (destinationId) {
      const destination = await Destination.findOne({
        _id: destinationId,
        isActive: true,
      }).select("_id").lean();
      if (!destination) {
        return NextResponse.json({ message: "Choose a valid destination" }, { status: 400 });
      }
    }

    const hotel = await Hotel.create({
      partnerId: session.partnerId,
      name,
      slug: `${slug || "property"}-${randomUUID().slice(0, 8)}`,
      destinationId,
      description,
      propertyType,
      starRating,
      images: images.map((image, index) => ({ ...image, isPrimary: index === 0 })),
      amenities,
      address: {
        addressLine1,
        addressLine2: optionalText(body.addressLine2, 200),
        landmark: optionalText(body.landmark, 200),
        city,
        state,
        country,
        pincode,
      },
      location: latitude !== null && longitude !== null ? { latitude, longitude } : {},
      checkInTime,
      checkOutTime,
      policies: {
        cancellationPolicy: optionalText(body.cancellationPolicy, 2000),
        childPolicy: optionalText(body.childPolicy, 2000),
        petPolicy: optionalText(body.petPolicy, 2000),
        smokingPolicy: optionalText(body.smokingPolicy, 2000),
        additionalInfo: optionalText(body.additionalInfo, 2000),
      },
      status: "draft",
    });
    return NextResponse.json({ hotel }, { status: 201 });
  } catch (error) {
    console.error("Partner hotel creation error:", error);
    return NextResponse.json({ message: "Unable to save this property" }, { status: 500 });
  }
}
