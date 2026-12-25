import { Schema, models, model, Types } from "mongoose";

export interface IPartnerAccount {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  password: string;
  partnerId: Types.ObjectId;
  status: "active" | "inactive" | "suspended" | "pending";
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PartnerAccountSchema = new Schema<IPartnerAccount>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^\+?[1-9]\d{7,14}$/,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    partnerId: {
      type: Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "suspended", "pending"],
      default: "pending",
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Model
const PartnerAccount =
  models.PartnerAccount ||
  model<IPartnerAccount>("PartnerAccount", PartnerAccountSchema);

export default PartnerAccount;
