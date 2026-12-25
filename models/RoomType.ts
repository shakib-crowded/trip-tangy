
import { Schema, models, model } from "mongoose";

const RoomTypeSchema = new Schema(
  {
    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
      index: true,
    },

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

    description: {
      type: String,
      default: "",
    },

    images: [{
      url: { type: String, required: true },
      alt: { type: String, default: "" },
    }],

    bedType: {
      type: String,
      enum: ["single", "double", "queen", "king", "twin"],
      required: true,
    },

    maxAdults: {
      type: Number,
      required: true,
      min: 1,
    },

    maxChildren: {
      type: Number,
      default: 0,
      min: 0,
    },

    maxOccupancy: {
      type: Number,
      required: true,
      min: 1,
    },

    roomSize: {
      type: Number,
      default: null,
    },

    totalRooms: {
      type: Number,
      required: true,
      min: 1,
    },

    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    amenities: [{
      type: String,
      trim: true,
    }],

    mealPlan: {
      type: String,
      enum: [
        "room_only",
        "breakfast",
        "half_board",
        "full_board",
      ],
      default: "room_only",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

RoomTypeSchema.index({ hotelId: 1, status: 1 });
RoomTypeSchema.index({ partnerId: 1, hotelId: 1 });

const RoomType =
  models.RoomType || model("RoomType", RoomTypeSchema);

export default RoomType;
