import { Schema, model, Document, Types } from "mongoose";

export interface IScheduledPost extends Document {
  userId: Types.ObjectId;
  title: string;
  content: string;
  platform: string;
  scheduledFor: Date;
  aiGeneratedHeadline?: string | null;
  aiRecommendationReason?: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const ScheduledPostSchema = new Schema<IScheduledPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    platform: { type: String, required: true, enum: ["linkedin", "twitter", "instagram"] },
    scheduledFor: { type: Date, required: true },
    aiGeneratedHeadline: { type: String, default: null },
    aiRecommendationReason: { type: String, default: null },
    status: { type: String, default: "scheduled", enum: ["draft", "scheduled", "published"] },
  },
  {
    timestamps: true,
  }
);

export default model<IScheduledPost>("ScheduledPost", ScheduledPostSchema);
