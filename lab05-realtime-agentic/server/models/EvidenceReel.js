import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    player: { type: String, required: true, enum: ['Himass', 'TanVuu'] },
    tag: { type: String, required: true, trim: true },
    stage: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, default: 0 },
    endorsements: { type: Number, default: 0, min: 0 },
    summary: { type: String, default: '' },
  },
  { timestamps: true }
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
