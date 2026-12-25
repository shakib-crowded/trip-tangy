
import { Schema, models, model } from "mongoose";

const RoomInventorySchema = new Schema(
  {
    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },

    roomTypeId: {
      type: Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
    },

    partnerId: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    totalRooms: {
      type: Number,
      required: true,
      min: 0,
    },

    availableRooms: {
      type: Number,
      required: true,
      min: 0,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    isClosed: {
      type: Boolean,
      default: false,
    },

    minStay: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

// Only one inventory record per room category per date.
RoomInventorySchema.index(
  { roomTypeId: 1, date: 1 },
  { unique: true }
);

RoomInventorySchema.index({
  hotelId: 1,
  date: 1,
  isClosed: 1,
});

const RoomInventory =
  models.RoomInventory ||
  model("RoomInventory", RoomInventorySchema);

export default RoomInventory;
