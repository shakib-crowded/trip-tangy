import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { parseDate } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";
import Destination from "@/models/Destination";
import RoomInventory from "@/models/RoomInventory";
import RoomType from "@/models/RoomType";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const destination =
      request.nextUrl.searchParams.get("destinationId")?.trim() ||
      request.nextUrl.searchParams.get("destination")?.trim();
    const limitValue = Number(request.nextUrl.searchParams.get("limit") || 12);
    const limit = Number.isInteger(limitValue)
      ? Math.min(Math.max(limitValue, 1), 30)
      : 12;
    const checkInValue = request.nextUrl.searchParams.get("checkIn");
    const checkOutValue = request.nextUrl.searchParams.get("checkOut");
    const hasDates = Boolean(checkInValue || checkOutValue);
    const checkIn = checkInValue ? parseDate(checkInValue) : null;
    const checkOut = checkOutValue ? parseDate(checkOutValue) : null;
    const requestedRooms = Number(request.nextUrl.searchParams.get("rooms") || 1);
    const adults = Number(request.nextUrl.searchParams.get("adults") || 1);
    const children = Number(request.nextUrl.searchParams.get("children") || 0);

    if (
      (hasDates &&
        (!checkIn ||
          !checkOut ||
          checkOut <= checkIn ||
          (checkOut.getTime() - checkIn.getTime()) / 86400000 > 90)) ||
      !Number.isInteger(requestedRooms) ||
      requestedRooms < 1 ||
      requestedRooms > 8 ||
      !Number.isInteger(adults) ||
      adults < 1 ||
      adults > 16 ||
      !Number.isInteger(children) ||
      children < 0 ||
      children > 8
    ) {
      return NextResponse.json(
        { message: "Choose valid stay dates, rooms, and guest counts." },
        { status: 400 },
      );
    }

    if (checkIn) {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      if (checkIn < today) {
        return NextResponse.json(
          { message: "Check-in must be today or a future date." },
          { status: 400 },
        );
      }
    }

    const filter: Record<string, unknown> = { status: "published" };
    if (destination) {
      const destinationId = /^[a-f\d]{24}$/i.test(destination)
        ? destination
        : null;

      if (destinationId) {
        const selected = await Destination.findOne({
          _id: destinationId,
          isActive: true,
        }).select("name type state country city location").lean();

        if (!selected) {
          filter._id = { $in: [] };
        } else {
          const childIds = await Destination.find({
            isActive: true,
            parentId: selected._id,
          }).select("_id").lean();
          const relatedIds = [selected._id, ...childIds.map((child) => child._id)];
          const addressSearches: RegExp[] = [];

          if (selected.type === "country" && selected.name) {
            addressSearches.push(new RegExp(`^${escapeRegex(selected.name)}$`, "i"));
          } else if (selected.type === "state" && (selected.state || selected.name)) {
            addressSearches.push(new RegExp(`^${escapeRegex(selected.state || selected.name)}$`, "i"));
          } else if (selected.type === "city" && (selected.city || selected.name)) {
            addressSearches.push(new RegExp(`^${escapeRegex(selected.city || selected.name)}$`, "i"));
          } else if (selected.type === "area" && selected.name) {
            addressSearches.push(new RegExp(`^${escapeRegex(selected.name)}$`, "i"));
          }

          filter.$or = [
            { destinationId: { $in: relatedIds } },
            ...(addressSearches.length
              ? selected.type === "country"
                ? [{ "address.country": addressSearches[0] }]
                : selected.type === "state"
                  ? [{ "address.state": addressSearches[0] }]
                  : selected.type === "city"
                    ? [{ "address.city": addressSearches[0] }]
                    : [{ "address.landmark": addressSearches[0] }]
              : []),
          ];
        }
      } else {
        const search = new RegExp(escapeRegex(destination), "i");
        filter.$or = [
          { name: search },
          { "address.city": search },
          { "address.state": search },
          { "address.country": search },
          { "address.landmark": search },
        ];
      }
    }

    const hotels = await Hotel.find(filter)
      .select("name slug description starRating images amenities address")
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean();
    const hotelIds = hotels.map((hotel) => hotel._id);
    const roomTypes = hotelIds.length
      ? await RoomType.find({ hotelId: { $in: hotelIds }, status: "active" })
          .select("hotelId basePrice maxAdults maxChildren maxOccupancy")
          .lean()
      : [];
    const roomsByHotel = new Map<string, { basePrice: number }[]>();
    const nights =
      checkIn && checkOut
        ? Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000)
        : 0;
    const inventory = nights && roomTypes.length
      ? await RoomInventory.find({
          hotelId: { $in: hotelIds },
          roomTypeId: { $in: roomTypes.map((room) => room._id) },
          date: { $gte: checkIn, $lt: checkOut },
        })
          .select("roomTypeId date availableRooms price isClosed minStay")
          .lean()
      : [];
    const inventoryByRoomAndDate = new Map(
      inventory.map((entry) => [
        `${entry.roomTypeId.toString()}:${entry.date.toISOString().slice(0, 10)}`,
        entry,
      ]),
    );

    for (const room of roomTypes) {
      if (
        adults > room.maxAdults * requestedRooms ||
        children > room.maxChildren * requestedRooms ||
        adults + children > room.maxOccupancy * requestedRooms
      ) {
        continue;
      }

      let nightlyRates: number[] = [];
      if (nights) {
        const nightlyInventory = Array.from({ length: nights }, (_, index) => {
          const date = new Date(checkIn!);
          date.setUTCDate(date.getUTCDate() + index);
          return inventoryByRoomAndDate.get(
            `${room._id.toString()}:${date.toISOString().slice(0, 10)}`,
          );
        });
        if (
          nightlyInventory.some(
            (entry) =>
              !entry ||
              entry.isClosed ||
              entry.availableRooms < requestedRooms ||
              entry.minStay > nights,
          )
        ) {
          continue;
        }
        nightlyRates = nightlyInventory.map((entry) => entry!.price);
      }

      const hotelId = room.hotelId.toString();
      const rooms = roomsByHotel.get(hotelId) || [];
      rooms.push({
        basePrice: nightlyRates.length
          ? Math.round(
              nightlyRates.reduce((sum, price) => sum + price, 0) /
                nightlyRates.length,
            )
          : room.basePrice,
      });
      roomsByHotel.set(hotelId, rooms);
    }

    return NextResponse.json({
      hotels: hotels
        .filter((hotel) => roomsByHotel.has(hotel._id.toString()))
        .map((hotel) => ({
        _id: hotel._id.toString(),
        slug: hotel.slug,
        name: hotel.name,
        city: hotel.address.city,
        description: hotel.description,
        starRating: hotel.starRating || 0,
        images: [...hotel.images]
          .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
          .map((image) => image.url),
        amenities: hotel.amenities,
        rooms: roomsByHotel.get(hotel._id.toString()) || [],
        isActive: true,
        })),
    });
  } catch (error) {
    console.error("Public hotel search error:", error);
    return NextResponse.json(
      { message: "Unable to load hotels right now." },
      { status: 500 },
    );
  }
}
