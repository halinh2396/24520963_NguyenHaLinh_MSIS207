import { Schema, model, type InferSchemaType } from 'mongoose';

/**
 * Exercise 1.2 & Sprint 2: Mongoose 8 Post Schema
 * - Explicit timestamps: true
 * - Compound descending index on createdAt for fast feed queries
 * - Zero Mongoose 5 callbacks or legacy connection flags
 */
const PostSchema = new Schema(
  {
    authorUid: { type: String, required: true, index: true },
    username: { type: String, required: true },
    caption: { type: String, required: true, maxlength: 500 },
    mediaUrl: { type: String, required: true },
    verifiedCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

PostSchema.index({ createdAt: -1 });

export type PostDoc = InferSchemaType<typeof PostSchema>;
export const PostModel = model('Post', PostSchema);
