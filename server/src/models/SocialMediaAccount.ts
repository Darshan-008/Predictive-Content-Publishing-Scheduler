import { Schema, model, Document, Types } from "mongoose";

export interface ISocialMediaAccount extends Document {
  userId: Types.ObjectId;
  platform: string; // 'linkedin' | 'twitter' | 'instagram'
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  accountId: string; // Platform-specific user/page ID
  accountName?: string; // Display name
  accountUsername?: string; // Username/handle
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SocialMediaAccountSchema = new Schema<ISocialMediaAccount>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    platform: { type: String, required: true, enum: ["linkedin", "twitter", "instagram"] },
    accessToken: { type: String, required: true },
    refreshToken: { type: String },
    tokenExpiresAt: { type: Date },
    accountId: { type: String, required: true },
    accountName: { type: String },
    accountUsername: { type: String },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

// Ensure one account per platform per user
SocialMediaAccountSchema.index({ userId: 1, platform: 1 }, { unique: true });

export default model<ISocialMediaAccount>("SocialMediaAccount", SocialMediaAccountSchema);

