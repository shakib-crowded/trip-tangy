
import { Schema, models, model } from "mongoose";

const HotelBookingSchema = new Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    partnerId: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
      index: true,
    },

    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },

    checkIn: {
      type: Date,
      required: true,
    },

    checkOut: {
      type: Date,
      required: true,
    },

    nights: {
      type: Number,
      required: true,
      min: 1,
    },

    guests: {
      adults: { type: Number, required: true, min: 1 },
      children: { type: Number, default: 0, min: 0 },
    },

    rooms: [
      {
        roomTypeId: {
          type: Schema.Types.ObjectId,
          ref: "RoomType",
          required: true,
        },

        roomName: {
          type: String,
          required: true,
        },

        quantity: {
          type: Number,
          required: true,
          min: 1,
        },

        pricePerNight: {
          type: Number,
          required: true,
          min: 0,
        },

        nightlyRates: [{
          type: Number,
          min: 0,
        }],
      },
    ],

    guestDetails: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },

    hotelSnapshot: {
      name: { type: String, required: true },
      city: { type: String, required: true },
      address: { type: String, default: "" },
      checkInTime: { type: String, default: "" },
      checkOutTime: { type: String, default: "" },
    },

    priceBreakdown: {
      subtotal: { type: Number, required: true },
      taxes: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      total: { type: Number, required: true },
      currency: { type: String, default: "INR" },
    },

    bookingStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "cancelled",
        "completed",
        "expired",
      ],
      default: "pending",
      index: true,
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "processing",
        "paid",
        "failed",
        "partially_refunded",
        "refunded",
      ],
      default: "pending",
    },

    cancellation: {
      cancelledAt: { type: Date, default: null },
      reason: { type: String, default: "" },
      refundAmount: { type: Number, default: 0 },
    },

    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

HotelBookingSchema.index({ userId: 1, createdAt: -1 });
HotelBookingSchema.index({ partnerId: 1, createdAt: -1 });
HotelBookingSchema.index({ hotelId: 1, checkIn: 1 });

const HotelBooking =
  models.HotelBooking ||
  model("HotelBooking", HotelBookingSchema);

export default HotelBooking;
