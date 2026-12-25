import { Schema, models, model, Types } from "mongoose";

export interface IPartner {
  _id: Types.ObjectId;
  businessName: string;
  businessType: string;
  ownerName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  gstNumber?: string;
  verificationStatus: "unverified" | "verified";
  onboardingStatus: "incomplete" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const PartnerSchema = new Schema<IPartner>(
  {
    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    businessType: {
      type: String,
      required: true,
      trim: true,
    },

    ownerName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^\+?[1-9]\d{7,14}$/,
    },

    address: {
      type: String,
      trim: true,
    },

    city: {
      type: String,
      trim: true,
    },

    state: {
      type: String,
      trim: true,
    },

    pincode: {
      type: String,
      trim: true,
    },

    country: {
      type: String,
      trim: true,
    },

    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },

    verificationStatus: {
      type: String,
      enum: ["unverified", "verified"],
      default: "unverified",
      required: true,
    },

    onboardingStatus: {
      type: String,
      enum: ["incomplete", "completed"],
      default: "incomplete",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Partner = models.Partner || model<IPartner>("Partner", PartnerSchema);

export default Partner;
