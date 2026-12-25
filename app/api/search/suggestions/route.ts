import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Destination from "@/models/Destination";
import Hotel from "@/models/Hotel";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ");
}

export async function GET(request: NextRequest) {
  try {
    const rawQuery = request.nextUrl.searchParams.get("q")?.trim() || "";
    if (rawQuery.length < 2) {
      return NextResponse.json({ success: true, suggestions: [] });
    }
    if (rawQuery.length > 80) {
      return NextResponse.json(
        { success: false, message: "Search query is too long." },
        { status: 400 },
      );
    }

    await connectDB();
    const query = normalize(rawQuery);
    const prefix = new RegExp(`^${escapeRegex(query)}`, "i");
    const contains = new RegExp(escapeRegex(query), "i");

    const [destinations, hotels] = await Promise.all([
      Destination.find({
        isActive: true,
        $or: [
          { normalizedName: prefix },
          { aliases: contains },
        ],
      })
        .select("name type slug city state country countryCode parentId")
        .sort({ popularity: -1, normalizedName: 1 })
        .limit(8)
        .lean(),
      Hotel.find({
        status: "published",
        $or: [
          { normalizedName: prefix },
          { name: contains },
        ],
      })
        .select("name slug address")
        .sort({ updatedAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const suggestions = [
      ...destinations.map((destination) => ({
        id: destination._id.toString(),
        name: destination.name,
        type: destination.type,
        subtitle: [destination.city, destination.state, destination.country]
          .filter((value, index, values) => value && values.indexOf(value) === index)
          .join(", "),
        slug: destination.slug,
      })),
      ...hotels.map((hotel) => ({
        id: hotel._id.toString(),
        name: hotel.name,
        type: "hotel",
        subtitle: [hotel.address?.city, hotel.address?.state, hotel.address?.country]
          .filter((value, index, values) => value && values.indexOf(value) === index)
          .join(", "),
        slug: hotel.slug,
      })),
    ];

    return NextResponse.json({ success: true, suggestions });
  } catch (error) {
    console.error("Autocomplete suggestions error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load search suggestions." },
      { status: 500 },
    );
  }
}
