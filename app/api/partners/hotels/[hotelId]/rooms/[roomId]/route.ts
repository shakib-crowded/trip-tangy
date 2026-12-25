import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession, imageList, isId, isRecord, stringList, text } from "@/lib/partner-portal";
import RoomType from "@/models/RoomType";
import RoomInventory from "@/models/RoomInventory";
import HotelBooking from "@/models/HotelBooking";

type RouteContext = { params: Promise<{ hotelId: string; roomId: string }> };
const bedTypes = ["single", "double", "queen", "king", "twin"];
const mealPlans = ["room_only", "breakfast", "half_board", "full_board"];

function validNumber(value: unknown, min: number, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { hotelId, roomId } = await params;
  if (!isId(hotelId) || !isId(roomId)) return NextResponse.json({ message: "Invalid room type" }, { status: 400 });
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) return NextResponse.json({ message: "Invalid room details" }, { status: 400 });

  const set: Record<string, unknown> = {};
  const numberFields = ["maxAdults", "maxChildren", "maxOccupancy", "totalRooms", "basePrice", "roomSize"] as const;
  for (const field of numberFields) {
    if (!(field in body)) continue;
    if (field === "roomSize" && (body[field] === "" || body[field] === null)) {
      set[field] = null;
      continue;
    }
    const min = field === "maxChildren" ? 0 : field === "basePrice" ? 0 : 1;
    const max = field === "basePrice" ? 100000000 : field === "roomSize" ? 10000 : 10000;
    const value = validNumber(body[field], min, max);
    if (value === null) return NextResponse.json({ message: `Enter a valid ${field}` }, { status: 400 });
    set[field] = value;
  }
  if ("name" in body) {
    const value = text(body.name, 120);
    if (!value) return NextResponse.json({ message: "Enter a room name" }, { status: 400 });
    set.name = value;
  }
  if ("description" in body) {
    if (typeof body.description !== "string") return NextResponse.json({ message: "Enter a valid description" }, { status: 400 });
    set.description = body.description.trim().slice(0, 5000);
  }
  if ("bedType" in body) {
    if (typeof body.bedType !== "string" || !bedTypes.includes(body.bedType)) return NextResponse.json({ message: "Choose a valid bed type" }, { status: 400 });
    set.bedType = body.bedType;
  }
  if ("mealPlan" in body) {
    if (typeof body.mealPlan !== "string" || !mealPlans.includes(body.mealPlan)) return NextResponse.json({ message: "Choose a valid meal plan" }, { status: 400 });
    set.mealPlan = body.mealPlan;
  }
  if ("images" in body) {
    const value = imageList(body.images);
    if (!value) return NextResponse.json({ message: "Use valid image URLs" }, { status: 400 });
    set.images = value;
  }
  if ("amenities" in body) {
    const value = stringList(body.amenities);
    if (!value) return NextResponse.json({ message: "Check the amenities list" }, { status: 400 });
    set.amenities = value;
  }
  if ("status" in body) {
    if (body.status !== "active" && body.status !== "inactive") return NextResponse.json({ message: "Choose a valid room status" }, { status: 400 });
    set.status = body.status;
  }
  if (Object.keys(set).length === 0) return NextResponse.json({ message: "No room changes were provided" }, { status: 400 });

  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const existing = await RoomType.findOne({
      _id: roomId,
      hotelId,
      partnerId: session.partnerId,
    }).select("maxAdults maxChildren maxOccupancy");
    if (!existing) return NextResponse.json({ message: "Room type not found" }, { status: 404 });
    const maxAdults = (set.maxAdults as number | undefined) ?? existing.maxAdults;
    const maxChildren = (set.maxChildren as number | undefined) ?? existing.maxChildren;
    const maxOccupancy = (set.maxOccupancy as number | undefined) ?? existing.maxOccupancy;
    if (maxAdults + maxChildren > maxOccupancy) {
      return NextResponse.json({ message: "Room occupancy must accommodate the maximum adults and children" }, { status: 400 });
    }
    if (typeof set.totalRooms === "number") {
      const allocatedInventory = await RoomInventory.exists({
        roomTypeId: roomId,
        partnerId: session.partnerId,
        totalRooms: { $gt: set.totalRooms },
      });
      if (allocatedInventory) {
        return NextResponse.json(
          { message: "Reduce the room allotments on affected dates before lowering the room count" },
          { status: 409 },
        );
      }
    }
    const room = await RoomType.findOneAndUpdate(
      { _id: roomId, hotelId, partnerId: session.partnerId },
      { $set: set },
      { new: true, runValidators: true },
    );
    if (!room) return NextResponse.json({ message: "Room type not found" }, { status: 404 });
    return NextResponse.json({ room });
  } catch (error) {
    console.error("Partner room update error:", error);
    return NextResponse.json({ message: "Unable to update this room type" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { hotelId, roomId } = await params;
  if (!isId(hotelId) || !isId(roomId)) return NextResponse.json({ message: "Invalid room type" }, { status: 400 });
  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const room = await RoomType.findOneAndUpdate(
      { _id: roomId, hotelId, partnerId: session.partnerId },
      { $set: { status: "inactive" } },
      { new: true },
    );
    if (!room) return NextResponse.json({ message: "Room type not found" }, { status: 404 });
    await RoomInventory.updateMany(
      { roomTypeId: roomId, partnerId: session.partnerId },
      { $set: { isClosed: true } },
    );
    const bookings = await HotelBooking.countDocuments({
      partnerId: session.partnerId,
      "rooms.roomTypeId": roomId,
    });
    return NextResponse.json({
      message: bookings
        ? "Room type deactivated. Its booking history has been retained."
        : "Room type deactivated.",
      room,
    });
  } catch (error) {
    console.error("Partner room deactivation error:", error);
    return NextResponse.json({ message: "Unable to deactivate this room type" }, { status: 500 });
  }
}
