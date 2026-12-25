
import { Schema, models, model } from "mongoose";

const HotelSchema = new Schema(
  {
    partnerId: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    normalizedName: {
      type: String,
      trim: true,
      index: true,
    },

    destinationId: {
      type: Schema.Types.ObjectId,
      ref: "Destination",
      default: null,
      index: true,
    },

    description: {
      type: String,
      required: true,
    },

    propertyType: {
      type: String,
      enum: [
        "hotel",
        "resort",
        "guest_house",
        "hostel",
        "homestay",
        "villa",
        "apartment",
      ],
      required: true,
    },

    starRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: "" },
        isPrimary: { type: Boolean, default: false },
      },
    ],

    amenities: [{
      type: String,
      trim: true,
    }],

    address: {
      addressLine1: { type: String, required: true },
      addressLine2: { type: String, default: "" },
      landmark: { type: String, default: "" },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, default: "India" },
      pincode: { type: String, required: true },
    },

    location: {
      latitude: Number,
      longitude: Number,
    },

    checkInTime: {
      type: String,
      default: "14:00",
    },

    checkOutTime: {
      type: String,
      default: "11:00",
    },

    policies: {
      cancellationPolicy: { type: String, default: "" },
      childPolicy: { type: String, default: "" },
      petPolicy: { type: String, default: "" },
      smokingPolicy: { type: String, default: "" },
      additionalInfo: { type: String, default: "" },
    },

    status: {
      type: String,
      enum: [
        "draft",
        "pending_review",
        "published",
        "rejected",
        "inactive",
      ],
      default: "draft",
      index: true,
    },

    rejectionReason: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

HotelSchema.index({ partnerId: 1, status: 1 });
HotelSchema.index({ "address.city": 1, status: 1 });
HotelSchema.index({ destinationId: 1, status: 1 });
HotelSchema.index({ status: 1, normalizedName: 1 });

HotelSchema.pre("validate", function () {
  if (this.name) {
    this.normalizedName = String(this.name)
      .trim()
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ");
  }
});

const Hotel =
  models.Hotel || model("Hotel", HotelSchema);

export default Hotel;
