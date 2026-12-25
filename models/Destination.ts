import { Schema, models, model, Types } from "mongoose";

export type DestinationType = "country" | "state" | "city" | "area" | "landmark";

export interface IDestination {
  _id: Types.ObjectId;
  name: string;
  normalizedName: string;
  slug: string;
  type: DestinationType;
  parentId?: Types.ObjectId;
  country?: string;
  countryCode?: string;
  state?: string;
  city?: string;
  aliases: string[];
  location?: {
    type: "Point";
    coordinates: [number, number];
  };
  popularity: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const normalize = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ");

const DestinationSchema = new Schema<IDestination>(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    type: {
      type: String,
      enum: ["country", "state", "city", "area", "landmark"],
      required: true,
      index: true,
    },
    parentId: { type: Schema.Types.ObjectId, ref: "Destination", default: null, index: true },
    country: { type: String, trim: true, default: "" },
    countryCode: { type: String, trim: true, uppercase: true, default: "" },
    state: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    aliases: [{ type: String, trim: true }],
    location: {
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: { type: [Number], default: undefined },
    },
    popularity: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

DestinationSchema.index({ isActive: 1, normalizedName: 1, popularity: -1 });
DestinationSchema.index({ type: 1, isActive: 1 });
DestinationSchema.index({ location: "2dsphere" });

DestinationSchema.pre("validate", function () {
  this.normalizedName = normalize(this.name);
  if (!this.slug) {
    this.slug = this.normalizedName.replace(/\s+/g, "-");
  }
  this.aliases = Array.from(
    new Set((this.aliases || []).map(normalize).filter(Boolean)),
  );
});

const Destination =
  models.Destination || model<IDestination>("Destination", DestinationSchema);

export default Destination;
