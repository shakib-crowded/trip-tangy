import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession, imageList, isId, isRecord, stringList, text } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";
import RoomType from "@/models/RoomType";

type RouteContext = { params: Promise<{ hotelId: string }> };
const bedTypes = ["single", "double", "queen", "king", "twin"];
const mealPlans = ["room_only", "breakfast", "half_board", "full_board"];

function validNumber(value: unknown, min: number, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { hotelId } = await params;
  if (!isId(hotelId)) return NextResponse.json({ message: "Invalid property" }, { status: 400 });
  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const hotelExists = await Hotel.exists({ _id: hotelId, partnerId: session.partnerId });
    if (!hotelExists) return NextResponse.json({ message: "Property not found" }, { status: 404 });
    const rooms = await RoomType.find({ hotelId, partnerId: session.partnerId })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ rooms });
  } catch (error) {
    console.error("Partner room list error:", error);
    return NextResponse.json({ message: "Unable to load room types" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { hotelId } = await params;
  if (!isId(hotelId)) return NextResponse.json({ message: "Invalid property" }, { status: 400 });
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) return NextResponse.json({ message: "Invalid room details" }, { status: 400 });

  const name = text(body.name, 120);
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 5000) : "";
  const bedType = body.bedType;
  const maxAdults = validNumber(body.maxAdults, 1, 20);
  const maxChildren = validNumber(body.maxChildren ?? 0, 0, 20);
  const maxOccupancy = validNumber(body.maxOccupancy, 1, 30);
  const roomSize = body.roomSize === "" || body.roomSize === null ? null : validNumber(body.roomSize, 1, 10000);
  const totalRooms = validNumber(body.totalRooms, 1, 10000);
  const basePrice = validNumber(body.basePrice, 0, 100000000);
  const images = body.images === undefined ? [] : imageList(body.images);
  const amenities = body.amenities === undefined ? [] : stringList(body.amenities);
  const mealPlan = body.mealPlan ?? "room_only";

  const validationErrors: string[] = [];
  if (!name) validationErrors.push("Enter a room name up to 120 characters.");
  if (typeof bedType !== "string" || !bedTypes.includes(bedType)) {
    validationErrors.push("Choose a valid bed type.");
  }
  if (maxAdults === null) validationErrors.push("Max adults must be between 1 and 20.");
  if (maxChildren === null) validationErrors.push("Max children must be between 0 and 20.");
  if (maxOccupancy === null) validationErrors.push("Max occupancy must be between 1 and 30.");
  if (
    maxAdults !== null &&
    maxChildren !== null &&
    maxOccupancy !== null &&
    maxAdults + maxChildren > maxOccupancy
  ) {
    validationErrors.push("Max occupancy must be at least the combined number of adults and children.");
  }
  if (
    body.roomSize !== "" &&
    body.roomSize !== null &&
    body.roomSize !== undefined &&
    roomSize === null
  ) {
    validationErrors.push("Room size must be between 1 and 10,000 m².");
  }
  if (totalRooms === null) validationErrors.push("Total room count must be between 1 and 10,000.");
  if (basePrice === null) validationErrors.push("Base price must be between 0 and 100,000,000.");
  if (!images) validationErrors.push("Use valid image URLs (up to 20).");
  if (!amenities) validationErrors.push("Check the amenities list (up to 30 items).");
  if (typeof mealPlan !== "string" || !mealPlans.includes(mealPlan)) {
    validationErrors.push("Choose a valid meal plan.");
  }
  if (validationErrors.length > 0) {
    return NextResponse.json({ message: validationErrors.join(" ") }, { status: 400 });
  }

  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const hotel = await Hotel.findOne({ _id: hotelId, partnerId: session.partnerId }).select("_id");
    if (!hotel) return NextResponse.json({ message: "Property not found" }, { status: 404 });

    const room = await RoomType.create({
      hotelId,
      partnerId: session.partnerId,
      name,
      description,
      bedType,
      maxAdults,
      maxChildren,
      maxOccupancy,
      roomSize,
      totalRooms,
      basePrice,
      images,
      amenities,
      mealPlan,
    });
    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    console.error("Partner room creation error:", error);
    return NextResponse.json({ message: "Unable to save this room type" }, { status: 500 });
  }
}
