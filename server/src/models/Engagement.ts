import { Schema, model, Document, Types } from "mongoose";

export interface IEngagement extends Document {
  postId: Types.ObjectId;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  impressions: number;
  recordedAt: Date;
  createdAt: Date;
}

const EngagementSchema = new Schema<IEngagement>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
    recordedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export default model<IEngagement>("Engagement", EngagementSchema);



