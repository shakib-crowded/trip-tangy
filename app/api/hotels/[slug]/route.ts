import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { parseDate } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";
import RoomInventory from "@/models/RoomInventory";
import RoomType from "@/models/RoomType";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { slug } = await params;
  const checkInValue = request.nextUrl.searchParams.get("checkIn");
  const checkOutValue = request.nextUrl.searchParams.get("checkOut");
  const hasDates = Boolean(checkInValue || checkOutValue);
  const checkIn = checkInValue ? parseDate(checkInValue) : null;
  const checkOut = checkOutValue ? parseDate(checkOutValue) : null;

  if (
    hasDates &&
    (!checkIn ||
      !checkOut ||
      checkOut <= checkIn ||
      (checkOut.getTime() - checkIn.getTime()) / 86400000 > 365)
  ) {
    return NextResponse.json(
      { message: "Choose a valid check-in and check-out date." },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    const hotel = await Hotel.findOne({ slug, status: "published" })
      .select(
        "partnerId name slug description propertyType starRating images amenities address checkInTime checkOutTime policies",
      )
      .lean();
    if (!hotel) {
      return NextResponse.json({ message: "Hotel not found." }, { status: 404 });
    }

    const rooms = await RoomType.find({
      hotelId: hotel._id,
      partnerId: hotel.partnerId,
      status: "active",
    })
      .select(
        "name description images bedType maxAdults maxChildren maxOccupancy roomSize totalRooms basePrice amenities mealPlan",
      )
      .sort({ basePrice: 1 })
      .lean();
    const nights =
      checkIn && checkOut
        ? Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000)
        : 0;
    const inventory = nights
      ? await RoomInventory.find({
          hotelId: hotel._id,
          partnerId: hotel.partnerId,
          roomTypeId: { $in: rooms.map((room) => room._id) },
          date: { $gte: checkIn, $lt: checkOut },
        })
          .select("roomTypeId date totalRooms availableRooms price isClosed minStay")
          .lean()
      : [];
    const inventoryByRoomAndDate = new Map(
      inventory.map((entry) => [
        `${entry.roomTypeId.toString()}:${entry.date.toISOString().slice(0, 10)}`,
        entry,
      ]),
    );

    return NextResponse.json({
      hotel: {
        _id: hotel._id.toString(),
        slug: hotel.slug,
        name: hotel.name,
        description: hotel.description,
        propertyType: hotel.propertyType,
        starRating: hotel.starRating,
        images: [...hotel.images]
          .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
          .map((image: { url: string; alt: string; isPrimary: boolean }) => ({
            url: image.url,
            alt: image.alt,
          })),
        amenities: hotel.amenities,
        address: hotel.address,
        checkInTime: hotel.checkInTime,
        checkOutTime: hotel.checkOutTime,
        policies: hotel.policies,
      },
      rooms: rooms.map((room) => {
        const nightlyInventory = Array.from({ length: nights }, (_, index) => {
          const date = new Date(checkIn!);
          date.setUTCDate(date.getUTCDate() + index);
          return inventoryByRoomAndDate.get(
            `${room._id.toString()}:${date.toISOString().slice(0, 10)}`,
          );
        });
        const complete = nights > 0 && nightlyInventory.every(Boolean);
        const availableRooms =
          nights && complete
            ? Math.min(
                ...nightlyInventory.map((entry) => entry?.availableRooms ?? 0),
              )
            : room.totalRooms;
        const nightlyRates = nightlyInventory.map(
          (entry) => entry?.price ?? room.basePrice,
        );

        return {
          _id: room._id.toString(),
          name: room.name,
          description: room.description,
          bedType: room.bedType,
          maxAdults: room.maxAdults,
          maxChildren: room.maxChildren,
          maxOccupancy: room.maxOccupancy,
          roomSize: room.roomSize,
          totalRooms: room.totalRooms,
          basePrice: room.basePrice,
          amenities: room.amenities,
          images: room.images.map((image: { url: string }) => image.url),
          mealPlan: room.mealPlan,
          available:
            nights > 0 &&
            complete &&
            nightlyInventory.every((entry) => !entry?.isClosed) &&
            availableRooms > 0,
          availableRooms,
          minStay: Math.max(
            1,
            ...nightlyInventory.map((entry) => entry?.minStay ?? 1),
          ),
          nightlyRates: nights ? nightlyRates : [room.basePrice],
        };
      }),
    });
  } catch (error) {
    console.error("Public hotel detail error:", error);
    return NextResponse.json(
      { message: "Unable to load this hotel right now." },
      { status: 500 },
    );
  }
}
