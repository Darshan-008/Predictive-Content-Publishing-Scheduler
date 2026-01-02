import { Schema, model, Document, Types } from "mongoose";

export interface IPost extends Document {
  title: string;
  content: string;
  platform: string;
  authorId: Types.ObjectId;
  publishedAt?: Date | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    title: { type: String, required: true },
    content: { type: String, required: true, default: "" },
    platform: { type: String, required: true, enum: ["linkedin", "twitter", "instagram"] },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    publishedAt: { type: Date, default: null },
    status: { type: String, default: "draft", enum: ["draft", "scheduled", "published"] },
  },
  {
    timestamps: true,
  }
);

export default model<IPost>("Post", PostSchema);
