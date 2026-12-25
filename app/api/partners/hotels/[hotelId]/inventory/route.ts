import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession, isId, isRecord, parseDate } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";
import RoomType from "@/models/RoomType";
import RoomInventory from "@/models/RoomInventory";

type RouteContext = { params: Promise<{ hotelId: string }> };

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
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

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const until = new Date(today);
    until.setUTCDate(until.getUTCDate() + 90);
    const inventory = await RoomInventory.find({
      hotelId,
      partnerId: session.partnerId,
      date: { $gte: today, $lt: until },
    })
      .populate("roomTypeId", "name")
      .sort({ date: 1 })
      .limit(1000)
      .lean();
    return NextResponse.json({ inventory });
  } catch (error) {
    console.error("Partner inventory list error:", error);
    return NextResponse.json({ message: "Unable to load availability" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { hotelId } = await params;
  if (!isId(hotelId)) return NextResponse.json({ message: "Invalid property" }, { status: 400 });
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) return NextResponse.json({ message: "Invalid availability details" }, { status: 400 });

  const roomTypeId = typeof body.roomTypeId === "string" ? body.roomTypeId : "";
  const from = parseDate(body.fromDate);
  const to = parseDate(body.toDate);
  const totalRooms = body.totalRooms;
  const availableRooms = body.availableRooms;
  const price = body.price;
  const minStay = body.minStay ?? 1;
  const isClosed = body.isClosed === true;

  if (
    !isId(roomTypeId) ||
    !from ||
    !to ||
    to < from ||
    !isNonNegativeInteger(totalRooms) ||
    totalRooms < 1 ||
    !isNonNegativeInteger(availableRooms) ||
    availableRooms > totalRooms ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 100000000 ||
    typeof minStay !== "number" ||
    !Number.isInteger(minStay) ||
    minStay < 1 ||
    minStay > 30 ||
    (body.isClosed !== undefined && typeof body.isClosed !== "boolean")
  ) {
    return NextResponse.json({ message: "Check the dates, room counts, price, and minimum stay" }, { status: 400 });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const days = Math.floor((to.getTime() - from.getTime()) / 86400000);
  if (from < today || days > 365) {
    return NextResponse.json({ message: "Choose dates from today through the next 365 days" }, { status: 400 });
  }

  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const roomType = await RoomType.findOne({
      _id: roomTypeId,
      hotelId,
      partnerId: session.partnerId,
      status: "active",
    }).select("_id totalRooms");
    if (!roomType) return NextResponse.json({ message: "Active room type not found" }, { status: 404 });
    if (totalRooms > roomType.totalRooms) {
      return NextResponse.json({ message: "The allotment cannot exceed the room type's total room count" }, { status: 400 });
    }

    const operations = [];
    for (let offset = 0; offset <= days; offset += 1) {
      const date = new Date(from);
      date.setUTCDate(date.getUTCDate() + offset);
      operations.push({
        updateOne: {
          filter: { roomTypeId, date },
          update: {
            $set: {
              hotelId,
              roomTypeId,
              partnerId: session.partnerId,
              totalRooms,
              availableRooms,
              price,
              isClosed,
              minStay,
            },
          },
          upsert: true,
        },
      });
    }
    await RoomInventory.bulkWrite(operations, { ordered: true });
    return NextResponse.json({ message: `Availability saved for ${operations.length} date${operations.length === 1 ? "" : "s"}` });
  } catch (error) {
    console.error("Partner inventory update error:", error);
    return NextResponse.json({ message: "Unable to save availability" }, { status: 500 });
  }
}
