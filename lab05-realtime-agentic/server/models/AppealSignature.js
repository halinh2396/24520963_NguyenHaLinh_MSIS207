import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EvidenceReel',
      required: true,
    },
    voterHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// Compound unique index enforces exact-once signature per voter per reel (E11000 on duplicate)
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);
