import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession, imageList, isId, isRecord, optionalText, stringList, text } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";
import HotelBooking from "@/models/HotelBooking";
import RoomType from "@/models/RoomType";
import Destination from "@/models/Destination";

type RouteContext = { params: Promise<{ hotelId: string }> };
const propertyTypes = ["hotel", "resort", "guest_house", "hostel", "homestay", "villa", "apartment"];

function invalidSession() {
  return NextResponse.json({ message: "Your partner session is not authorized" }, { status: 401 });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { hotelId } = await params;
  if (!isId(hotelId)) return NextResponse.json({ message: "Invalid property" }, { status: 400 });

  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) return NextResponse.json({ message: "Invalid property details" }, { status: 400 });

  let session;
  try {
    session = await getPartnerPortalSession(request);
  } catch (error) {
    console.error("Partner hotel session lookup error:", error);
    return NextResponse.json({ message: "Unable to verify your partner session" }, { status: 500 });
  }
  if (!session) return invalidSession();
  if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });

  const allowed: Record<string, unknown> = {};
  if ("name" in body) {
    const value = text(body.name, 120);
    if (!value) return NextResponse.json({ message: "Enter a property name" }, { status: 400 });
    allowed.name = value;
    allowed.normalizedName = value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ");
  }
  if ("description" in body) {
    const value = text(body.description, 10000);
    if (!value) return NextResponse.json({ message: "Enter a property description" }, { status: 400 });
    allowed.description = value;
  }
  if ("propertyType" in body) {
    if (typeof body.propertyType !== "string" || !propertyTypes.includes(body.propertyType)) {
      return NextResponse.json({ message: "Choose a valid property type" }, { status: 400 });
    }
    allowed.propertyType = body.propertyType;
  }
  if ("starRating" in body) {
    const value = body.starRating === "" || body.starRating === null ? null : Number(body.starRating);
    if (value !== null && (!Number.isInteger(value) || value < 1 || value > 5)) {
      return NextResponse.json({ message: "Choose a valid star rating" }, { status: 400 });
    }
    allowed.starRating = value;
  }
  if ("images" in body) {
    const value = imageList(body.images);
    if (!value) return NextResponse.json({ message: "Use valid image URLs" }, { status: 400 });
    allowed.images = value.map((image, index) => ({ ...image, isPrimary: index === 0 }));
  }
  if ("amenities" in body) {
    const value = stringList(body.amenities);
    if (!value) return NextResponse.json({ message: "Check the amenities list" }, { status: 400 });
    allowed.amenities = value;
  }
  if ("destinationId" in body) {
    const destinationId =
      body.destinationId === null || body.destinationId === ""
        ? null
        : typeof body.destinationId === "string" && /^[a-f\d]{24}$/i.test(body.destinationId)
          ? body.destinationId
          : undefined;
    if (destinationId === undefined) {
      return NextResponse.json({ message: "Choose a valid destination" }, { status: 400 });
    }
    if (destinationId) {
      const destination = await Destination.findOne({ _id: destinationId, isActive: true }).select("_id").lean();
      if (!destination) {
        return NextResponse.json({ message: "Choose a valid destination" }, { status: 400 });
      }
    }
    allowed.destinationId = destinationId;
  }
  if ("latitude" in body || "longitude" in body) {
    const latitudeEmpty = body.latitude === "" || body.latitude === null || body.latitude === undefined;
    const longitudeEmpty = body.longitude === "" || body.longitude === null || body.longitude === undefined;
    const latitude = latitudeEmpty ? null : Number(body.latitude);
    const longitude = longitudeEmpty ? null : Number(body.longitude);
    if (
      latitudeEmpty !== longitudeEmpty ||
      (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
      (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))
    ) {
      return NextResponse.json({ message: "Enter a valid latitude and longitude, or leave both blank" }, { status: 400 });
    }
    allowed.location = latitude === null || longitude === null ? {} : { latitude, longitude };
  }

  const addressFields = ["addressLine1", "addressLine2", "landmark", "city", "state", "country", "pincode"] as const;
  const addressPatch: Record<string, string> = {};
  for (const field of addressFields) {
    if (field in body) {
      const value = field === "addressLine2" || field === "landmark"
        ? optionalText(body[field], 200)
        : text(body[field], field === "addressLine1" ? 200 : 100);
      if (value === null) return NextResponse.json({ message: "Complete the required address fields" }, { status: 400 });
      addressPatch[field] = value;
    }
  }
  if (Object.keys(addressPatch).length) {
    try {
      const current = await Hotel.findOne({ _id: hotelId, partnerId: session.partnerId }).select("address");
      if (!current) return NextResponse.json({ message: "Property not found" }, { status: 404 });
      allowed.address = { ...current.toObject().address, ...addressPatch };
    } catch (error) {
      console.error("Partner hotel address lookup error:", error);
      return NextResponse.json({ message: "Unable to update this property" }, { status: 500 });
    }
  }

  for (const field of ["checkInTime", "checkOutTime"] as const) {
    if (field in body) {
      const value = text(body[field], 5);
      if (!value || !/^\d{2}:\d{2}$/.test(value)) {
        return NextResponse.json({ message: "Enter check-in and check-out times as HH:MM" }, { status: 400 });
      }
      allowed[field] = value;
    }
  }
  if ("status" in body) {
    if (body.status !== "draft") {
      return NextResponse.json({ message: "Property status can only be changed through the available actions" }, { status: 400 });
    }
    allowed.status = "draft";
  }
  for (const field of ["cancellationPolicy", "childPolicy", "petPolicy", "smokingPolicy", "additionalInfo"] as const) {
    if (field in body) allowed[`policies.${field}`] = optionalText(body[field], 2000);
  }

  if (Object.keys(allowed).length === 0) {
    return NextResponse.json({ message: "No property changes were provided" }, { status: 400 });
  }

  try {
    const hotel = await Hotel.findOneAndUpdate(
      {
        _id: hotelId,
        partnerId: session.partnerId,
        ...(allowed.status === "draft" ? { status: "inactive" } : {}),
      },
      { $set: allowed },
      { new: true, runValidators: true },
    );
    if (!hotel) return NextResponse.json({ message: "Property not found" }, { status: 404 });
    return NextResponse.json({ hotel });
  } catch (error) {
    console.error("Partner hotel update error:", error);
    return NextResponse.json({ message: "Unable to update this property" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { hotelId } = await params;
  if (!isId(hotelId)) return NextResponse.json({ message: "Invalid property" }, { status: 400 });

  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return invalidSession();
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });

    const hotel = await Hotel.findOneAndUpdate(
      { _id: hotelId, partnerId: session.partnerId },
      { $set: { status: "inactive" } },
      { new: true },
    );
    if (!hotel) return NextResponse.json({ message: "Property not found" }, { status: 404 });
    await RoomType.updateMany(
      { hotelId, partnerId: session.partnerId },
      { $set: { status: "inactive" } },
    );
    const bookings = await HotelBooking.countDocuments({ hotelId, partnerId: session.partnerId });
    return NextResponse.json({
      message: bookings
        ? "Property deactivated. Its booking history has been retained."
        : "Property deactivated.",
      hotel,
    });
  } catch (error) {
    console.error("Partner hotel deactivation error:", error);
    return NextResponse.json({ message: "Unable to deactivate this property" }, { status: 500 });
  }
}
